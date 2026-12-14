import { loadOmeTiff, TiffPixelSource } from "@hms-dbmi/viv";
import { fileOpen } from "browser-fs-access";
import { fromBlob, fromUrl, GeoTIFFImage } from "geotiff";
import { type ImportFileKind, importFilePickerOptions } from "./importFileKind";
import type { HasTile, LoaderPlane } from "./loaderTypes";
import type { DecodePool } from "./omeDecodePool";
import { omeChannelElements, omePixelsElement, parseOmeXml } from "./omeXml";
import { uncachedTiffImage } from "./uncachedTiff";
import type { Loader } from "./viv";
import { registerLzwDecoder } from "./workers/decoders";
import { applyGrayIccProfile } from "./wrapOmeLoaderCubeRoot";

// Viv's import registers an LZW decoder that drops SamplesPerPixel. Override it.
registerLzwDecoder();

type GeoTiff = Awaited<ReturnType<typeof fromBlob>>;
type GeoTiffImage = Awaited<ReturnType<GeoTiff["getImage"]>>;

/** Fields geotiff uses when constructing SubIFD images (not in public typings). */
type GeoTiffInternals = GeoTiff & {
  dataView?: DataView;
  littleEndian?: boolean;
  cache?: unknown;
  source?: unknown;
  parseFileDirectoryAt?: (offset: number) => Promise<{
    fileDirectory: GeoTiffImage["fileDirectory"];
    geoKeyDirectory: unknown;
  }>;
};

type Selection = {
  t: number;
  z: number;
  c: number;
};

type Dtype =
  | "Uint8"
  | "Uint16"
  | "Uint32"
  | "Int8"
  | "Int16"
  | "Int32"
  | "Float32"
  | "Float64";

type OmePixelMetadata = Loader["metadata"]["Pixels"];

type FindFileIn = {
  handle: Handle.File;
};
type FindFile = (i: FindFileIn) => Promise<boolean>;
type ToFiles = (kinds: readonly ImportFileKind[]) => Promise<Handle.File[]>;

/** Viv's published OME metadata types are looser than our app `Loader` shape. */
function asAppLoader(image: Awaited<ReturnType<typeof loadOmeTiff>>): Loader {
  return image as Loader;
}

function tiffRational(tag: unknown): number | null {
  if (typeof tag === "number" && Number.isFinite(tag)) return tag;
  if (tag != null && typeof tag === "object" && "length" in tag) {
    const arr = tag as ArrayLike<unknown>;
    if (arr.length < 1) return null;
    const n = Number(arr[0]);
    const d = arr.length >= 2 ? Number(arr[1]) : 1;
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    return n / d;
  }
  return null;
}

/** TIFF ResolutionUnit 1 = none; writers often emit X/YResolution 1/1 as a stub. */
function isUnitlessPlaceholderResolution(fd: {
  ResolutionUnit?: number;
  XResolution?: unknown;
  YResolution?: unknown;
}): boolean {
  if (fd.ResolutionUnit !== 1) return false;
  return (
    tiffRational(fd.XResolution) === 1 && tiffRational(fd.YResolution) === 1
  );
}

function dtypeFromTiffDirectory(fileDirectory: {
  BitsPerSample?: number[];
  SampleFormat?: number[];
}): Dtype {
  const bits = fileDirectory.BitsPerSample?.[0] ?? 16;
  const sampleFormat = fileDirectory.SampleFormat?.[0] ?? 1;
  if (sampleFormat === 3) return bits === 64 ? "Float64" : "Float32";
  if (sampleFormat === 2) {
    if (bits <= 8) return "Int8";
    if (bits <= 16) return "Int16";
    return "Int32";
  }
  if (bits <= 8) return "Uint8";
  if (bits <= 16) return "Uint16";
  return "Uint32";
}

/** First OME Pixels block — size/units only (channel names come from import). */
function parseFirstOmeImagePixels(
  imageDescription: unknown,
): Partial<OmePixelMetadata> | null {
  if (typeof imageDescription !== "string" || imageDescription.trim() === "") {
    return null;
  }
  const doc = parseOmeXml(imageDescription);
  const pixels = doc ? omePixelsElement(doc) : null;
  if (!pixels) return null;
  const num = (name: string) => {
    const value = pixels.getAttribute(name);
    return value == null ? undefined : Number(value);
  };
  const channelCount = omeChannelElements(pixels).length;
  return {
    ID: pixels.getAttribute("ID") ?? undefined,
    Type: pixels.getAttribute("Type") ?? undefined,
    SizeC: num("SizeC") ?? (channelCount > 0 ? channelCount : undefined),
    PhysicalSizeX: num("PhysicalSizeX"),
    PhysicalSizeY: num("PhysicalSizeY"),
    PhysicalSizeXUnit: pixels.getAttribute("PhysicalSizeXUnit") ?? undefined,
    PhysicalSizeYUnit: pixels.getAttribute("PhysicalSizeYUnit") ?? undefined,
    PhysicalSizeZUnit: pixels.getAttribute("PhysicalSizeZUnit") ?? undefined,
    BigEndian: false,
  };
}

