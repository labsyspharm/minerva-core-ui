import type { Layer } from "@deck.gl/core";
import { isInterleaved, MultiscaleImageLayer } from "@hms-dbmi/viv";
import { useMemo, useRef } from "react";
import {
  bitmapLayerOpacity,
  type ImageOpacityPreview,
  imageFadeParameters,
  opacityForImage,
} from "@/lib/imaging/imageOpacity";
import type {
  JpegLoaderEntry,
  LoaderList,
  MainSettings,
  OmeLoaderEntry,
} from "@/lib/imaging/loaderEntries";
import type {
  ChannelRendering,
  ImageOrientationPreview,
} from "@/lib/stores/appStore";
import type {
  Channel,
  ChannelGroup,
  Image,
  ImageOrientation,
} from "@/lib/stores/documentStore";
import { buildImageViewerSignature } from "@/lib/viewer/imageViewerSignature";
import { visibilitiesShowingOnlyGroup } from "./channelCompositor";
import type { JpegExportTransfer } from "./cubeRootEncoding";
import { createTileLayers } from "./dicom.js";
import type { DicomIndex } from "./dicomIndex";
import { orientationForImage } from "./imageOrientation";
import { createJpegLayers } from "./jpeg.js";
import { JPEG_BAKED_CONTRAST_LIMIT } from "./jpegPyramid";
import {
  type Loader,
  PlaceholderTileset2D,
  TILE_CACHE_PROPS,
  toSettings,
} from "./viv";
import "./vivNearestSampling";
import "./vivMaskedRgbTiles";
import { LENS_LAYER_ID_PREFIX } from "@/lib/viewer/lensLayers";
import { useLensJpegLoaderEntries } from "./loadJpegFromDocument";
import { inheritUnitlessPhysicalSize, layerModelMatrix } from "./worldFrame";

/** Fold live channel drag preview into Viv settings without writing the document. */
function applyChannelRendering<S extends MainSettings>(
  settings: S,
  live: ChannelRendering | null | undefined,
): S {
  if (!live) return settings;
  const ids = settings.sourceChannelIds;
  if (!ids?.length) return settings;
  const idx = ids.indexOf(live.sourceChannelId);
  if (idx < 0) return settings;
  if (live.kind === "contrast") {
    if (idx >= settings.contrastLimits.length) return settings;
    const contrastLimits = settings.contrastLimits.map((pair, i) =>
      i === idx
        ? ([live.lower, live.upper] as [number, number])
        : ([pair[0], pair[1]] as [number, number]),
    );
    return { ...settings, contrastLimits };
  }
  if (idx >= settings.colors.length) return settings;
  const r = Math.round(Math.max(0, Math.min(255, live.r)));
  const g = Math.round(Math.max(0, Math.min(255, live.g)));
  const b = Math.round(Math.max(0, Math.min(255, live.b)));
  const colors = settings.colors.map((triple, i) =>
    i === idx
      ? ([r, g, b] as [number, number, number])
      : ([triple[0], triple[1], triple[2]] as [number, number, number]),
  );
  return { ...settings, colors };
}

type ViewerLoaderSources = {
  dicomIndexList?: DicomIndex[];
  omeLoaderEntries?: OmeLoaderEntry[];
  jpegLoaderEntries?: JpegLoaderEntry[];
};

/** Loader-list rows in paint order: DICOM → OME → encoded pyramids. */
function loaderListFromEntries(sources: ViewerLoaderSources): LoaderList {
  const {
    dicomIndexList = [],
    omeLoaderEntries = [],
    jpegLoaderEntries = [],
  } = sources;
  const list = [
    ...dicomIndexList.map(({ sourceImageId, loader, modality }) => ({
      sourceImageId,
      loader,
      modality,
    })),
    ...omeLoaderEntries.map(({ sourceImageId, loader }) => ({
      sourceImageId,
      loader,
      modality: "Colorimetric" as const,
    })),
    ...jpegLoaderEntries.map(({ sourceImageId, loader }) => ({
      sourceImageId,
      loader,
      modality: "Colorimetric" as const,
    })),
  ];
  inheritUnitlessPhysicalSize(list.map((row) => row.loader));
  return list;
}

