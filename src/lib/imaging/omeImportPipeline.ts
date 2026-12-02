import { extractChannels } from "@/lib/authoring/config";
import {
  isImageChannel,
  isRgbDisplaySource,
  resolveImageImportRole,
} from "@/lib/imaging/channelKind";
import { loadOmeLoaderForRole } from "@/lib/imaging/filesystem";
import type { DecodePool } from "@/lib/imaging/omeDecodePool";
import type { Loader } from "@/lib/imaging/viv";
import type { Image } from "@/lib/stores/documentSchema";
import type { Channel } from "@/lib/stores/documentStore";
import { flattenImageChannelsInDocumentOrder } from "@/lib/stores/documentStore";
import {
  applySourceChannelsToImages,
  rebindReplacementImageChannels,
  replaceImageRowInDocument,
} from "@/lib/stores/storeUtils";
import { renameChannelsFromMarkers } from "./markerCsv";
import {
  mergeExtractedChannelsIntoImages,
  type OmeImageImportRole,
  prepareImportedSourceChannels,
} from "./omeImport";
import { applySharedImportPaletteToSourceChannels } from "./psudoPalette";
import { seedMaskSourceChannelStyles } from "./sourceChannelStyle";
import { urlFileName } from "./sourceUrl";

const PACKED_RGB_IF_NAMES = new Set(["r", "g", "b"]);

/** Viv planar packed RGB names the planes R/G/B; IF import uses Channel 1/2/3. */
function namePackedRgbIfChannels(channels: Channel[]): Channel[] {
  const intensity = channels
    .filter(isImageChannel)
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  if (intensity.length !== 3) return channels;
  if (
    !intensity.every((c) =>
      PACKED_RGB_IF_NAMES.has((c.name ?? "").trim().toLowerCase()),
    )
  ) {
    return channels;
  }
  const names = new Map(
    intensity.map((c, i) => [c.id, `Channel ${i + 1}`] as const),
  );
  return channels.map((c) => {
    const name = names.get(c.id);
    return name ? { ...c, name } : c;
  });
}

/**
 * Pure core for one OME image: extract channels, prepare names/styles, merge
 * into the image list (returned). Callers own loader creation, palette,
 * sources/handles, store writes, and ROI attach.
 */
export function buildOmeImportSlice(args: {
  loader: Loader;
  role: OmeImageImportRole;
  basename: string;
  sourceImageId: string;
  existingImages: Image[];
  /** Persist when import dialog asked RGB vs separate channels. */
  rgbDisplay?: boolean;
  /** 0-based channel index → marker name from an optional markers.csv. */
  channelNames?: ReadonlyMap<number, string>;
}): Image[] {
  const {
    loader,
    role,
    basename,
    sourceImageId,
    existingImages,
    rgbDisplay,
    channelNames,
  } = args;
  const defaultKind = role === "segmentation" ? "mask" : "channel";
  const extracted = extractChannels(
    loader,
    "Colorimetric",
    sourceImageId,
    defaultKind,
  );
  let sourceChannels = prepareImportedSourceChannels(
    extracted.SourceChannels,
    role,
    basename,
    existingImages,
  );
  if (role === "intensity" && rgbDisplay === false) {
    sourceChannels = namePackedRgbIfChannels(sourceChannels);
    sourceChannels = sourceChannels.map((c, i) =>
      c.name === "H&E" ? { ...c, name: `Channel ${i + 1}` } : c,
    );
  }
  if (role === "segmentation") {
    sourceChannels = seedMaskSourceChannelStyles(sourceChannels);
  }
  if (role === "intensity" && channelNames && channelNames.size > 0) {
    const renamed = renameChannelsFromMarkers(sourceChannels, channelNames);
    if (renamed.applied === 0) {
      throw new Error("Couldn't match the markers CSV to any channel.");
    }
    sourceChannels = renamed.channels;
  }
  const taggedForRgb =
    rgbDisplay == null
      ? sourceChannels
      : sourceChannels.map((c) => ({ ...c, rgbDisplay }));
  const persistRgbDisplay =
    role === "intensity"
      ? (rgbDisplay ?? (isRgbDisplaySource(taggedForRgb) ? true : undefined))
      : undefined;
  return mergeExtractedChannelsIntoImages(
    existingImages,
    sourceImageId,
    loader,
    basename,
    role,
    taggedForRgb,
    persistRgbDisplay,
  );
}

/** Re-apply source-channel palette into images (fresh replace, no groups). */
export async function applyPaletteToFlatImportImages(
  images: Image[],
): Promise<Image[]> {
  const flat = flattenImageChannelsInDocumentOrder(images);
  const styled = await applySharedImportPaletteToSourceChannels(flat);
  return applySourceChannelsToImages(images, styled);
}

export type OmeImageSource =
  | { kind: "local"; handle: Handle.File }
  | { kind: "url"; url: string };

export type ReplaceOmeImageResult =
  | {
      ok: true;
      oldImageId: string;
      newImageId: string;
      loader: Loader;
      basename: string;
      nextImages: Image[];
      oldLocalHandleKey?: string;
    }
  | { ok: false; reason: "missing" | "unsupported" | "error"; error?: string };

/**
 * Load an OME-TIFF file or URL as a replacement for `imageId`: new image id,
 * same channel ids (by index). Caller persists a local handle or URL source
 * and updates React loader entries / channel store.
 */
export async function replaceOmeImageInDocument(args: {
  images: Image[];
  imageId: string;
  source: OmeImageSource;
  pool?: DecodePool;
}): Promise<ReplaceOmeImageResult> {
  const { images, imageId, source, pool } = args;
  const oldImage = images.find((im) => im.id === imageId);
  if (!oldImage) return { ok: false, reason: "missing" };
  if (
    oldImage.source?.kind === "jpeg" ||
    oldImage.source?.kind === "dicomWeb"
  ) {
    return { ok: false, reason: "unsupported" };
  }

  const oldLocalHandleKey =
    oldImage.source?.kind === "local" ? oldImage.source.handleKey : undefined;
  const basename =
    source.kind === "local"
      ? (await source.handle.getFile()).name
      : urlFileName(source.url) || "remote.ome.tif";
  const role = resolveImageImportRole({
    contentRole: oldImage.contentRole,
    channels: oldImage.channels ?? [],
  });
  const loader = await loadOmeLoaderForRole(role, {
    ...source,
    pool,
    rgbDisplay: oldImage.rgbDisplay,
  });
  const newImageId = crypto.randomUUID();
  const withoutOld = images.filter((im) => im.id !== imageId);
  const incoming = buildOmeImportSlice({
    loader,
    role,
    basename,
    sourceImageId: newImageId,
    existingImages: withoutOld,
  }).find((im) => im.id === newImageId);
  if (!incoming) {
    return {
      ok: false,
      reason: "error",
      error: "Couldn't create the replacement image.",
    };
  }

  const rebound = rebindReplacementImageChannels(oldImage, incoming);
  if ("error" in rebound) {
    return { ok: false, reason: "error", error: rebound.error };
  }

  return {
    ok: true,
    oldImageId: imageId,
    newImageId,
    loader,
    basename,
    nextImages: replaceImageRowInDocument(images, imageId, rebound),
    oldLocalHandleKey,
  };
}
