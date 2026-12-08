import decodeJpeg from "@jsquash/jpeg/decode";
import { addDecoder, BaseDecoder, getDecoder } from "geotiff";
import { decompress } from "lzw-tiff-decoder";
import { jsDelivr } from "@/lib/version/jsDelivr";

interface FileDirectory {
  TileWidth?: number;
  TileLength?: number;
  ImageWidth: number;
  ImageLength: number;
  BitsPerSample?: ArrayLike<number> | number;
  SamplesPerPixel?: number;
  /** 1 = interleaved samples in each tile; 2 = one sample per tile. */
  PlanarConfiguration?: number;
  /** 6 = YCbCr. */
  PhotometricInterpretation?: number;
  /** Shared DQT/DHT segments (SOI … EOI) for abbreviated JPEG tiles. */
  JPEGTables?: ArrayLike<number>;
}

/** Samples stored in one tile: planar tiles hold one, interleaved hold all. */
function samplesPerTile(fileDirectory: FileDirectory): number {
  const bits = fileDirectory.BitsPerSample;
  const samples =
    fileDirectory.PlanarConfiguration === 2
      ? 1
      : (fileDirectory.SamplesPerPixel ??
        (typeof bits === "number" ? 1 : (bits?.length ?? 1)));
  return Math.max(1, samples);
}

function bitsPerSample(fileDirectory: FileDirectory): number {
  const bits = fileDirectory.BitsPerSample;
  return typeof bits === "number" ? bits : (bits?.[0] ?? 8);
}

class LZWDecoder extends BaseDecoder {
  maxUncompressedSize: number;

  constructor(fileDirectory: FileDirectory) {
    super();
    const width = fileDirectory.TileWidth || fileDirectory.ImageWidth;
    const height = fileDirectory.TileLength || fileDirectory.ImageLength;
    // Planar tiles store one sample. Interleaved RGB is width*height*samples;
    // sizing for one sample truncates the buffer and the predictor throws.
    this.maxUncompressedSize = Math.ceil(
      width *
        height *
        (bitsPerSample(fileDirectory) / 8) *
        samplesPerTile(fileDirectory),
    );
  }

  async decodeBlock(buffer: ArrayBuffer) {
    const bytes = new Uint8Array(buffer);
    const decoded = await decompress(bytes, this.maxUncompressedSize);
    return decoded.buffer;
  }
}

// MozJPEG and jSquash return `new ImageData`, which some worker globals lack.
if (typeof globalThis.ImageData === "undefined") {
  (globalThis as { ImageData?: unknown }).ImageData = class {
    constructor(
      public data: Uint8ClampedArray,
      public width: number,
      public height: number,
    ) {}
  };
}

type DecoderClass = new (fileDirectory: FileDirectory) => BaseDecoder;

/** geotiff's decoder for `code`. Read it before `addDecoder` replaces it. */
function geotiffDecoder(code: number): Promise<DecoderClass> {
  return getDecoder({ Compression: code }).then(
    (decoder) => decoder.constructor as DecoderClass,
  );
}

/** geotiff's own JPEG decoder, for tiles MozJPEG cannot return as RGBA (CMYK). */
const geotiffJpegDecoder = geotiffDecoder(7);

/**
 * TIFF JPEG tiles through MozJPEG (WASM) instead of geotiff's JS decoder.
 * Output matches geotiff: raw 8-bit samples, interleaved.
 */
class MozJpegDecoder extends BaseDecoder {
  fileDirectory: FileDirectory;
  /** `JPEGTables` without its EOI, or null when tiles are self-contained. */
  tablesPrefix: Uint8Array | null;
  samples: number;
  /**
   * geotiff hands back YCbCr and the loader converts it to RGB later. MozJPEG
   * has already converted, so YCbCr tiles go back to YCbCr.
   */
  ycbcr: boolean;

  constructor(fileDirectory: FileDirectory) {
    super();
    this.fileDirectory = fileDirectory;
    const tables = fileDirectory.JPEGTables;
    const n = tables?.length ?? 0;
    this.tablesPrefix =
      tables && n > 4 && tables[n - 2] === 0xff && tables[n - 1] === 0xd9
        ? Uint8Array.from(tables).subarray(0, n - 2)
        : null;
    // Decoded pixels are RGBA, so at most 4 samples come back.
    this.samples = Math.min(4, samplesPerTile(fileDirectory));
    this.ycbcr =
      fileDirectory.PhotometricInterpretation === 6 && this.samples === 3;
  }

  /** Abbreviated tile: tables (minus EOI) + tile (minus SOI) is one JPEG. */
  withTables(buffer: ArrayBuffer): ArrayBuffer {
    const tile = new Uint8Array(buffer);
    const prefix = this.tablesPrefix;
    if (!prefix || tile[0] !== 0xff || tile[1] !== 0xd8) return buffer;
    const out = new Uint8Array(prefix.length + tile.length - 2);
    out.set(prefix);
    out.set(tile.subarray(2), prefix.length);
    return out.buffer;
  }