/**
 * IFD of each of `sizeC` channels (at Z 0, T 0) from the first image's
 * `TiffData` (Minerva's mask export writes one IFD per channel). Null unless
 * every channel has its own IFD; channels are then samples of one IFD.
 */
function omeChannelIfds(
  imageDescription: unknown,
  sizeC: number,
): number[] | null {
  if (typeof imageDescription !== "string" || sizeC < 2) return null;
  const doc = parseOmeXml(imageDescription);
  const pixels = doc ? omePixelsElement(doc) : null;
  if (!pixels) return null;
  // Planes run in `DimensionOrder` after XY, fastest first (XYZCT: Z, C, T).
  const order = pixels.getAttribute("DimensionOrder") ?? "XYZCT";
  const dims = order.slice(2).split("");
  if (!/^XY/.test(order) || [...dims].sort().join("") !== "CTZ") return null;
  const sizes: Record<string, number> = {
    Z: Number(pixels.getAttribute("SizeZ") ?? 1),
    C: sizeC,
    T: Number(pixels.getAttribute("SizeT") ?? 1),
  };
  const planeIndex = (at: Record<string, number>) => {
    let index = 0;
    let stride = 1;
    for (const d of dims) {
      index += at[d] * stride;
      stride *= sizes[d];
    }
    return index;
  };
  const totalPlanes = sizes.Z * sizes.C * sizes.T;
  const planeIfds: number[] = [];
  for (const td of pixels.getElementsByTagNameNS("*", "TiffData")) {
    if (td.parentElement !== pixels) continue;
    const attr = (name: string) => Number(td.getAttribute(name) ?? 0);
    const first = planeIndex({
      Z: attr("FirstZ"),
      C: attr("FirstC"),
      T: attr("FirstT"),
    });
    // OME: no attributes at all means every plane, from IFD 0.
    const planes = td.hasAttribute("PlaneCount")
      ? attr("PlaneCount")
      : td.attributes.length === 0
        ? totalPlanes
        : 1;
    for (let k = 0; k < planes && first + k < totalPlanes; k++) {
      planeIfds[first + k] = attr("IFD") + k;
    }
  }
  const byChannel = Array.from(
    { length: sizeC },
    (_, c) => planeIfds[planeIndex({ Z: 0, C: c, T: 0 })],
  );
  return byChannel.every(Number.isInteger) && new Set(byChannel).size === sizeC
    ? byChannel
    : null;
}

const FALLBACK_MAX_TEXTURE_SIZE = 4096;
let cachedMaxTextureSize: number | undefined;

/** WebGL `MAX_TEXTURE_SIZE`; cached. Fallback 4096 if there is no GPU context. */
function queryMaxTextureSize(): number {
  if (cachedMaxTextureSize != null) return cachedMaxTextureSize;
  if (typeof document === "undefined") {
    cachedMaxTextureSize = FALLBACK_MAX_TEXTURE_SIZE;
    return cachedMaxTextureSize;
  }
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  const size =
    gl && typeof gl.getParameter === "function"
      ? Number(gl.getParameter(gl.MAX_TEXTURE_SIZE))
      : NaN;
  cachedMaxTextureSize =
    Number.isFinite(size) && size > 0 ? size : FALLBACK_MAX_TEXTURE_SIZE;
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return cachedMaxTextureSize;
}

function tiffDirNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value) && typeof value[0] === "number") return value[0];
  return 0;
}

/** True TIFF tiles — not geotiff's ImageWidth / RowsPerStrip fallback. */
function isTiffTiled(image: GeoTiffImage): boolean {
  const fd = image.fileDirectory as {
    TileWidth?: unknown;
    TileLength?: unknown;
  };
  return tiffDirNumber(fd.TileWidth) > 0 && tiffDirNumber(fd.TileLength) > 0;
}

