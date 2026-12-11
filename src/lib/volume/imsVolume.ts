import type { ImsChannelInfo } from "kiln-render";
import { useMemo } from "react";
import { urlFileName } from "@/lib/imaging/sourceUrl";
import type {
  Image,
  ImageChannel,
  ImageSourceVolume,
} from "@/lib/stores/documentSchema";
import { useDocumentStore } from "@/lib/stores/documentStore";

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
