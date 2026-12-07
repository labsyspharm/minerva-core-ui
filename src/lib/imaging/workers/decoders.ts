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

// MozJPEG builds its result with `new ImageData`. Not every worker global has it.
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

/**
 * geotiff's own JPEG decoder, for tiles MozJPEG cannot return as RGBA (CMYK).
 * Set by `registerJpegDecoder`.
 */
let geotiffJpegDecoder!: Promise<DecoderClass>;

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

interface CornerstoneDecoder {
  getEncodedBuffer(size: number): Uint8Array;
  decode(): void;
  getDecodedBuffer(): Uint8Array;
}

/** A Cornerstone WASM decoder, loaded once per thread on first use. */
function cornerstone(url: string, decoderName: string): DecoderClass {
  let decoder: Promise<CornerstoneDecoder> | undefined;
  return class extends BaseDecoder {
    async decodeBlock(buffer: ArrayBuffer): Promise<ArrayBuffer> {
      decoder ??= import(/* @vite-ignore */ url).then(
        async ({ default: create }) => new (await create())[decoderName](),
      );
      const d = await decoder;
      d.getEncodedBuffer(buffer.byteLength).set(new Uint8Array(buffer));
      d.decode();
      // A view into WASM memory: copy it before the next tile reuses it.
      return d.getDecodedBuffer().slice().buffer;
    }
  };
}

/**
 * TIFF compressions whose tiles are whole image files: their browser type, and
 * the decoder for tiles the browser won't take (geotiff's if none is given).
 */
const IMAGE_CODECS: [codes: number[], type: string, fallback?: DecoderClass][] =
  [
    [[7], "image/jpeg"], // MozJPEG once `registerJpegDecoder` runs
    [[34933], "image/png"],
    [[50001], "image/webp"],
    [
      [50002, 52546], // tifffile and GDAL; DNG
      "image/jxl",
      cornerstone(
        jsDelivr("@cornerstonejs/codec-libjxl", "dist/jpegxlwasm_decode.js"),
        "JpegXLDecoder",
      ),
    ],
  ];

const fallbacks = new Map<string, Promise<DecoderClass | undefined>>();

const RGB_OFFSETS: Record<string, number[]> = {
  RGBA: [0, 1, 2],
  RGBX: [0, 1, 2],
  BGRA: [2, 1, 0],
  BGRX: [2, 1, 0],
};

/** A tile through WebCodecs; short edge tiles are zero-padded. */
async function decodeInBrowser(
  buffer: ArrayBuffer,
  type: string,
  fileDirectory: FileDirectory,
  samples: number,
): Promise<ArrayBuffer> {
  const decoder = new ImageDecoder({
    data: buffer,
    type,
    colorSpaceConversion: "none",
  });
  const { image } = await decoder.decode().finally(() => decoder.close());
  try {
    // YUV frames (colour JPEG, lossy WebP) don't convert to RGB as the codecs do.
    const offsets = RGB_OFFSETS[image.format];
    if (!offsets) throw new Error(`Unexpected frame format ${image.format}`);
    const pixels = new Uint8Array(image.allocationSize());
    await image.copyTo(pixels);
    const { width, height } = image.visibleRect;
    const outW = fileDirectory.TileWidth ?? width;
    const outH = fileDirectory.TileLength ?? height;
    const out = new Uint8Array(outW * outH * samples);
    for (let y = 0; y < Math.min(height, outH); y++) {
      for (let x = 0; x < Math.min(width, outW); x++) {
        for (let c = 0; c < samples; c++) {
          out[(y * outW + x) * samples + c] =
            pixels[(y * width + x) * 4 + offsets[c]];
        }
      }
    }
    return out.buffer;
  } finally {
    image.close();
  }
}

/**
 * The browser's decoder for `type` where it has one, else the type's fallback.
 * Browsers return 8-bit RGB, so they only get self-contained 8-bit gray or RGB.
 */
function browserFirst(type: string): DecoderClass {
  const supported =
    typeof ImageDecoder !== "undefined" &&
    ImageDecoder.isTypeSupported(type).catch(() => false);
  return class extends BaseDecoder {
    fileDirectory: FileDirectory;

    constructor(fileDirectory: FileDirectory) {
      super();
      this.fileDirectory = fileDirectory;
    }

    async decodeBlock(buffer: ArrayBuffer): Promise<ArrayBuffer> {
      const fd = this.fileDirectory;
      const samples = samplesPerTile(fd);
      const grayOrRgb =
        samples === 1 || (samples === 3 && fd.PhotometricInterpretation === 2);
      if (
        bitsPerSample(fd) === 8 &&
        grayOrRgb &&
        !fd.JPEGTables &&
        (await supported)
      ) {
        try {
          return await decodeInBrowser(buffer, type, fd, samples);
        } catch {
          // Fall back.
        }
      }
      const Fallback = await fallbacks.get(type);
      if (!Fallback) throw new Error(`No decoder for this ${type} tile`);
      // geotiff's WebP decoder has no `decodeBlock`; image codecs use no predictor.
      return new Fallback(fd).decode(fd, buffer);
    }
  };
}

// On import, so on the main thread and in the decode worker.
for (const [codes, type, fallback] of IMAGE_CODECS) {
  fallbacks.set(
    type,
    fallback
      ? Promise.resolve(fallback)
      : // Read geotiff's registration (made on import) before replacing it.
        getDecoder({ Compression: codes[0] }).then(
          (decoder) => decoder.constructor as DecoderClass,
          () => undefined,
        ),
  );
  const Decoder = browserFirst(type);
  addDecoder(codes, () => Promise.resolve(Decoder));
}

/** Viv's loader registers an LZW decoder that ignores SamplesPerPixel. Install ours after that import. */
function registerLzwDecoder(): void {
  addDecoder(5, () => Promise.resolve(LZWDecoder));
}

/** MozJPEG instead of geotiff's JS decoder behind the browser. */
function registerJpegDecoder(): void {
  geotiffJpegDecoder ??= fallbacks.get("image/jpeg");
  fallbacks.set("image/jpeg", Promise.resolve(MozJpegDecoder));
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