function isTiffPyramided(image: GeoTiffImage): boolean {
  const offsets = (image.fileDirectory as { SubIFDs?: unknown }).SubIFDs;
  return Array.isArray(offsets) && offsets.length > 0;
}

/** Power-of-two tile size, matching Viv MultiscaleImageLayer. */
function vivTileSize(image: GeoTiffImage): number {
  const tw = image.getTileWidth();
  const th = image.getTileHeight();
  const size = Math.min(tw, th);
  return 2 ** Math.floor(Math.log2(Math.max(1, size)));
}

async function readTiffSample(
  image: GeoTiffImage,
  sample: number,
  window?: [number, number, number, number],
  signal?: AbortSignal,
): Promise<HasTile> {
  const width = window ? window[2] - window[0] : image.getWidth();
  const height = window ? window[3] - window[1] : image.getHeight();
  const raster = (await image.readRasters({
    samples: [sample],
    interleave: true,
    signal,
    ...(window ? { window, width, height } : {}),
  })) as ArrayLike<number> & { width?: number; height?: number };
  return {
    data: raster as unknown as HasTile["data"],
    width: raster.width ?? width,
    height: raster.height ?? height,
  };
}

/** IFD 0 + SubIFD reduced-resolution levels. */
async function resolveMaskPyramidImages(
  tiff: GeoTiff,
  baseImage: GeoTiffImage,
): Promise<GeoTiffImage[]> {
  const images: GeoTiffImage[] = [baseImage];
  const offsets = (baseImage.fileDirectory as { SubIFDs?: number[] }).SubIFDs;
  if (!Array.isArray(offsets) || offsets.length === 0) return images;

  const internals = tiff as GeoTiffInternals;
  const baseInternals = baseImage as GeoTiffImage & GeoTiffInternals;
  if (typeof internals.parseFileDirectoryAt !== "function") return images;
  const source = baseInternals.source ?? internals.source;
  if (source == null) return images;

  // Parsed together: from a URL, each one may be its own round trip.
  const parsedLevels = await Promise.all(
    offsets.map((offset) => internals.parseFileDirectoryAt(offset)),
  );
  for (const parsed of parsedLevels) {
    images.push(
      new GeoTIFFImage(
        parsed.fileDirectory as never,
        parsed.geoKeyDirectory as never,
        (baseInternals.dataView ?? internals.dataView) as never,
        (baseInternals.littleEndian ?? internals.littleEndian ?? true) as never,
        (baseInternals.cache ?? internals.cache) as never,
        source as never,
      ) as unknown as GeoTiffImage,
    );
  }
  return images;
}

/**
 * One pyramid level. `images` holds the level's IFD for each channel when the
 * channels are separate IFDs (as Minerva's mask export writes them), else just
 * the one IFD whose samples are the channels.
 */
function maskPlaneFromImages(
  images: GeoTiffImage[],
  sizeC: number,
  dtype: Dtype,
): LoaderPlane {
  const [image] = images;
  const width = image.getWidth();
  const height = image.getHeight();
  const tiled = isTiffTiled(image);
  const tileSize = tiled ? vivTileSize(image) : Math.max(width, height, 1);
  const clampC = (c: number) => Math.max(0, Math.min(sizeC - 1, c));
  const readChannel = (
    c: number,
    window?: [number, number, number, number],
    signal?: AbortSignal,
    uncached = false,
  ) => {
    const ifd = images.length > 1 ? images[clampC(c)] : image;
    const sample = images.length > 1 ? 0 : clampC(c);
    return readTiffSample(
      uncached ? uncachedTiffImage(ifd) : ifd,
      sample,
      window,
      signal,
    );
  };
  const getRaster = ({ selection }: { selection: Selection }) =>
    readChannel(selection.c);
  return {
    dtype,
    shape: [1, sizeC, 1, height, width],
    tileSize,
    labels: ["t", "c", "z", "y", "x"],
    onTileError: () => undefined,
    getRaster,
    // Only the export reads windows. It reads every one once, so around the
    // block cache, which for a hosted mask would end up holding all of it.
    readWindow: ({ selection, window, signal }) =>
      readChannel(selection.c, window, signal, true),
    getTile: tiled
      ? ({ x, y, selection }) => {
          const x0 = x * tileSize;
          const y0 = y * tileSize;
          return readChannel(selection.c, [
            x0,
            y0,
            Math.min(x0 + tileSize, width),
            Math.min(y0 + tileSize, height),
          ]);
        }
      : async ({ x, y, selection }) => {
          if (x !== 0 || y !== 0) {
            return { data: new Uint8Array(0), width: 0, height: 0 };
          }
          return getRaster({ selection });
        },
  };
}