function createDicomTileLayer(args: {
  entry: DicomIndex;
  settings: unknown;
  remountKey?: string | number;
  idPrefix: string;
  orientation?: ImageOrientation | null;
  opacity: number;
}): Layer | null {
  const rgbImage = args.entry.modality === "Brightfield";
  const remount = args.remountKey === undefined ? "" : `-r${args.remountKey}`;
  const imageKey = args.entry.sourceImageId || `dicom-${args.entry.series}`;
  return createTileLayers({
    pyramids: args.entry.pyramids,
    dicomLoader: args.entry.loader,
    settings: args.settings,
    rgbImage,
    imageID: `${args.idPrefix}${imageKey}${remount}`,
    modelMatrix: layerModelMatrix(args.entry.loader, args.orientation),
    opacity: args.opacity,
  });
}

/** Later OME intensity layers: skip Viv's opaque background and add onto the base. */
const OME_INTENSITY_OVERLAY_PROPS = {
  refinementStrategy: "no-overlap" as const,
  parameters: {
    blend: true,
    blendColorOperation: "add",
    blendAlphaOperation: "add",
    blendColorSrcFactor: "one",
    blendColorDstFactor: "one",
    blendAlphaSrcFactor: "one",
    blendAlphaDstFactor: "one",
  },
};

function createMultiscaleLayer(args: {
  loader: Loader;
  settings: MainSettings | Record<string, unknown>;
  /** Stable deck.gl layer id (e.g. sourceImageId); remountKey is appended. */
  layerId: string;
  /** Appended to the layer id (e.g. after export remount). */
  remountKey?: string | number;
  /**
   * JPEG OME-TIFF export transfer. Contrast is baked into tiles — force full
   * display window like jpeg-pyramid (see jpeg.js).
   */
  transfer?: JpegExportTransfer;
  overlay?: boolean;
  orientation?: ImageOrientation | null;
  opacity: number;
}): Layer {
  const base = args.settings as MainSettings;
  const settings: MainSettings =
    args.transfer === "contrast" && Array.isArray(base.contrastLimits)
      ? {
          ...base,
          contrastLimits: base.contrastLimits.map(
            () => JPEG_BAKED_CONTRAST_LIMIT,
          ),
        }
      : base;
  const remount = args.remountKey === undefined ? "" : `-r${args.remountKey}`;
  return new MultiscaleImageLayer({
    id: `${args.layerId}${remount}`,
    ...settings,
    ...TILE_CACHE_PROPS,
    TilesetClass: PlaceholderTileset2D,
    // Viv's overview ImageLayer getRaster()s the full coarsest plane; isLoaded
    // waits on that decode even after tiles have painted.
    excludeBackground: true,
    ...(args.overlay ? OME_INTENSITY_OVERLAY_PROPS : {}),
    ...imageFadeParameters(Boolean(args.overlay), args.opacity),
    // Viv draws interleaved (packed RGB) tiles with deck's BitmapLayer.
    opacity: isInterleaved(args.loader.data[0].shape)
      ? bitmapLayerOpacity(args.opacity)
      : args.opacity,
    loader: args.loader.data,
    modelMatrix: layerModelMatrix(args.loader, args.orientation),
  } as never);
}

function createEncodedImageLayer(args: {
  entry: JpegLoaderEntry;
  settings: unknown;
  remountKey?: string | number;
  idPrefix: string;
  orientation?: ImageOrientation | null;
  opacity: number;
}): Layer {
  const remount = args.remountKey === undefined ? "" : `-r${args.remountKey}`;
  return createJpegLayers({
    jpegLoader: args.entry.loader.data,
    settings: args.settings,
    transfer: args.entry.transfer ?? "contrast",
    layerId: `${args.idPrefix}jpeg-${args.entry.sourceImageId}${remount}`,
    modelMatrix: layerModelMatrix(args.entry.loader, args.orientation),
    opacity: args.opacity,
  });
}