  async decodeBlock(buffer: ArrayBuffer): Promise<ArrayBuffer> {
    let decoded: ImageData;
    try {
      decoded = await decodeJpeg(this.withTables(buffer));
    } catch {
      // CMYK / YCCK, or anything else MozJPEG cannot hand back as RGBA.
      const Fallback = await geotiffJpegDecoder;
      return new Fallback(this.fileDirectory).decode(
        this.fileDirectory,
        buffer,
      );
    }
    const { data, width, height } = decoded;
    // Rows keep the tile stride; a short edge tile is zero-padded. Strips
    // have no tile size and keep the JPEG's own.
    const outW = this.fileDirectory.TileWidth ?? width;
    const outH = this.fileDirectory.TileLength ?? height;
    const rows = Math.min(height, outH);
    const cols = Math.min(width, outW);
    const { samples, ycbcr } = this;
    // Clamped array rounds and clamps the YCbCr math to 0–255.
    const out = new (ycbcr ? Uint8ClampedArray : Uint8Array)(
      outW * outH * samples,
    );
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const s = (y * width + x) * 4;
        const o = (y * outW + x) * samples;
        if (ycbcr) {
          // JFIF RGB → YCbCr.
          const r = data[s];
          const g = data[s + 1];
          const b = data[s + 2];
          out[o] = 0.299 * r + 0.587 * g + 0.114 * b;
          out[o + 1] = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          out[o + 2] = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        } else {
          for (let c = 0; c < samples; c++) out[o + c] = data[s + c];
        }
      }
    }
    return out.buffer;
  }
}

let pakoDeflateDecoder!: Promise<
  new () => { decodeBlock(buffer: ArrayBuffer): ArrayBuffer }
>;

class NativeDeflateDecoder extends BaseDecoder {
  async decodeBlock(buffer: ArrayBuffer): Promise<ArrayBuffer> {
    try {
      const inflated = new Blob([buffer])
        .stream()
        .pipeThrough(new DecompressionStream("deflate"));
      return await new Response(inflated).arrayBuffer();
    } catch {
      const Fallback = await pakoDeflateDecoder;
      return new Fallback().decodeBlock(buffer);
    }
  }
}

/** Decoded pixels: `channels` interleaved values per pixel, row by row. */
interface Raster {
  data: Uint8Array | Uint8ClampedArray | Uint16Array;
  width: number;
  height: number;
  channels: number;
  /** Channel for each tile sample, if not in order. */
  order?: number[];
}

/** The tile's samples from a raster; short edge tiles are zero-padded. */
function toTile(raster: Raster, fileDirectory: FileDirectory): ArrayBuffer {
  const { data, width, height, channels, order = [0, 1, 2, 3] } = raster;
  const samples = samplesPerTile(fileDirectory);
  if (samples > Math.min(channels, order.length)) {
    throw new Error(`${samples}-sample tile from a ${channels}-channel image`);
  }
  const outW = fileDirectory.TileWidth ?? width;
  const outH = fileDirectory.TileLength ?? height;
  const out = new (data.BYTES_PER_ELEMENT === 2 ? Uint16Array : Uint8Array)(
    outW * outH * samples,
  );
  for (let y = 0; y < Math.min(height, outH); y++) {
    for (let x = 0; x < Math.min(width, outW); x++) {
      for (let c = 0; c < samples; c++) {
        out[(y * outW + x) * samples + c] =
          data[(y * width + x) * channels + order[c]];
      }
    }
  }
  return out.buffer;
}

/** A geotiff decoder from a raster decoder. Image codecs have no predictor, so it overrides `decode`. */
function fromRaster(
  decode: (
    buffer: ArrayBuffer,
    fileDirectory: FileDirectory,
  ) => Promise<Raster>,
): DecoderClass {
  return class extends BaseDecoder {
    async decode(fileDirectory: FileDirectory, buffer: ArrayBuffer) {
      return toTile(await decode(buffer, fileDirectory), fileDirectory);
    }
  };
}

function once<T>(load: () => Promise<T>): () => Promise<T> {
  let loaded: Promise<T> | undefined;
  return () => {
    loaded ??= load();
    return loaded;
  };
}

interface CornerstoneDecoder {
  getEncodedBuffer(size: number): Uint8Array;
  decode(): void;
  getDecodedBuffer(): Uint8Array;
  getFrameInfo(): {
    width: number;
    height: number;
    bitsPerSample: number;
    componentCount: number;
  };
}

function cornerstone(url: string, decoderName: string): DecoderClass {
  const decoder = once<CornerstoneDecoder>(() =>
    import(/* @vite-ignore */ url).then(
      async ({ default: create }) => new (await create())[decoderName](),
    ),
  );
  return fromRaster(async (buffer) => {
    const d = await decoder();
    d.getEncodedBuffer(buffer.byteLength).set(new Uint8Array(buffer));
    d.decode();
    const { width, height, bitsPerSample, componentCount } = d.getFrameInfo();
    // A view into WASM memory: copy it before the next tile reuses it.
    const bytes = d.getDecodedBuffer().slice();
    const data = bitsPerSample > 8 ? new Uint16Array(bytes.buffer) : bytes;
    return { data, width, height, channels: componentCount };
  });
}