/**
 * Viv `loadOmeTiff` requires OME-XML `<Pixels>`. Mask TIFFs (tifffile JSON
 * ImageDescription, or OME-XML with extra non-IFD `<Image>` entries) go
 * through IFD0 + SubIFDs instead; OME Pixels is size/units only.
 * A URL is range-read like Viv's: the IFDs, then only the tiles drawn.
 */
async function maskLoader(source: Blob | string): Promise<Loader> {
  const tiff =
    typeof source === "string"
      ? await fromUrl(source, { cacheSize: Number.POSITIVE_INFINITY })
      : await fromBlob(source);
  const baseImage = await tiff.getImage(0);
  const fd = baseImage.fileDirectory;
  const width = baseImage.getWidth();
  const height = baseImage.getHeight();
  if (!isTiffPyramided(baseImage) && !isTiffTiled(baseImage)) {
    const maxTextureSize = queryMaxTextureSize();
    if (width > maxTextureSize || height > maxTextureSize) {
      throw new Error(
        `Couldn't open this mask. It isn't tiled and is too large for the GPU (${width}×${height}; max texture ${maxTextureSize}). Save it as a tiled OME-TIFF pyramid and import it again.`,
      );
    }
  }
  const dtype = dtypeFromTiffDirectory(fd);
  const ome = parseFirstOmeImagePixels(fd.ImageDescription);
  const sizeC = Math.max(1, ome?.SizeC ?? fd.SamplesPerPixel ?? 1);
  // Channels the OME-XML puts in their own IFDs (each with its own SubIFD
  // levels); otherwise they are samples of IFD 0.
  const channelIfds = omeChannelIfds(fd.ImageDescription, sizeC);
  const channelBases = channelIfds
    ? await Promise.all(channelIfds.map((ifd) => tiff.getImage(ifd)))
    : [baseImage];
  const channelPyramids = await Promise.all(
    channelBases.map((base) => resolveMaskPyramidImages(tiff, base)),
  );
  const levelCount = Math.min(...channelPyramids.map((p) => p.length));
  const unitlessResolution = isUnitlessPlaceholderResolution(fd);
  const channels = Array.from({ length: sizeC }, (_, i) => ({
    ID: `Channel:0:${i}`,
    Name: sizeC === 1 ? "Mask" : `Mask ${i + 1}`,
    SamplesPerPixel: 1,
  }));
  const pixels: OmePixelMetadata = {
    ID: ome?.ID ?? "Pixels:0",
    DimensionOrder: "XYZCT",
    Type: ome?.Type ?? dtype,
    SizeT: 1,
    SizeC: sizeC,
    SizeZ: 1,
    SizeY: height,
    SizeX: width,
    PhysicalSizeX: ome?.PhysicalSizeX ?? (unitlessResolution ? 0 : 1),
    PhysicalSizeY: ome?.PhysicalSizeY ?? (unitlessResolution ? 0 : 1),
    PhysicalSizeXUnit: ome?.PhysicalSizeXUnit ?? "µm",
    PhysicalSizeYUnit: ome?.PhysicalSizeYUnit ?? "µm",
    PhysicalSizeZUnit: ome?.PhysicalSizeZUnit ?? "µm",
    BigEndian: ome?.BigEndian ?? false,
    TiffData: [],
    Channels: channels,
  };
  return {
    data: Array.from({ length: levelCount }, (_, level) =>
      maskPlaneFromImages(
        channelPyramids.map((pyramid) => pyramid[level]),
        channels.length,
        dtype,
      ),
    ),
    metadata: {
      ID: "Image:0",
      AquisitionDate: "",
      Description: "",
      Pixels: pixels,
      ROIs: [],
    },
  } as Loader;
}

/** Directory picker — required for batch export to a chosen folder (Chromium-class browsers). */
function hasDirectoryPickerAccess(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

/**
 * Author shell (Dexie, workers, remote image URLs) runs in a secure context.
 * Do not gate on `showDirectoryPicker`: Firefox lacks it while still supporting URL/DICOM
 * workflows and (via fallback picker) single-session local TIFF picks.
 */
function hasAuthorShellSupport(): boolean {
  return typeof window !== "undefined" && window.isSecureContext;
}

function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === "AbortError";
}