type LoaderEntries = {
  dicomIndexList: DicomIndex[];
  omeLoaderEntries: OmeLoaderEntry[];
  jpegLoaderEntries: JpegLoaderEntry[];
};

/** One group's Viv settings for every loader, in `buildImageLayers` order. */
function settingsListsFor(
  toDocSettings: ReturnType<typeof toSettings>,
  groupId: string | null,
  visibilities: Record<string, boolean>,
  rowVisibilities: Record<string, boolean>,
  { dicomIndexList, omeLoaderEntries, jpegLoaderEntries }: LoaderEntries,
) {
  const settingsFor = (
    modality: string,
    loader: Loader | undefined,
    sourceImageId?: string,
  ) =>
    toDocSettings(
      groupId,
      modality,
      loader,
      visibilities,
      sourceImageId,
      rowVisibilities,
    ) as MainSettings;
  return {
    dicomSettingsList: dicomIndexList.map(
      ({ loader, modality, sourceImageId }) =>
        settingsFor(modality, loader, sourceImageId || undefined),
    ),
    omeSettingsList: omeLoaderEntries.map(({ loader, sourceImageId }) =>
      settingsFor("Colorimetric", loader, sourceImageId),
    ),
    jpegSettingsList: jpegLoaderEntries.map(({ loader, sourceImageId }) =>
      settingsFor("Colorimetric", loader, sourceImageId),
    ),
  };
}

function buildImageLayers(args: {
  dicomIndexList?: DicomIndex[];
  omeLoaderEntries?: OmeLoaderEntry[];
  jpegLoaderEntries?: JpegLoaderEntry[];
  dicomSettingsList?: unknown[];
  omeSettingsList?: unknown[];
  jpegSettingsList?: unknown[];
  remountKey?: string | number;
  images?: Image[];
  orientationPreview?: ImageOrientationPreview | null;
  opacityPreview?: ImageOpacityPreview | null;
  /** Keeps a second set of layers (the waypoint lens) apart from the first. */
  idPrefix?: string;
  /** Multiplies every image's opacity (the lens fade). */
  opacityScale?: number;
}): Layer[] {
  const dicomIndexList = args.dicomIndexList ?? [];
  const omeLoaderEntries = args.omeLoaderEntries ?? [];
  const jpegLoaderEntries = args.jpegLoaderEntries ?? [];
  const dicomSettingsList = args.dicomSettingsList ?? [];
  const omeSettingsList = args.omeSettingsList ?? [];
  const jpegSettingsList = args.jpegSettingsList ?? [];
  const {
    images,
    orientationPreview,
    opacityPreview,
    idPrefix = "",
    opacityScale = 1,
  } = args;
  const opacityOf = (sourceImageId: string | undefined) =>
    opacityForImage(images, sourceImageId, opacityPreview) * opacityScale;

  let omeVisiblePainted = 0;
  return [
    ...dicomIndexList.flatMap((entry, i) => {
      const settings = dicomSettingsList[i] as MainSettings | undefined;
      if (!settings?.selections?.length) return [];
      const layer = createDicomTileLayer({
        entry,
        settings,
        remountKey: args.remountKey,
        idPrefix,
        orientation: orientationForImage(
          images,
          entry.sourceImageId,
          orientationPreview,
        ),
        opacity: opacityOf(entry.sourceImageId),
      });
      if (!layer) return [];
      return [layer];
    }),
    ...omeLoaderEntries.flatMap(({ loader, transfer, sourceImageId }, i) => {
      const settings = omeSettingsList[i] as MainSettings | undefined;
      // Mask-only loaders have no intensity selections; painted by createMaskTileLayer.
      if (!settings?.selections?.length) return [];
      const overlay = omeVisiblePainted > 0;
      omeVisiblePainted += 1;
      return [
        createMultiscaleLayer({
          loader,
          settings,
          layerId: `${idPrefix}mainLayer-${sourceImageId}`,
          remountKey: args.remountKey,
          overlay,
          orientation: orientationForImage(
            images,
            sourceImageId,
            orientationPreview,
          ),
          opacity: opacityOf(sourceImageId),
          ...(transfer ? { transfer } : {}),
        }),
      ];
    }),
    ...jpegLoaderEntries.flatMap((entry, i) => {
      const settings = jpegSettingsList[i] as MainSettings | undefined;
      if (!settings?.selections?.length) return [];
      return [
        createEncodedImageLayer({
          entry,
          settings,
          remountKey: args.remountKey,
          idPrefix,
          orientation: orientationForImage(
            images,
            entry.sourceImageId,
            orientationPreview,
          ),
          opacity: opacityOf(entry.sourceImageId),
        }),
      ];
    }),
  ];
}

