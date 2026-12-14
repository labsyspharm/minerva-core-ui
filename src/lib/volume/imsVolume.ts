import type { ImsChannelInfo } from "kiln-render";
import { useMemo } from "react";
import {
  type ConfigSourceDistribution,
  histogramBitsFromDtype,
  histogramDistribution,
} from "@/lib/authoring/config";
import {
  channelFloatRange,
  type FloatRange,
  finiteSampleRange,
  isFloatDtype,
} from "@/lib/imaging/floatRange";
import { MAX_HISTOGRAM_TILE_PIXELS } from "@/lib/imaging/histogramBin";
import { histogramBinTile } from "@/lib/imaging/histogramBinPool";
import { mergeHistogramsIntoSourceChannelsByChannelId } from "@/lib/imaging/histogramLazy";
import { urlFileName } from "@/lib/imaging/sourceUrl";
import type {
  Image,
  ImageChannel,
  ImageSourceVolume,
} from "@/lib/stores/documentSchema";
import {
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { applySourceChannelsToImages } from "@/lib/stores/storeUtils";
import { openVolumeSource } from "./volumeSource";

/** kiln-render is ~2 MB; only stories with a volume load it. */
export const loadKiln = () => import("kiln-render");

/** `.ims` path (query / hash ignored). */
export function looksLikeImsUrl(url: string): boolean {
  try {
    return /\.ims$/i.test(new URL(url, "https://x.invalid").pathname);
  } catch {
    return /\.ims(?:[?#]|$)/i.test(url);
  }
}

export type VolumeProbe = {
  name: string;
  /** Finest-level voxels [x, y, z] */
  dimensions: [number, number, number];
  /** File voxel type, e.g. "float32", "uint16" */
  dtype: string;
  channels: ImsChannelInfo[];
};

/** Read Imaris metadata (header + attributes only; no voxel data). */
export async function probeImsVolume(
  source: string | File,
): Promise<VolumeProbe> {
  const { ImarisDataProvider } = await loadKiln();
  const provider = new ImarisDataProvider(source, { workers: 1 });
  try {
    const meta = await provider.initialize();
    return {
      name: meta.name,
      dimensions: meta.dimensions,
      dtype: meta.sourceDataType ?? "uint16",
      channels: provider.allChannels,
    };
  } finally {
    provider.dispose();
  }
}

/**
 * The document image for a volume import: flat channels with the file's
 * names and display ranges (as auto-contrast) but no colour, which the import
 * palette (psudo) adds, as for an OME-TIFF. A float volume's channels get
 * its range as their `floatRange`; integer ones have none, so their contrast
 * runs over the dtype as an OME-TIFF's does. `handleKey` names a local
 * file's stored handle (see ImageSourceVolume).
 */
export function buildVolumeImport(
  url: string,
  probe: VolumeProbe,
  opts?: { imageId?: string; handleKey?: string },
): Image {
  const imageId = opts?.imageId ?? crypto.randomUUID();
  const float = isFloatDtype(probe.dtype);
  const channels: ImageChannel[] = probe.channels.map((c) => {
    const [lo, hi] = c.displayRange ?? c.range;
    return {
      id: crypto.randomUUID(),
      index: c.index,
      name: c.name || `Channel ${c.index + 1}`,
      kind: "channel",
      sourceDataTypeId: probe.dtype,
      ...(float ? { floatRange: { min: c.range[0], max: c.range[1] } } : {}),
      gmmContrastLimits: { lower: lo, upper: hi },
      lowerLimit: lo,
      upperLimit: hi,
    };
  });
  const [sizeX, sizeY] = probe.dimensions;
  const leaf = decodeURIComponent(urlFileName(url));
  return {
    id: imageId,
    sizeX,
    sizeY,
    sizeC: channels.length,
    omeXmlHash: `ims:${url}`,
    basename: leaf || probe.name || "volume.ims",
    contentRole: "intensity",
    rotationDegrees: 0,
    flipHorizontal: false,
    flipVertical: false,
    translateX: 0,
    translateY: 0,
    displayScale: 1,
    opacity: 1,
    channels,
    source: {
      kind: "volume",
      url,
      ...(opts?.handleKey ? { handleKey: opts.handleKey } : {}),
      format: "ims",
    },
  };
}

export type VolumeImage = Image & { source: ImageSourceVolume };

export function isVolumeImage(im: Image | undefined): im is VolumeImage {
  return im?.source?.kind === "volume";
}

/** The story's 3D volume images (shown together), in document order. */
export function useVolumeImages(): VolumeImage[] {
  const images = useDocumentStore((s) => s.images);
  return useMemo(() => images.filter(isVolumeImage), [images]);
}

/** Per file, its channels' histograms (read once). */
const volumeHistograms = new Map<
  string,
  Promise<Map<number, ConfigSourceDistribution>>
>();

/**
 * Each channel's histogram, binned as 2D bins a low-resolution tile: from
 * the voxels of a coarse level (a chunk or a few per channel), zeros left
 * out and a log axis above 8 bits. Imaris's own stored histograms are no
 * use here: whole-volume counts in linear bins over the full range, where
 * the zeros outside a stitched region and the dark background fill the
 * first bin and hide the rest. A float channel is binned over its range
 * in `floatRanges` (else its samples').
 */
async function readVolumeHistograms(
  source: ImageSourceVolume,
  floatRanges: ReadonlyMap<number, FloatRange>,
): Promise<Map<number, ConfigSourceDistribution>> {
  const opening = await openVolumeSource(source);
  if (opening.kind !== "ready") throw new Error(`${opening.name}: no access`);
  const { ImarisDataProvider } = await loadKiln();
  // One channel opens: the samples are read apart from the voxel streaming.
  const provider = new ImarisDataProvider(opening.input, {
    workers: 1,
    channels: [0],
  });
  try {
    await provider.initialize();
    const read = await Promise.all(
      provider.allChannels.map(async ({ index }) => {
        // No more voxels than 2D bins from a tile.
        const s = await provider.channelSample(index, {
          maxVoxels: MAX_HISTOGRAM_TILE_PIXELS,
        });
        const float = isFloatDtype(s.dtype);
        const bits = histogramBitsFromDtype(s.dtype);
        if (bits == null) return null;
        const range = float
          ? (floatRanges.get(index) ?? finiteSampleRange(s.data))
          : null;
        const y = await histogramBinTile(bits, s.dims[0], s.data, range);
        if (y.length === 0) return null;
        return [index, histogramDistribution(y, bits, range, float)] as const;
      }),
    );
    return new Map(read.filter((e) => e !== null));
  } finally {
    provider.dispose();
  }
}

/**
 * Give `channelIds`' volume channels histograms, for the contrast editor
 * (2D's come from the loaders). A file that can't be read without a click
 * is skipped, and tried again next time.
 */
export async function ensureVolumeHistograms(
  channelIds: readonly string[],
): Promise<void> {
  const ids = new Set(channelIds);
  const volumes = useDocumentStore
    .getState()
    .images.filter(
      (im): im is VolumeImage =>
        isVolumeImage(im) && im.channels.some((c) => ids.has(c.id)),
    );
  const byChannelId = new Map<string, ConfigSourceDistribution>();
  await Promise.all(
    volumes.map(async ({ source, channels }) => {
      const key = [source.url, source.handleKey].join("\0");
      let read = volumeHistograms.get(key);
      if (!read) {
        const floatRanges = new Map(
          channels.flatMap((c) => {
            const r = isFloatDtype(c.sourceDataTypeId)
              ? channelFloatRange(c)
              : null;
            return r ? [[c.index, r] as const] : [];
          }),
        );
        read = readVolumeHistograms(source, floatRanges);
        volumeHistograms.set(key, read);
        read.catch(() => volumeHistograms.delete(key));
      }
      const histograms = await read.catch(() => null);
      for (const c of channels) {
        const h = histograms?.get(c.index);
        if (h && ids.has(c.id)) byChannelId.set(c.id, h);
      }
    }),
  );
  if (byChannelId.size === 0) return;
  const doc = useDocumentStore.getState();
  const prev = flattenImageChannelsInDocumentOrder(doc.images);
  const next = mergeHistogramsIntoSourceChannelsByChannelId(prev, byChannelId);
  if (next !== prev)
    doc.setImages(applySourceChannelsToImages(doc.images, next));
}