/**
 * Stand-in when `fileOpen` returns a legacy `File` without `FileSystemFileHandle`.
 * Cannot be structured-cloned into IndexedDB; skip persistence for these handles.
 */
function ephemeralFileHandleFromFile(file: File): Handle.File {
  const h = {
    kind: "file" as const,
    name: file.name,
    getFile: async () => file,
    createWritable: async () => {
      throw new DOMException("Ephemeral file handle", "NotSupportedError");
    },
    queryPermission: async () => "granted" as PermissionState,
    requestPermission: async () => "granted" as PermissionState,
  };
  return h as unknown as Handle.File;
}

/**
 * Prefer Chromium `getAsFileSystemHandle` for persistable drops; else ephemeral File.
 */
async function fileHandleFromDataTransferItem(
  item: DataTransferItem,
): Promise<Handle.File | null> {
  if (item.kind !== "file") return null;
  // `getAsFile` only works during the drop event. Read it before any await.
  const file = item.getAsFile();
  const withHandle = item as DataTransferItem & {
    getAsFileSystemHandle?: () => Promise<FileSystemHandle | null>;
  };
  if (typeof withHandle.getAsFileSystemHandle === "function") {
    try {
      const handle = await withHandle.getAsFileSystemHandle();
      if (handle && handle.kind === "file") {
        return handle as Handle.File;
      }
    } catch {
      // fall through to File
    }
  }
  if (!file) return null;
  return ephemeralFileHandleFromFile(file);
}

function isPersistableFileHandle(handle: Handle.File): boolean {
  return (
    typeof FileSystemFileHandle !== "undefined" &&
    handle instanceof FileSystemFileHandle
  );
}

/** Chromium can store file and directory handles in IndexedDB. */
function isPersistableFsHandle(
  handle: FileSystemHandle | Handle.File,
): boolean {
  if (typeof FileSystemHandle === "undefined") return false;
  if (handle instanceof FileSystemFileHandle) return true;
  return (
    typeof FileSystemDirectoryHandle !== "undefined" &&
    handle instanceof FileSystemDirectoryHandle
  );
}

/** Viewing only needs read (picker grants read; readwrite caused false denials). */
const readPermission = { mode: "read" } as const;

async function hasFileHandlePermission(handle: Handle.File): Promise<boolean> {
  try {
    return (await handle.queryPermission(readPermission)) === "granted";
  } catch {
    return false;
  }
}

/** Query, then request read if needed (requires a user gesture when prompting). */
async function ensureFileHandlePermission(
  handle: Handle.File,
): Promise<boolean> {
  if (await hasFileHandlePermission(handle)) return true;
  try {
    return (await handle.requestPermission(readPermission)) === "granted";
  } catch {
    return false;
  }
}

/** True if we can still read bytes from disk (real handle) or the chosen File (ephemeral). */
const findFile: FindFile = async (opts) => {
  const { handle } = opts;
  try {
    await handle.getFile();
    return true;
  } catch (e: unknown) {
    const name =
      e !== null && typeof e === "object" && "name" in e
        ? String((e as { name: unknown }).name)
        : "";
    if (name === "NotFoundError") {
      return false;
    }
    throw e;
  }
};

/** Single-file picker for `kinds`. */
const toFile: ToFiles = async (kinds) => {
  try {
    const file = await fileOpen({
      ...importFilePickerOptions(kinds),
      multiple: false,
    });
    if (file.handle) return [file.handle];
    return [ephemeralFileHandleFromFile(file)];
  } catch (e: unknown) {
    if (isAbortError(e)) {
      return [];
    }
    throw e;
  }
};

function vivLoadOpts(pool?: DecodePool | null, packedRgb?: "planar") {
  return {
    ...(pool ? { pool } : {}),
    ...(packedRgb ? { packedRgb } : {}),
  };
}

/** OME SizeX/SizeY sometimes describe a different grid than IFD0. The plane is the pixels we can read. */
function syncOmeSizeToPlane(loader: Loader): void {
  const plane = loader.data?.[0];
  const pixels = loader.metadata?.Pixels;
  if (!plane || !pixels) return;
  const xi = plane.labels.indexOf("x");
  const yi = plane.labels.indexOf("y");
  if (xi < 0 || yi < 0) return;
  const width = plane.shape[xi];
  const height = plane.shape[yi];
  if (width > 1) pixels.SizeX = width;
  if (height > 1) pixels.SizeY = height;
}