/** Settings, loader list, and layers for document-backed playback / authoring. */
export function useViewerLayers(args: {
  dicomIndexList?: DicomIndex[];
  omeLoaderEntries: OmeLoaderEntry[];
  jpegLoaderEntries: JpegLoaderEntry[];
  sourceChannels: Channel[];
  channelGroups: ChannelGroup[];
  activeChannelGroupId: string | null;
  channelVisibilities: Record<string, boolean>;
  channelGroupRowVisibilities: Record<string, boolean>;
  /** Authoring: live contrast/color drag preview (CDN omits). */
  channelRendering?: ChannelRendering | null;
  /** Document images (for per-image orientation → modelMatrix). */
  images?: Image[];
  /** Authoring: live orientation drag preview (CDN omits). */
  orientationPreview?: ImageOrientationPreview | null;
  /** Authoring: live image-opacity slider (CDN omits). */
  opacityPreview?: ImageOpacityPreview | null;
  /** Authoring: bump after export to recreate GL layers (CDN omits). */
  remountKey?: string | number;
  /** Waypoint lens group, drawn as a second set of layers (`buildLensImageLayers`). */
  lensGroupId?: string | null;
}) {
  const {
    dicomIndexList = [],
    omeLoaderEntries,
    jpegLoaderEntries,
    sourceChannels,
    channelGroups,
    activeChannelGroupId,
    channelVisibilities,
    channelGroupRowVisibilities,
    channelRendering = null,
    images,
    orientationPreview = null,
    opacityPreview = null,
    remountKey,
    lensGroupId = null,
  } = args;

  // Histogram merges rewrite `sourceChannels` identity without changing Viv paint
  // inputs. Key config/settings/layers on a signature that omits distributions.
  const channelsSignature = buildImageViewerSignature(
    channelGroups,
    sourceChannels,
  );
  const channelsRef = useRef({ sourceChannels, channelGroups });
  channelsRef.current = { sourceChannels, channelGroups };

  const toDocSettings = useMemo(() => {
    // `channelsSignature` is the intentional memo key (histogram-stable).
    // Read channels from the ref so we close over the arrays from this signature.
    void channelsSignature;
    const { sourceChannels: sc, channelGroups: cg } = channelsRef.current;
    return toSettings({
      SourceChannels: sc,
      channelGroups: cg,
    });
  }, [channelsSignature]);

  const loaderList = useMemo(
    () =>
      loaderListFromEntries({
        dicomIndexList,
        omeLoaderEntries,
        jpegLoaderEntries,
      }),
    [dicomIndexList, omeLoaderEntries, jpegLoaderEntries],
  );

  const { dicomSettingsList, omeSettingsList, jpegSettingsList } = useMemo(
    () =>
      settingsListsFor(
        toDocSettings,
        activeChannelGroupId,
        channelVisibilities,
        channelGroupRowVisibilities,
        { dicomIndexList, omeLoaderEntries, jpegLoaderEntries },
      ),
    [
      dicomIndexList,
      omeLoaderEntries,
      jpegLoaderEntries,
      toDocSettings,
      activeChannelGroupId,
      channelVisibilities,
      channelGroupRowVisibilities,
    ],
  );

  const dicomSettingsWithLive = useMemo(
    () =>
      dicomSettingsList.map((settings) =>
        applyChannelRendering(settings as MainSettings, channelRendering),
      ),
    [dicomSettingsList, channelRendering],
  );

  const omeSettingsWithLive = useMemo(
    () =>
      omeSettingsList.map((settings) =>
        applyChannelRendering(settings as MainSettings, channelRendering),
      ),
    [omeSettingsList, channelRendering],
  );

  const jpegSettingsWithLive = useMemo(
    () =>
      jpegSettingsList.map((settings) =>
        applyChannelRendering(settings as MainSettings, channelRendering),
      ),
    [jpegSettingsList, channelRendering],
  );

  const mainSettingsList = useMemo(
    () => [
      ...dicomSettingsWithLive,
      ...omeSettingsWithLive,
      ...jpegSettingsWithLive,
    ],
    [dicomSettingsWithLive, omeSettingsWithLive, jpegSettingsWithLive],
  );

  const imageLayers = useMemo(
    () =>
      buildImageLayers({
        dicomIndexList,
        omeLoaderEntries,
        jpegLoaderEntries,
        // Live rendering must reach layers (not only mainSettingsList props).
        dicomSettingsList: dicomSettingsWithLive,
        omeSettingsList: omeSettingsWithLive,
        jpegSettingsList: jpegSettingsWithLive,
        remountKey,
        images,
        orientationPreview,
        opacityPreview,
      }),
    [
      dicomIndexList,
      omeLoaderEntries,
      jpegLoaderEntries,
      dicomSettingsWithLive,
      omeSettingsWithLive,
      jpegSettingsWithLive,
      remountKey,
      images,
      orientationPreview,
      opacityPreview,
    ],
  );

  const lensGroup = useMemo(
    () =>
      lensGroupId
        ? (channelGroups.find((g) => g.id === lensGroupId) ?? null)
        : null,
    [channelGroups, lensGroupId],
  );
  const lensJpegLoaderEntries = useLensJpegLoaderEntries(
    jpegLoaderEntries,
    images ?? EMPTY_IMAGES,
    lensGroup,
  );

  // An empty visibility map means "first group". The lens has to name its group.
  // Live contrast/colour preview stays on the base image.
  const lensSettings = useMemo(() => {
    if (!lensGroup) return null;
    const { sourceChannels, channelGroups } = channelsRef.current;
    const only = visibilitiesShowingOnlyGroup({
      group: lensGroup,
      channelGroups,
      sourceChannels,
      stackVisibilities: {},
    });
    return settingsListsFor(
      toDocSettings,
      lensGroup.id,
      only.channelVisibilities,
      only.channelGroupRowVisibilities,
      {
        dicomIndexList,
        omeLoaderEntries,
        jpegLoaderEntries: lensJpegLoaderEntries,
      },
    );
  }, [
    lensGroup,
    toDocSettings,
    dicomIndexList,
    omeLoaderEntries,
    lensJpegLoaderEntries,
  ]);

  /**
   * The lens group's layers at a given fade. The viewer owns the fade, so a
   * drag rebuilds these layers there instead of re-rendering the app shell.
   */
  const buildLensImageLayers = useMemo(
    () =>
      lensSettings
        ? (opacity: number) =>
            buildImageLayers({
              dicomIndexList,
              omeLoaderEntries,
              jpegLoaderEntries: lensJpegLoaderEntries,
              ...lensSettings,
              remountKey,
              images,
              orientationPreview,
              opacityPreview,
              idPrefix: LENS_LAYER_ID_PREFIX,
              opacityScale: opacity,
            })
        : null,
    [
      lensSettings,
      dicomIndexList,
      omeLoaderEntries,
      lensJpegLoaderEntries,
      remountKey,
      images,
      orientationPreview,
      opacityPreview,
    ],
  );

  return { loaderList, mainSettingsList, imageLayers, buildLensImageLayers };
}

const EMPTY_IMAGES: Image[] = [];