function jsquash(url: string): DecoderClass {
  const decode = once(() =>
    import(/* @vite-ignore */ url).then((module) => module.default),
  );
  return fromRaster(async (buffer, fileDirectory) => {
    const bitDepth = bitsPerSample(fileDirectory) > 8 ? 16 : 8;
    const image = await (await decode())(buffer, { bitDepth });
    const { width, height } = image;
    // 16-bit images live in WASM memory until freed.
    const data = image.data.slice();
    image.free?.();
    // Always RGBA, so gray + alpha is channels 0 and 3.
    const order = samplesPerTile(fileDirectory) === 2 ? [0, 3] : undefined;
    return { data, width, height, channels: 4, order };
  });
}

type FallbackDecoder = DecoderClass | Promise<DecoderClass>;

/**
 * TIFF compressions whose tiles are whole image files: their browser type, and
 * the decoder for tiles the browser won't take.
 */
const IMAGE_CODECS: [
  codes: number[],
  type: string,
  fallback: FallbackDecoder,
][] = [
  [[7], "image/jpeg", geotiffJpegDecoder], // MozJPEG once `registerJpegDecoder` runs
  [[34933], "image/png", jsquash(jsDelivr("@jsquash/png", "decode.js"))],
  [[50001], "image/webp", jsquash(jsDelivr("@jsquash/webp", "decode.js"))],
  [
    [50002, 52546], // tifffile and GDAL; DNG
    "image/jxl",
    cornerstone(
      jsDelivr("@cornerstonejs/codec-libjxl", "dist/jpegxlwasm_decode.js"),
      "JpegXLDecoder",
    ),
  ],
];

const RGB_ORDER: Record<string, number[]> = {
  RGBA: [0, 1, 2],
  RGBX: [0, 1, 2],
  BGRA: [2, 1, 0],
  BGRX: [2, 1, 0],
};

async function decodeInBrowser(
  buffer: ArrayBuffer,
  type: string,
): Promise<Raster> {
  const decoder = new ImageDecoder({
    data: buffer,
    type,
    colorSpaceConversion: "none",
  });
  const { image } = await decoder.decode().finally(() => decoder.close());
  try {
    // YUV frames (colour JPEG, lossy WebP) don't convert to RGB as the codecs do.
    const order = RGB_ORDER[image.format];
    if (!order) throw new Error(`Unexpected frame format ${image.format}`);
    const data = new Uint8Array(image.allocationSize());
    await image.copyTo(data);
    const { width, height } = image.visibleRect;
    return { data, width, height, channels: 4, order };
  } finally {
    image.close();
  }
}

/**
 * The browser's decoder for `type` where it has one, else `fallback`.
 * Browsers return 8-bit RGB, so they only get self-contained 8-bit gray or RGB.
 */
function browserFirst(type: string, fallback: FallbackDecoder): DecoderClass {
  // Sample counts the browser failed on: later tiles go straight to `fallback`.
  const failed = new Set<number>();
  return class extends BaseDecoder {
    async decode(fd: FileDirectory, buffer: ArrayBuffer): Promise<ArrayBuffer> {
      const samples = samplesPerTile(fd);
      const grayOrRgb =
        samples === 1 || (samples === 3 && fd.PhotometricInterpretation === 2);
      if (
        bitsPerSample(fd) === 8 &&
        grayOrRgb &&
        !fd.JPEGTables &&
        !failed.has(samples)
      ) {
        const raster = await decodeInBrowser(buffer, type).catch(() => null);
        if (raster) return toTile(raster, fd);
        failed.add(samples);
      }
      const Decoder = await fallback;
      return new Decoder(fd).decode(fd, buffer);
    }
  };
}

function registerImageCodec(
  codes: number[],
  type: string,
  fallback: FallbackDecoder,
) {
  const Decoder = browserFirst(type, fallback);
  addDecoder(codes, () => Promise.resolve(Decoder));
}

// On import, so on the main thread and in the decode worker.
for (const codec of IMAGE_CODECS) registerImageCodec(...codec);

/** Viv's loader registers an LZW decoder that ignores SamplesPerPixel. Install ours after that import. */
function registerLzwDecoder(): void {
  addDecoder(5, () => Promise.resolve(LZWDecoder));
}

/** MozJPEG instead of geotiff's JS decoder behind the browser. */
function registerJpegDecoder(): void {
  registerImageCodec([7], "image/jpeg", MozJpegDecoder);
}

/** Replace geotiff's deflate (compression 8 and 32946) decoder. */
function registerDeflateDecoder(): void {
  if (typeof DecompressionStream === "undefined") return;
  // Capture geotiff's decoder before addDecoder replaces it.
  pakoDeflateDecoder = getDecoder({ Compression: 8 }).then(
    (decoder) => decoder.constructor,
  );
  addDecoder([8, 32946], () => Promise.resolve(NativeDeflateDecoder));
}

export { registerDeflateDecoder, registerJpegDecoder, registerLzwDecoder };
