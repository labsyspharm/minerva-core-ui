import type { ImsChannelInfo } from "kiln-render";
import { useMemo } from "react";
import type { ConfigSourceDistribution } from "@/lib/authoring/config";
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
 * palette (psudo) adds, as for an OME-TIFF. `handleKey` names a local file's
 * stored handle (see ImageSourceVolume).
 */
export function buildVolumeImport(
  url: string,
  probe: VolumeProbe,
  opts?: { imageId?: string; handleKey?: string },
): Image {
  const imageId = opts?.imageId ?? crypto.randomUUID();
  const channels: ImageChannel[] = probe.channels.map((c) => {
    const [lo, hi] = c.displayRange ?? c.range;
    return {
      id: crypto.randomUUID(),
      index: c.index,
      name: c.name || `Channel ${c.index + 1}`,
      kind: "channel",
      sourceDataTypeId: probe.dtype,
      floatRange: { min: c.range[0], max: c.range[1] },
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

/** Per file, the histograms Imaris stores for its channels (read once). */
const storedHistograms = new Map<
  string,
  Promise<Map<number, ConfigSourceDistribution>>
>();

async function readStoredHistograms(
  source: ImageSourceVolume,
): Promise<Map<number, ConfigSourceDistribution>> {
  const opening = await openVolumeSource(source);
  if (opening.kind !== "ready") throw new Error(`${opening.name}: no access`);
  const { ImarisDataProvider } = await loadKiln();
  // One channel opens: histograms are read apart from the voxels.
  const provider = new ImarisDataProvider(opening.input, {
    workers: 1,
    channels: [0],
  });
  try {
    await provider.initialize();
    const read = await Promise.all(
      provider.allChannels.map(
        async ({ index }) =>
          [index, await provider.channelHistogram(index)] as const,
      ),
    );
    // 256 bins over the channel's range (its `floatRange`), as 2D's linear ones.
    return new Map(
      read.flatMap(([index, h]) =>
        h
          ? [
              [
                index,
                {
                  id: crypto.randomUUID(),
                  YValues: h.counts,
                  XScale: "linear",
                  YScale: "linear",
                  LowerRange: h.min,
                  UpperRange: h.max,
                },
              ] as const,
            ]
          : [],
      ),
    );
  } finally {
    provider.dispose();
  }
}

/**
 * Give `channelIds`' volume channels the histograms their files store, for
 * the contrast editor (2D's come from the loaders). A file that can't be
 * read without a click is skipped, and tried again next time.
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
      let read = storedHistograms.get(key);
      if (!read) {
        read = readStoredHistograms(source);
        storedHistograms.set(key, read);
        read.catch(() => storedHistograms.delete(key));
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