/** Next page is one pyramid step down (half-res, ±1px for odd sizes). */
function isHalfResolution(
  prevW: number,
  prevH: number,
  width: number,
  height: number,
): boolean {
  if (width >= prevW || height >= prevH) return false;
  return Math.abs(width - prevW / 2) <= 1 && Math.abs(height - prevH / 2) <= 1;
}

/**
 * Viv only walks SubIFD pyramids. Bio-Formats also writes classic
 * half-resolution pages as later IFDs; without them a whole slide is one level.
 */
async function appendClassicIfdPyramid(
  loader: Loader,
  source: Blob | string,
  pool?: DecodePool,
): Promise<void> {
  const planes = loader.data;
  if (!planes || planes.length !== 1) return;
  const base = planes[0];
  const xi = base.labels.indexOf("x");
  const yi = base.labels.indexOf("y");
  if (xi < 0 || yi < 0) return;
  const tiff =
    typeof source === "string" ? await fromUrl(source) : await fromBlob(source);
  const count = await tiff.getImageCount();
  let prevW = base.shape[xi];
  let prevH = base.shape[yi];
  const meta = (base as { meta?: undefined }).meta;
  for (let i = 1; i < count; i++) {
    const image = await tiff.getImage(i);
    const width = image.getWidth();
    const height = image.getHeight();
    if (!isHalfResolution(prevW, prevH, width, height)) break;
    const shape = base.shape.slice();
    shape[xi] = width;
    shape[yi] = height;
    planes.push(
      new TiffPixelSource(
        async () => image,
        base.dtype as never,
        vivTileSize(image),
        shape,
        base.labels as never,
        meta,
        pool,
      ) as unknown as LoaderPlane,
    );
    prevW = width;
    prevH = height;
  }
}

async function finishOmeIntensityLoader(
  loader: Loader,
  source: Blob | string,
  pool?: DecodePool,
): Promise<Loader> {
  syncOmeSizeToPlane(loader);
  try {
    await appendClassicIfdPyramid(loader, source, pool);
  } catch (error) {
    console.warn("[minerva] TIFF pyramid levels were not attached", error);
  }
  return loader;
}

type OmeLoaderRole = "intensity" | "segmentation";

/** File at `relativePath` under `root` (e.g. beside `document.json`); undefined when missing. */
export async function fileInDirectory(
  root: FileSystemDirectoryHandle,
  relativePath: string,
): Promise<FileSystemFileHandle | undefined> {
  const parts = relativePath
    .trim()
    .split(/[/\\]/)
    .filter((part) => part && part !== ".");
  const name = parts.pop();
  if (!name || parts.includes("..")) return undefined;
  let dir = root;
  try {
    for (const part of parts) dir = await dir.getDirectoryHandle(part);
    return await dir.getFileHandle(name);
  } catch (e) {
    // A name the file system rejects (`TypeError`) cannot be there either.
    if (
      e instanceof TypeError ||
      (e instanceof DOMException &&
        (e.name === "NotFoundError" || e.name === "TypeMismatchError"))
    ) {
      return undefined;
    }
    throw e;
  }
}

export async function loadOmeLoaderForRole(
  role: OmeLoaderRole,
  source:
    | {
        kind: "local";
        handle: Handle.File;
        pool?: DecodePool;
        rgbDisplay?: boolean;
      }
    | { kind: "url"; url: string; pool?: DecodePool; rgbDisplay?: boolean },
): Promise<Loader> {
  const packedRgb = source.rgbDisplay === false ? "planar" : undefined;
  let loader: Loader;
  if (source.kind === "local") {
    const file = await source.handle.getFile();
    loader =
      role === "segmentation"
        ? await maskLoader(file)
        : await finishOmeIntensityLoader(
            asAppLoader(
              await loadOmeTiff(file, vivLoadOpts(source.pool, packedRgb)),
            ),
            file,
            source.pool,
          );
  } else if (role === "segmentation") {
    loader = await maskLoader(source.url);
  } else {
    loader = await finishOmeIntensityLoader(
      asAppLoader(
        await loadOmeTiff(source.url, vivLoadOpts(source.pool, packedRgb)),
      ),
      source.url,
      source.pool,
    );
  }
  return applyGrayIccProfile(loader);
}

export {
  hasAuthorShellSupport,
  hasDirectoryPickerAccess,
  isPersistableFileHandle,
  isPersistableFsHandle,
  hasFileHandlePermission,
  ensureFileHandlePermission,
  findFile,
  toFile,
  fileHandleFromDataTransferItem,
};
