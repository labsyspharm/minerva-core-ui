import { OrthographicView, type OrthographicViewState } from "@deck.gl/core";
import Deck, { type DeckGLRef } from "@deck.gl/react";
import { ScaleBarLayer } from "@hms-dbmi/viv";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import "@deck.gl/widgets/stylesheet.css";

import type { Layer } from "@deck.gl/core";
import { MaskExtension } from "@deck.gl/extensions";
import { BitmapLayer, PolygonLayer } from "@deck.gl/layers";
import { ImageArrangeBox } from "@/components/shared/viewer/ImageArrangeBox";
import {
  LensRing,
  type LensSpinnerHandle,
} from "@/components/shared/viewer/LensRing";
import { LoadingWidget } from "@/components/shared/viewer/layers/LoadingWidget";
import {
  classViewFor,
  gpuStyleForFeatureTable,
  withHiddenClasses,
} from "@/lib/featureTable";
import { useFeatureTableLutEpoch } from "@/lib/featureTable/hooks";
import { isMaskSourceRendered } from "@/lib/imaging/channelCompositor";
import {
  DEFAULT_MASK_VISUALIZATION,
  isMaskChannel,
} from "@/lib/imaging/channelKind";
import { opacityForImage } from "@/lib/imaging/imageOpacity";
import { orientationForImage } from "@/lib/imaging/imageOrientation";
import type { LoaderList } from "@/lib/imaging/loaderEntries";
import {
  IMAGE_SELECTION_MASK_LAYER_ID,
  SELECTION_MASK_CHANNEL_KEY,
  selectionMaskBinaryImageData,
  selectionMaskDisplayImageData,
} from "@/lib/imaging/maskLayers";
import { createMaskTileLayer } from "@/lib/imaging/maskTileLayer";
import { effectiveMaskVisualizationForSource } from "@/lib/imaging/sourceChannelStyle";
import type { Loader } from "@/lib/imaging/viv";
import {
  viewStateToWorld,
  WORLD_MICRON,
  worldFrameFromLoader,
} from "@/lib/imaging/worldFrame";
import { createSam2ImageFetcher } from "@/lib/sam2/sam2ImageFetcher";
import { useShapeLayers } from "@/lib/shapes/shapeLayers";
import type { OverlayLayer } from "@/lib/shapes/shapeModel";
import { legendClassKey, useAppStore } from "@/lib/stores/appStore";
import {
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { uniqueImageDisplayLabels } from "@/lib/stores/storeUtils";
import { useActiveWaypoint } from "@/lib/stores/useActiveWaypoint";
import { buildStamp } from "@/lib/version/buildStamp";
import { isTextField } from "@/lib/viewer/isTextField";
import {
  clipLensImageLayers,
  createLensOverlayLayers,
  drawDeckWithoutLens,
  lensTilesLoading,
  setDeckLayersNow,
} from "@/lib/viewer/lensLayers";
import {
  getViewerViewportSnapshotFromDeck,
  orthographicZoomToNumber,
  registerViewerLiveSnapshotReader,
  toFlatViewState,
  WAYPOINT_TRANSITION_INTERPOLATOR,
  withOrthoZoom,
} from "@/lib/viewer/viewerViewport";
import type { ActiveLens } from "@/lib/waypoints/useWaypointLens";
import { getWaypointViewState } from "@/lib/waypoints/waypoint";
import {
  WAYPOINT_THUMBNAIL_JPEG_QUALITY,
  WAYPOINT_THUMBNAIL_PIXEL_SIZE,
} from "@/lib/waypoints/waypointThumbnail";
import styles from "./ImageViewer.module.css";

/** Keep in sync with `OrthographicView({ id })` below. */
const ORTHO_VIEW_ID = "ortho";
const SCALEBAR_VIEW_ID = "scalebar-overlay";

const WAYPOINT_FLY_MS = 1400;
/** Wheel flickers isZooming off between notches; wait before syncing React. */
const CAMERA_IDLE_COMMIT_MS = 160;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

// Fixed for the life of the page.
const BUILD_STAMP = buildStamp();

function planeWidth(plane: Loader["data"][number]): number {
  const i = plane.labels.indexOf("x");
  return i >= 0 ? (plane.shape[i] ?? 0) : 0;
}

/** Avivator Footer: `"1/5 [t, c, z, y, x]"` — 1 is finest. */
function formatPyramidStatus(zoom: number, loader: Loader): string | null {
  const planes = loader.data;
  if (planes.length === 0) return null;
  const baseWidth = planeWidth(planes[0]);
  const levelZooms = planes.map((level) => {
    const width = planeWidth(level);
    return -Math.round(Math.log2(baseWidth / width));
  });
  const coarsest = levelZooms[levelZooms.length - 1] ?? 0;
  const zoomOffset = Math.round(
    Math.log2(worldFrameFromLoader(loader).umPerPixelX || 1),
  );
  const tileZ = Math.min(0, Math.max(coarsest, Math.ceil(zoom + zoomOffset)));
  let snapped = coarsest;
  for (const lz of levelZooms) {
    if (lz <= tileZ) {
      snapped = lz;
      break;
    }
  }
  const resolution = Math.max(0, levelZooms.indexOf(snapped));
  const shape = planes[resolution]?.shape;
  if (!shape) return null;
  return `${resolution + 1}/${planes.length} [${shape.join(", ")}]`;
}

type PyramidHudLine = { key: string; text: string };

function formatPyramidHudLines(
  zoom: number,
  loaders: LoaderList,
  images: Parameters<typeof uniqueImageDisplayLabels>[0],
): PyramidHudLine[] {
  const labels = uniqueImageDisplayLabels(images);
  const rows: { key: string; status: string; label: string }[] = [];
  const seen = new Set<string>();
  for (const item of loaders) {
    const key = item.sourceImageId ?? `${item.modality}:${rows.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const status = formatPyramidStatus(zoom, item.loader);
    if (!status) continue;
    rows.push({
      key,
      status,
      label:
        (item.sourceImageId && labels.get(item.sourceImageId)) || item.modality,
    });
  }
  if (rows.length === 0) return [];
  if (rows.length > 1 && rows.every((row) => row.status === rows[0].status)) {
    return [
      ...rows.map((row) => ({ key: row.key, text: row.label })),
      { key: `${rows[0].key}-level`, text: rows[0].status },
    ];
  }
  return rows.map((row) => ({
    key: row.key,
    text: `${row.label} · ${row.status}`,
  }));
}

const deckViewStates = (
  ortho: OrthographicViewState,
  width: number,
  height: number,
) => ({
  [ORTHO_VIEW_ID]: ortho,
  [SCALEBAR_VIEW_ID]: {
    zoom: 0,
    target: [width / 2, height / 2, 0],
  } as OrthographicViewState,
});

type InteractionType = "click" | "dragStart" | "drag" | "dragEnd" | "hover";
type InteractionCallback = (
  type: InteractionType,
  coordinate: number[],
) => void;

/** Compatible with Deck.gl PickingInfo */
type PickInfo = {
  coordinate?: number[] | [number, number, number];
  layer?: {
    id: string;
  };
  object?: { id?: string };
  x?: number;
  y?: number;
  z?: number;
  viewport?: {
    id?: string;
    x: number;
    y: number;
    unproject: (position: number[], opts?: { topLeft?: boolean }) => number[];
  };
};

/** (worldX, worldY) -> [screenX, screenY] in canvas pixels; used for brush. */
type WorldToScreen = (
  worldX: number,
  worldY: number,
) => [number, number] | undefined;

/** Drag on these tools draws or places a shape, so the view must not pan. */
const TOOLS_THAT_DRAW_ON_DRAG = new Set([
  "rectangle",
  "ellipse",
  "arrow",
  "line",
  "lasso",
  "polyline",
  "brush",
  "point",
]);

/** Translate Deck.gl pick events into overlay / brush interactions. */
const createDragHandlers = (
  activeTool: string,
  onInteraction?: InteractionCallback,
  getScreenFromWorld?: WorldToScreen,
) => {
  if (!onInteraction) {
    return {
      onClick: undefined,
      onDragStart: undefined,
      onDrag: undefined,
      onDragEnd: undefined,
      onHover: undefined,
    };
  }

  const emit = (type: InteractionType, coordinate?: number[]) => {
    if (coordinate) {
      onInteraction(type, coordinate);
    }
  };

  const xyFinite = (p: number[] | null | undefined): p is number[] =>
    !!p && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);

  // Prefer viewport unproject on the slide (any view that is not the scale bar).
  // Fall back to layer `coordinate` — MultiscaleImageLayer can lie outside tiles.
  const toCoord = (info: PickInfo): [number, number, number] | undefined => {
    const vp = info.viewport;
    const { x, y } = info;
    if (
      vp &&
      vp.id !== SCALEBAR_VIEW_ID &&
      typeof x === "number" &&
      typeof y === "number" &&
      Number.isFinite(x) &&
      Number.isFinite(y)
    ) {
      const u = vp.unproject([x - vp.x, y - vp.y]);
      if (xyFinite(u)) {
        return [u[0], u[1], u[2] ?? 0];
      }
    }
    const c = info.coordinate;
    if (xyFinite(c)) {
      return [c[0], c[1], c[2] ?? 0];
    }
    return undefined;
  };

  const store = useAppStore.getState;

  return {
    onClick: (info: PickInfo) => {
      const coord = toCoord(info);
      // For brush tool, treat a simple click as a single stamped stroke that
      // immediately finalizes into a circular shape.
      if (coord && activeTool === "brush" && getScreenFromWorld) {
        const screen = getScreenFromWorld(coord[0], coord[1]);
        if (screen) {
          store().brushPaintStart(screen);
          store().brushPaintEnd();
        }
      }
      if (coord) emit("click", coord);
    },

    onDragStart: (
      info: PickInfo,
      event?: { stopImmediatePropagation?: () => void },
    ) => {
      // Runs before the view controller, so the same drag does not start a pan.
      if (
        TOOLS_THAT_DRAW_ON_DRAG.has(activeTool) ||
        (activeTool === "move" && !!store().hoverState.hoveredShapeId)
      ) {
        event?.stopImmediatePropagation?.();
      }
      const coord = toCoord(info);
      if (coord && activeTool === "brush" && getScreenFromWorld) {
        const screen = getScreenFromWorld(coord[0], coord[1]);
        if (screen) store().brushPaintStart(screen);
      }
      if (coord) emit("dragStart", coord);
    },

    onDrag: (info: PickInfo) => {
      const coord = toCoord(info);
      if (coord && activeTool === "brush" && getScreenFromWorld) {
        const screen = getScreenFromWorld(coord[0], coord[1]);
        if (screen) store().brushPaint(screen);
      }
      if (coord) emit("drag", coord);
    },

    onDragEnd: (info: PickInfo) => {
      const coord = toCoord(info);
      if (activeTool === "brush") store().brushPaintEnd();
      if (coord) emit("dragEnd", coord);
    },

    onHover: (info: PickInfo) => {
      const coordinate = toCoord(info) ?? null;
      const layer = info.layer;
      const object = info.object;

      // Detect if hovering over a shape (only for move tool, and only
      // while a waypoint is open for edit — shape layers are not pickable otherwise).
      if (activeTool === "move" && store().authoringWaypointEditorOpen) {
        if (layer?.id?.startsWith("shape-") && object?.id) {
          let shapeId = object.id;
          if (shapeId.endsWith("-arrow")) {
            shapeId = shapeId.replace("-arrow", "");
          } else if (shapeId.endsWith("-text")) {
            shapeId = shapeId.replace("-text", "");
          }
          useAppStore.getState().setHoveredShape(shapeId);
        } else {
          useAppStore.getState().setHoveredShape(null);
        }
      } else {
        useAppStore.getState().setHoveredShape(null);
      }

      if (
        activeTool === "move" ||
        activeTool === "text" ||
        activeTool === "polyline" ||
        activeTool === "rectangle" ||
        activeTool === "ellipse" ||
        activeTool === "arrow" ||
        activeTool === "line" ||
        activeTool === "lasso" ||
        activeTool === "magic_wand" ||
        activeTool === "brush" ||
        activeTool === "point"
      ) {
        if (coordinate) {
          emit("hover", coordinate);
        }
      }
    },
  };
};

const debounceResize = (fn: () => void, wait: number) => {
  let timeout: number | null = null;
  return () => {
    if (timeout != null) clearTimeout(timeout);
    timeout = window.setTimeout(() => {
      timeout = null;
      fn();
    }, wait);
  };
};

const getWindowSize = ({ innerWidth, innerHeight } = window) => ({
  width: innerWidth,
  height: innerHeight,
});

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState(getWindowSize);

  useEffect(() => {
    const handle = debounceResize(() => {
      setWindowSize(getWindowSize());
    }, 250);
    window.addEventListener("resize", handle);
    return () => window.removeEventListener("resize", handle);
  }, []);

  return windowSize;
};

import type { MainSettings, OmeLoaderEntry } from "@/lib/imaging/loaderEntries";

export type {
  JpegLoaderEntry,
  LoaderList,
  LoaderListItem,
  MainSettings,
  OmeLoaderEntry,
} from "@/lib/imaging/loaderEntries";

type AnyLayer = Layer | OverlayLayer;

export type ImageViewerProps = {
  omeLoaderEntries: OmeLoaderEntry[];
  imageLayers: Layer[];
  mainSettingsList: MainSettings[];
  loaderList: LoaderList;
  overlayLayers?: OverlayLayer[];
  activeTool: string;
  isDragging?: boolean;
  hoveredShapeId?: string | null;
  onOverlayInteraction?: (
    type: "click" | "dragStart" | "drag" | "dragEnd" | "hover",
    coordinate: [number, number, number],
  ) => void;
  /** Show the frame for the store's `arrangeImageId`. */
  canArrange?: boolean;
  zoomInButton?: HTMLElement | null;
  zoomOutButton?: HTMLElement | null;
  showSquareViewportOverlay?: boolean;
  squareViewportScale?: number;
  squareViewportColor?: string;
  squareViewportBorderWidth?: number;
  /**
   * Keep the drawn frame for later reads (thumbnail capture, SAM2). The
   * published player reads nothing back, and a preserved buffer costs an
   * extra full-canvas copy each frame on mobile GPUs.
   */
  preserveDrawingBuffer?: boolean;
  /** Last row of the info panel (the published player's Edit link). */
  infoFooter?: ReactNode;
  /** Waypoint lens to arm, and its group's layers at a given fade (`useViewerLayers`). */
  lens?: ActiveLens | null;
  buildLensImageLayers?: ((opacity: number) => Layer[]) | null;
  /** Story playback (published player, authoring preview) rather than editing. */
  playback?: boolean;
};

const EMPTY_LAYERS: Layer[] = [];

/** A reader's own lens fade, size and magnification, for one waypoint's lens. */
type LensOverride = {
  key: string;
  opacity?: number;
  radius?: number;
  magnification?: number;
};

/** Viewer-local screen point → world, for a flat orthographic camera. */
function screenToWorld(
  [sx, sy]: [number, number],
  flat: { zoom: number; target: [number, number, number] },
  viewport: { width: number; height: number },
): [number, number] {
  const scale = 2 ** flat.zoom;
  return [
    (sx - viewport.width / 2) / scale + flat.target[0],
    (sy - viewport.height / 2) / scale + flat.target[1],
  ];
}

/** Keep the lens centre inside the view. */
function clampToView(
  [x, y]: [number, number],
  view: { width: number; height: number },
): [number, number] {
  return [
    Math.min(Math.max(x, 0), view.width),
    Math.min(Math.max(y, 0), view.height),
  ];
}

const _isElement = (x = {}): x is HTMLElement => {
  return ["Width", "Height"].every((k) => `client${k}` in x);
};

export const ImageViewer = (props: ImageViewerProps) => {
  const windowSize = useWindowSize();
  const {
    loaderList,
    mainSettingsList,
    imageLayers,
    omeLoaderEntries,
    overlayLayers = [],
    activeTool,
    isDragging = false,
    hoveredShapeId = null,
    onOverlayInteraction,
    canArrange = false,
    showSquareViewportOverlay = false,
    squareViewportScale = 0.9,
    squareViewportColor = "rgba(255, 255, 255, 0.9)",
    squareViewportBorderWidth = 2,
    preserveDrawingBuffer = true,
    lens = null,
    buildLensImageLayers = null,
    playback = false,
  } = props;
  const activeChannelGroupId = useAppStore((s) => s.activeChannelGroupId);
  const channelVisibilities = useAppStore((s) => s.channelVisibilities);
  const channelGroupRowVisibilities = useAppStore(
    (s) => s.channelGroupRowVisibilities,
  );
  const sam2Processing = useAppStore((s) => s.sam2Processing);
  const authoringWaypointEditorOpen = useAppStore(
    (s) => s.authoringWaypointEditorOpen,
  );
  // Live contrast/color preview is folded in `useViewerLayers`, not here.
  const imageSelectionMask = useAppStore((s) => s.imageSelectionMask);
  const imageOrientationPreview = useAppStore((s) => s.imageOrientationPreview);
  const imageOpacityPreview = useAppStore((s) => s.imageOpacityPreview);
  const arrangeImageId = useAppStore((s) => s.arrangeImageId);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const images = useDocumentStore((s) => s.images);
  const featureTables = useDocumentStore((s) => s.featureTables);
  const activeWaypoint = useActiveWaypoint();
  const hiddenLegendClasses = useAppStore((s) => s.hiddenLegendClasses);
  const featureTableLutEpoch = useFeatureTableLutEpoch();
  const selectionMaskActive =
    imageSelectionMask != null &&
    (channelVisibilities[SELECTION_MASK_CHANNEL_KEY] ?? true);
  const maskExtension = useMemo(() => new MaskExtension(), []);
  useShapeLayers(authoringWaypointEditorOpen);
  const [viewportSize, setViewportSize] = useState(windowSize);
  /** False until the viewer element reports its size; the window size is only a guess. */
  const [viewportMeasured, setViewportMeasured] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<DeckGLRef | null>(null);
  const arrangeLayoutRef = useRef<(() => void) | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Callback ref: the viewer returns null until loaders exist, so a mount-only
  // effect never sees the element and the frame stays on the window size.
  const setRoot = useCallback((element: HTMLDivElement | null) => {
    rootRef.current = element;
    resizeObserverRef.current?.disconnect();
    resizeObserverRef.current = null;
    if (!element) return;
    const publish = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      setViewportSize({ width, height });
      setViewportMeasured(true);
      useAppStore.getState().setViewerViewportSize({ width, height });
    };
    publish(element.clientWidth, element.clientHeight);
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        publish(width, height);
      }
    });
    resizeObserver.observe(element);
    resizeObserverRef.current = resizeObserver;
  }, []);

  const setViewerWorldFrame = useAppStore((s) => s.setViewerWorldFrame);
  const setViewerImageFrames = useAppStore((s) => s.setViewerImageFrames);

  const firstLoader = useMemo(
    () => (loaderList.length > 0 ? loaderList[0] : null),
    [loaderList],
  );
  const [pyramidHud, setPyramidHud] = useState<PyramidHudLine[]>([]);
  const [pyramidInfoOpen, setPyramidInfoOpen] = useState(false);
  const pyramidInfoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pyramidInfoOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = pyramidInfoRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setPyramidInfoOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [pyramidInfoOpen]);
  const publishPyramidHud = useCallback(
    (zoom: number) => {
      const next = formatPyramidHudLines(zoom, loaderList, images);
      setPyramidHud((prev) => {
        const prevKey = prev.map((line) => line.text).join("\n");
        const nextKey = next.map((line) => line.text).join("\n");
        return prevKey === nextKey ? prev : next;
      });
    },
    [loaderList, images],
  );

  const frame = useMemo(() => {
    if (!firstLoader) return null;
    const base = worldFrameFromLoader(firstLoader.loader);
    const um = images.find(
      (im) => im.id === firstLoader.sourceImageId,
    )?.umPerPixel;
    if (typeof um !== "number" || !Number.isFinite(um) || um <= 0) return base;
    return {
      ...base,
      umPerPixelX: um,
      umPerPixelY: um,
      worldWidth: base.pixelWidth * um,
      worldHeight: base.pixelHeight * um,
    };
  }, [firstLoader, images]);

  useEffect(() => {
    setViewerWorldFrame(frame);
    return () => setViewerWorldFrame(null);
  }, [frame, setViewerWorldFrame]);

  useEffect(() => {
    setViewerImageFrames(
      loaderList.map((item) => ({
        ...worldFrameFromLoader(item.loader),
        sourceImageId: item.sourceImageId,
      })),
    );
    return () => setViewerImageFrames([]);
  }, [loaderList, setViewerImageFrames]);

  const maskDisplayLayers = useMemo(() => {
    void featureTableLutEpoch;
    if (omeLoaderEntries.length === 0) return [];

    const layers: Layer[] = [];
    const channels = flattenImageChannelsInDocumentOrder(images);
    for (const sc of channels) {
      if (!isMaskChannel(sc)) continue;
      const rendered = isMaskSourceRendered({
        sc,
        channelGroups,
        stackVisibilities: channelVisibilities ?? {},
        groupRowVisibilities: channelGroupRowVisibilities,
      });
      const entry = omeLoaderEntries.find(
        (e) => e.sourceImageId === sc.imageId,
      );
      if (!entry?.loader) continue;
      const visualization = effectiveMaskVisualizationForSource(
        sc,
        channelGroups,
        activeChannelGroupId,
      );
      const imageOpacity = opacityForImage(
        images,
        sc.imageId,
        imageOpacityPreview,
      );
      const paintedVisualization =
        imageOpacity < 1
          ? {
              ...visualization,
              opacity: visualization.opacity * imageOpacity,
            }
          : visualization;
      const orientation = orientationForImage(
        images,
        sc.imageId,
        imageOrientationPreview,
      );
      const featureTable = featureTables.find(
        (c) => c.sourceChannelId === sc.id,
      );
      const classStyle = featureTable
        ? gpuStyleForFeatureTable(
            featureTable,
            withHiddenClasses(
              classViewFor(activeWaypoint, sc.id),
              sc.id,
              hiddenLegendClasses[legendClassKey(activeWaypoint?.id, sc.id)],
            ),
            visualization.colorSeed ?? 0,
            activeWaypoint?.id,
          )
        : undefined;
      // Without a style the shader falls back to per-cell random colors.
      const layer = createMaskTileLayer({
        id: `mask-channel-${sc.id}`,
        loader: entry.loader,
        channelIndex: sc.index,
        visualization: paintedVisualization,
        orientation,
        visible: rendered,
        classStyle,
      });
      if (layer) layers.push(layer);
    }
    return layers;
  }, [
    images,
    omeLoaderEntries,
    channelVisibilities,
    channelGroupRowVisibilities,
    activeChannelGroupId,
    channelGroups,
    imageOpacityPreview,
    imageOrientationPreview,
    featureTables,
    activeWaypoint,
    hiddenLegendClasses,
    featureTableLutEpoch,
  ]);

  // Fit the whole image. Pyramid depth says nothing about size on screen:
  // some files keep halving down to a few pixels.
  const fitViewState = useMemo(() => {
    const { width, height } = viewportSize;
    const zoom =
      frame &&
      frame.worldWidth > 0 &&
      frame.worldHeight > 0 &&
      width > 0 &&
      height > 0
        ? Math.log2(
            0.95 *
              Math.min(width / frame.worldWidth, height / frame.worldHeight),
          )
        : 0;
    return withOrthoZoom({
      zoom,
      target: frame
        ? [frame.worldWidth / 2, frame.worldHeight / 2, 0]
        : [0, 0, 0],
    });
  }, [frame, viewportSize]);

  // Deck owns live pan/zoom via `initialViewState`. React `viewState` is the last
  // idle snapshot (overlays / Zustand). `orthoSeed` matches it except during a
  // waypoint fly, when the seed carries transition props.
  const [viewState, setViewState] =
    useState<OrthographicViewState>(fitViewState);
  const [orthoSeed, setOrthoSeed] =
    useState<OrthographicViewState>(fitViewState);
  const cameraRef = useRef<OrthographicViewState>(fitViewState);
  const viewportSizeRef = useRef(viewportSize);
  viewportSizeRef.current = viewportSize;

  // --- Waypoint lens ---------------------------------------------------------
  // The lens stays at a screen position (the view's centre until dragged)
  // while the image pans under it. Its clip circle is in world coordinates, so
  // every camera change rebuilds the layers and hands them to Deck in the same
  // frame (see handleViewStateChange); a React render would land late.
  const [lensPlace, setLensPlace] = useState<[number, number] | null>(null);
  const [lensHidden, setLensHidden] = useState(false);
  /** The lens's spinner, told after each frame whether tiles under it load. */
  const lensSpinnerRef = useRef<LensSpinnerHandle>(null);
  // Changes made on the lens last until another waypoint's lens shows. Authors
  // save size and magnification on release (see saveLensDrag); opacity only
  // ever shapes this view.
  const lensKey = lens?.waypointId ?? "";
  const [lensOverride, setLensOverride] = useState<LensOverride>({ key: "" });
  const own = lensOverride.key === lensKey ? lensOverride : null;
  const overrideLens = (patch: Omit<LensOverride, "key">) =>
    setLensOverride((prev) => {
      const same = prev.key === lensKey;
      // A drag held past a limit repeats the same value: keep the state, so
      // nothing re-renders (each render also redraws Deck).
      const keys = Object.keys(patch) as (keyof typeof patch)[];
      if (same && keys.every((k) => prev[k] === patch[k])) return prev;
      return { ...(same ? prev : {}), ...patch, key: lensKey };
    });
  const lensOpacity = own?.opacity ?? 1;
  const lensRadius = own?.radius ?? lens?.radius ?? 0;
  const lensMagnification = own?.magnification ?? lens?.magnification ?? 1;
  const saveLensDrag = () => {
    if (!lens?.save || !own) return;
    const patch: { radius?: number; magnification?: number } = {};
    if (own.radius !== undefined) patch.radius = Math.round(own.radius);
    if (own.magnification !== undefined) {
      patch.magnification = Math.round(own.magnification * 100) / 100;
    }
    if (Object.keys(patch).length === 0) return;
    lens.save(patch);
    // The waypoint now holds them.
    setLensOverride({ key: lensKey, opacity: own.opacity });
  };
  const lensImageLayers = useMemo(
    () => buildLensImageLayers?.(lensOpacity) ?? EMPTY_LAYERS,
    [buildLensImageLayers, lensOpacity],
  );
  const lensArmed = lens != null && lensImageLayers.length > 0;
  /** Every layer for a camera while the lens shows, for camera callbacks. */
  const layersForCameraRef = useRef<
    ((camera: OrthographicViewState) => AnyLayer[]) | null
  >(null);
  // Readers toggle the lens; authors see it whenever they edit a lens waypoint.
  useEffect(() => {
    if (!lensArmed || !playback) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "l" && event.key !== "L") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTextField(event.target)) return;
      setLensHidden((hidden) => !hidden);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lensArmed, playback]);
  // Readers can hide the lens; while editing, drawing tools own the canvas.
  const lensShown =
    lensArmed && (playback ? !lensHidden : activeTool === "move");
  // Keep the centre on screen.
  const lensCentreScreen = lensShown
    ? clampToView(
        lensPlace ?? [viewportSize.width / 2, viewportSize.height / 2],
        viewportSize,
      )
    : null;
  const hasInitialized = useRef(false);
  const waypointTransitionGenRef = useRef(0);
  const inTransitionRef = useRef(false);
  /** True while pan/zoom/drag/transition is active, until idle-commit debounce fires. */
  const isCameraBusyRef = useRef(false);
  const idleCommitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commitIdleCamera = useCallback(
    (vs: OrthographicViewState, reseedDeck = false) => {
      const flat = toFlatViewState(vs);
      if (!flat) return;
      const { width, height } = viewportSizeRef.current;
      const next = {
        ...withOrthoZoom(flat),
        ...(width > 0 && height > 0 ? { width, height } : {}),
      } as OrthographicViewState;
      cameraRef.current = next;
      if (idleCommitTimerRef.current) {
        clearTimeout(idleCommitTimerRef.current);
        idleCommitTimerRef.current = null;
      }
      isCameraBusyRef.current = false;
      // Only re-seed Deck on init/resize/waypoint — not every wheel-idle.
      if (reseedDeck) setOrthoSeed(next);
      setViewState(next);
      publishPyramidHud(flat.zoom);
    },
    [publishPyramidHud],
  );

  const scheduleIdleCameraCommit = useCallback(() => {
    if (idleCommitTimerRef.current) clearTimeout(idleCommitTimerRef.current);
    idleCommitTimerRef.current = setTimeout(() => {
      idleCommitTimerRef.current = null;
      commitIdleCamera(cameraRef.current);
    }, CAMERA_IDLE_COMMIT_MS);
  }, [commitIdleCamera]);

  useEffect(
    () => () => {
      if (idleCommitTimerRef.current) clearTimeout(idleCommitTimerRef.current);
    },
    [],
  );

  const setViewportZoom = useAppStore((state) => state.setViewportZoom);
  const setBrushViewport = useAppStore((state) => state.setBrushViewport);
  const setViewerViewState = useAppStore((s) => s.setViewerViewState);
  const setViewerViewportSize = useAppStore((s) => s.setViewerViewportSize);
  const setSquareViewportThumbnailCapture = useAppStore(
    (s) => s.setSquareViewportThumbnailCapture,
  );
  const setViewerImageLayersLoaded = useAppStore(
    (s) => s.setViewerImageLayersLoaded,
  );
  const setSam2ViewState = useAppStore((s) => s.setSam2ViewState);
  const setSam2ViewportSize = useAppStore((s) => s.setSam2ViewportSize);
  const setSam2ImageFetcher = useAppStore((s) => s.setSam2ImageFetcher);

  const deckInitialViewState = useMemo(
    () => deckViewStates(orthoSeed, viewportSize.width, viewportSize.height),
    [orthoSeed, viewportSize.width, viewportSize.height],
  );
  // A waypoint fly seeds Deck directly. Until orthoSeed commits, renders pass
  // that same seed: Deck resets to any other initialViewState, so a render with
  // the old seed would fly back toward the previous waypoint first.
  const flySeedViewsRef = useRef<ReturnType<typeof deckViewStates> | null>(
    null,
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: orthoSeed commit ends the override
  useLayoutEffect(() => {
    flySeedViewsRef.current = null;
  }, [orthoSeed]);

  const targetWaypointCamera = useAppStore(
    (state) => state.targetWaypointCamera,
  );
  const clearTargetWaypointCamera = useAppStore(
    (state) => state.clearTargetWaypointCamera,
  );
  const refImageWidth = frame?.pixelWidth ?? 0;
  const refImageHeight = frame?.pixelHeight ?? 0;

  useEffect(() => {
    if (firstLoader !== null && viewportMeasured && !hasInitialized.current) {
      commitIdleCamera(fitViewState, true);
      hasInitialized.current = true;
    }
  }, [fitViewState, firstLoader, viewportMeasured, commitIdleCamera]);

  useEffect(() => {
    const zoom =
      toFlatViewState(cameraRef.current)?.zoom ??
      toFlatViewState(fitViewState)?.zoom;
    if (zoom != null) publishPyramidHud(zoom);
  }, [fitViewState, publishPyramidHud]);

  // Resize changes the scalebar view; re-seed from the live camera so Deck does
  // not snap ortho back to the last programmatic seed.
  useEffect(() => {
    const { width, height } = viewportSize;
    if (!hasInitialized.current) return;
    if (width <= 0 || height <= 0) return;
    if (inTransitionRef.current) return;
    commitIdleCamera(cameraRef.current, true);
  }, [viewportSize, commitIdleCamera]);

  // Sync viewport size and visible world bounds for brush (canvas-aligned mask)
  useEffect(() => {
    const { width, height } = viewportSize;
    if (width <= 0 || height <= 0) return;
    const flat = toFlatViewState(viewState);
    if (!flat) return;
    const scale = 2 ** flat.zoom;
    const halfW = width / (2 * scale);
    const halfH = height / (2 * scale);
    const [x, y] = flat.target;
    // BitmapLayer bounds are [left, bottom, right, top] in world coords.
    // Our world space for images uses y increasing downward, so "bottom" is +halfH and "top" is -halfH.
    setBrushViewport(width, height, [
      x - halfW,
      y + halfH,
      x + halfW,
      y - halfH,
    ]);
  }, [viewState, viewportSize, setBrushViewport]);

  useEffect(() => {
    setSam2ViewState(viewState);
    const flat = toFlatViewState(viewState);
    if (!flat) return;
    setViewportZoom(flat.zoom);
    setViewerViewState(flat);
  }, [viewState, setSam2ViewState, setViewportZoom, setViewerViewState]);

  useEffect(() => {
    setSam2ViewportSize(viewportSize);
    setViewerViewportSize(viewportSize);
  }, [viewportSize, setSam2ViewportSize, setViewerViewportSize]);

  // Magic wand reads the visible region through this fetcher. Pixel size, not
  // world microns: the click path converts the view rect before calling it.
  useEffect(() => {
    const loader = firstLoader?.loader;
    const settings = mainSettingsList[0];
    const width = frame?.pixelWidth ?? 0;
    const height = frame?.pixelHeight ?? 0;
    if (!loader || !settings || width <= 0 || height <= 0) {
      setSam2ImageFetcher(null);
      return;
    }
    setSam2ImageFetcher(
      createSam2ImageFetcher(
        loader,
        {
          selections: settings.selections.map((s) => ({ z: 0, t: 0, c: s.c })),
          colors: settings.colors.map(
            (c) => [c[0], c[1], c[2]] as [number, number, number],
          ),
          contrastLimits: settings.contrastLimits.map(
            (lim) => [lim[0], lim[1]] as [number, number],
          ),
          channelsVisible: [
            ...(settings.channelsVisible ??
              settings.selections.map(() => true)),
          ],
        },
        width,
        height,
      ),
    );
    return () => setSam2ImageFetcher(null);
  }, [firstLoader, mainSettingsList, frame, setSam2ImageFetcher]);

  useEffect(() => {
    registerViewerLiveSnapshotReader(() => {
      const fromDeck = getViewerViewportSnapshotFromDeck(deckRef.current?.deck);
      if (fromDeck) {
        const z = orthographicZoomToNumber(fromDeck.viewState.zoom);
        if (
          z !== null &&
          Array.isArray(fromDeck.viewState.target) &&
          fromDeck.viewState.target.length >= 3 &&
          fromDeck.viewportSize.width > 0 &&
          fromDeck.viewportSize.height > 0
        ) {
          return fromDeck;
        }
      }
      const vp = viewportSizeRef.current;
      const flat = toFlatViewState(cameraRef.current);
      if (!flat || vp.width <= 0 || vp.height <= 0) return null;
      return { viewState: flat as OrthographicViewState, viewportSize: vp };
    });
    return () => registerViewerLiveSnapshotReader(null);
  }, []);

  // Apply waypoint camera when requested — resolve with this viewer's live size
  // so author vs preview layout changes cannot mix stale width/height with Deck.
  useEffect(() => {
    if (targetWaypointCamera === null) return;
    if (viewportSize.width <= 0 || viewportSize.height <= 0) return;
    if (refImageWidth <= 0 || refImageHeight <= 0) return;

    const vsPixels = getWaypointViewState(
      targetWaypointCamera,
      refImageWidth,
      refImageHeight,
      viewportSize.width,
      viewportSize.height,
    );
    if (!vsPixels || !frame) {
      clearTargetWaypointCamera();
      return;
    }
    const vs = viewStateToWorld(vsPixels, frame);

    const gen = ++waypointTransitionGenRef.current;
    const viewportW = viewportSize.width;
    const viewportH = viewportSize.height;
    const settled = {
      ...withOrthoZoom(vs),
      width: viewportW,
      height: viewportH,
    } as OrthographicViewState;

    const next = {
      ...settled,
      transitionDuration: WAYPOINT_FLY_MS,
      transitionInterpolator: WAYPOINT_TRANSITION_INTERPOLATOR,
      transitionEasing: easeInOutCubic,
      onTransitionEnd: () => {
        if (gen !== waypointTransitionGenRef.current) return;
        inTransitionRef.current = false;
        commitIdleCamera(settled, true);
      },
    } as OrthographicViewState;

    // Deck transitions from the previous seed, not the live camera. Jump the
    // seed to the live view first, then apply the destination.
    const deck = deckRef.current?.deck;
    const liveFlat =
      toFlatViewState(getViewerViewportSnapshotFromDeck(deck)?.viewState) ??
      toFlatViewState(cameraRef.current);
    const from = {
      ...(liveFlat ? withOrthoZoom(liveFlat) : withOrthoZoom(vs)),
      width: viewportW,
      height: viewportH,
    } as OrthographicViewState;
    if (liveFlat) cameraRef.current = withOrthoZoom(liveFlat);

    inTransitionRef.current = true;
    isCameraBusyRef.current = true;
    if (deck?.isInitialized) {
      const setViews = (views: ReturnType<typeof deckViewStates>) =>
        deck.setProps({
          initialViewState: views,
        } as unknown as Parameters<typeof deck.setProps>[0]);
      setViews(deckViewStates(from, viewportW, viewportH));
      flySeedViewsRef.current = deckViewStates(next, viewportW, viewportH);
      setViews(flySeedViewsRef.current);
    }
    setOrthoSeed(next);
    clearTargetWaypointCamera();
  }, [
    targetWaypointCamera,
    viewportSize.width,
    viewportSize.height,
    refImageWidth,
    refImageHeight,
    frame,
    clearTargetWaypointCamera,
    commitIdleCamera,
  ]);

  // Memoize scale bar layer
  const scaleBarLayer = useMemo(() => {
    if (!frame || viewportSize.width <= 0 || viewportSize.height <= 0) {
      return null;
    }

    return new ScaleBarLayer({
      id: "scale-bar",
      imageViewState: {
        ...viewState,
        width: viewportSize.width,
        height: viewportSize.height,
      },
      unit: WORLD_MICRON,
      size: 1,
      snap: true,
      height: viewportSize.height,
      width: viewportSize.width,
    } as ConstructorParameters<typeof ScaleBarLayer>[0]);
  }, [viewState, frame, viewportSize.width, viewportSize.height]);

  // Invisible layer under the image so gutter picks have geometry (see dragHandlers toCoord).
  const worldPickSurfaceLayer = useMemo(() => {
    const w = frame?.worldWidth ?? 0;
    const h = frame?.worldHeight ?? 0;
    const cx = w > 0 ? w / 2 : 0;
    const cy = h > 0 ? h / 2 : 0;
    const R = Math.min(Math.max(Math.max(w, h, 4096) * 8, 512_000), 50_000_000);
    const polygon: [number, number][] = [
      [cx - R, cy - R],
      [cx + R, cy - R],
      [cx + R, cy + R],
      [cx - R, cy + R],
    ];
    return new PolygonLayer({
      id: "world-pick-surface",
      data: [{ polygon }],
      getPolygon: (d: { polygon: [number, number][] }) => d.polygon,
      pickable: true,
      filled: true,
      stroked: false,
      getFillColor: [0, 0, 0, 0],
      getLineWidth: 0,
    });
  }, [frame]);

  const selectionMaskDeckLayers = useMemo(() => {
    if (!imageSelectionMask) return [] as Layer[];
    const [minX, minY, maxX, maxY] = imageSelectionMask.bounds;
    const bounds: [number, number, number, number] = [minX, minY, maxX, maxY];
    const visualization =
      imageSelectionMask.maskVisualization ?? DEFAULT_MASK_VISUALIZATION;
    const layers: Layer[] = [
      new BitmapLayer({
        id: IMAGE_SELECTION_MASK_LAYER_ID,
        operation: "mask",
        bounds,
        image: selectionMaskBinaryImageData(imageSelectionMask),
        pickable: false,
      }),
    ];
    if (selectionMaskActive) {
      layers.push(
        new BitmapLayer({
          id: "image-selection-display",
          bounds,
          image: selectionMaskDisplayImageData({
            ...imageSelectionMask,
            maskVisualization: visualization,
          }),
          opacity: visualization.opacity,
          pickable: false,
        }),
      );
    }
    return layers;
  }, [imageSelectionMask, selectionMaskActive]);

  const clippedImageLayers = useMemo(() => {
    if (!selectionMaskActive || !imageSelectionMask) return imageLayers;
    return imageLayers.map((layer) =>
      layer.clone({
        extensions: [maskExtension],
        maskId: IMAGE_SELECTION_MASK_LAYER_ID,
      } as Parameters<typeof layer.clone>[0]),
    );
  }, [imageLayers, selectionMaskActive, imageSelectionMask, maskExtension]);

  const lensCx = lensCentreScreen?.[0];
  const lensCy = lensCentreScreen?.[1];
  // Unmagnified, the lens image layers do not depend on the camera.
  const clippedLensImageLayers = useMemo(
    () =>
      lensArmed
        ? clipLensImageLayers(lensImageLayers, maskExtension, lensShown)
        : EMPTY_LAYERS,
    [lensArmed, lensImageLayers, maskExtension, lensShown],
  );
  const layersBeforeLens = useMemo(
    () => [
      worldPickSurfaceLayer,
      ...selectionMaskDeckLayers,
      ...clippedImageLayers,
      ...maskDisplayLayers,
    ],
    [
      worldPickSurfaceLayer,
      selectionMaskDeckLayers,
      clippedImageLayers,
      maskDisplayLayers,
    ],
  );
  // Over the base masks, under annotations: the lens shows its group only.
  const layersAfterLens = useMemo(
    () => (scaleBarLayer ? [...overlayLayers, scaleBarLayer] : overlayLayers),
    [overlayLayers, scaleBarLayer],
  );
  /** Every layer for a camera: the lens clip circle (and magnification) follow it. */
  const layersForCamera = useCallback(
    (camera: OrthographicViewState): AnyLayer[] => {
      const flat = toFlatViewState(camera);
      if (lensCx === undefined || lensCy === undefined || !flat) {
        return [
          ...layersBeforeLens,
          ...clippedLensImageLayers,
          ...layersAfterLens,
        ];
      }
      const center = screenToWorld(
        [lensCx, lensCy],
        flat,
        viewportSizeRef.current,
      );
      const images =
        lensMagnification > 1
          ? clipLensImageLayers(lensImageLayers, maskExtension, true, {
              centre: center,
              factor: lensMagnification,
            })
          : clippedLensImageLayers;
      return [
        ...layersBeforeLens,
        ...createLensOverlayLayers({
          center,
          radiusWorld: lensRadius / 2 ** flat.zoom,
          backing: lensOpacity >= 1,
        }),
        ...images,
        ...layersAfterLens,
      ];
    },
    [
      lensCx,
      lensCy,
      layersBeforeLens,
      layersAfterLens,
      clippedLensImageLayers,
      lensImageLayers,
      maskExtension,
      lensMagnification,
      lensRadius,
      lensOpacity,
    ],
  );
  layersForCameraRef.current = lensShown ? layersForCamera : null;
  // Deck owns the live camera; a render mid-pan must use it, not the last commit.
  const camera = cameraRef.current;
  const allLayers = useMemo(
    () => layersForCamera(camera),
    [layersForCamera, camera],
  );

  const squareViewportStyle = useMemo(() => {
    const side = Math.max(
      0,
      Math.floor(
        Math.min(viewportSize.width, viewportSize.height) *
          Math.max(0, Math.min(1, squareViewportScale)),
      ),
    );
    return {
      width: `${side}px`,
      height: `${side}px`,
      border: `${Math.max(1, Math.round(squareViewportBorderWidth))}px solid ${squareViewportColor}`,
    };
  }, [
    viewportSize.width,
    viewportSize.height,
    squareViewportScale,
    squareViewportColor,
    squareViewportBorderWidth,
  ]);

  const captureSquareViewportThumbnail = useCallback((): string | null => {
    const canvas = deckRef.current?.deck?.getCanvas() ?? undefined;
    if (!canvas) return null;
    if (canvas.clientWidth <= 0 || canvas.clientHeight <= 0) return null;

    const sideCss = Math.max(
      0,
      Math.floor(
        Math.min(viewportSize.width, viewportSize.height) *
          Math.max(0, Math.min(1, squareViewportScale)),
      ),
    );
    const borderCss = Math.max(1, Math.round(squareViewportBorderWidth));
    const innerSideCss = Math.max(1, sideCss - borderCss * 2);
    if (innerSideCss <= 0) return null;

    const offsetXCss = (canvas.clientWidth - innerSideCss) / 2;
    const offsetYCss = (canvas.clientHeight - innerSideCss) / 2;
    const scaleX = canvas.width / canvas.clientWidth;
    const scaleY = canvas.height / canvas.clientHeight;

    const sx = Math.max(0, Math.round(offsetXCss * scaleX));
    const sy = Math.max(0, Math.round(offsetYCss * scaleY));
    const sw = Math.max(1, Math.round(innerSideCss * scaleX));
    const sh = Math.max(1, Math.round(innerSideCss * scaleY));

    const sourceCanvas = document.createElement("canvas");
    sourceCanvas.width = sw;
    sourceCanvas.height = sh;
    const sourceCtx = sourceCanvas.getContext("2d");
    if (!sourceCtx) return null;
    // The lens is the reader's tool, not part of the waypoint's picture.
    const deckWithLens = layersForCameraRef.current
      ? deckRef.current?.deck
      : null;
    if (deckWithLens) drawDeckWithoutLens(deckWithLens);
    sourceCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    if (deckWithLens) deckWithLens.redraw("lens-restore");

    const outputSide = WAYPOINT_THUMBNAIL_PIXEL_SIZE;
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = outputSide;
    outputCanvas.height = outputSide;
    const outputCtx = outputCanvas.getContext("2d");
    if (!outputCtx) return null;
    outputCtx.imageSmoothingEnabled = true;
    outputCtx.imageSmoothingQuality = "high";
    outputCtx.drawImage(
      sourceCanvas,
      0,
      0,
      sw,
      sh,
      0,
      0,
      outputSide,
      outputSide,
    );
    return outputCanvas.toDataURL(
      "image/jpeg",
      WAYPOINT_THUMBNAIL_JPEG_QUALITY,
    );
  }, [
    viewportSize.width,
    viewportSize.height,
    squareViewportScale,
    squareViewportBorderWidth,
  ]);

  useEffect(() => {
    setSquareViewportThumbnailCapture(captureSquareViewportThumbnail);
    return () => setSquareViewportThumbnailCapture(null);
  }, [captureSquareViewportThumbnail, setSquareViewportThumbnailCapture]);

  const getScreenFromWorld = useCallback(
    (worldX: number, worldY: number): [number, number] => {
      const flat = toFlatViewState(cameraRef.current);
      const vp = viewportSizeRef.current;
      const zoom = flat?.zoom ?? 0;
      const target = flat?.target ?? [0, 0, 0];
      const scale = 2 ** zoom;
      return [
        (worldX - target[0]) * scale + vp.width / 2,
        // World y increases downward for images; screen y also increases downward.
        (worldY - target[1]) * scale + vp.height / 2,
      ];
    },
    [],
  );

  const getDeckCanvas = useCallback(
    () => deckRef.current?.deck?.getCanvas() ?? null,
    [],
  );

  const clientToWorld = useCallback(
    (clientX: number, clientY: number): [number, number] | null => {
      const root = rootRef.current;
      const flat = toFlatViewState(cameraRef.current);
      if (!root || !flat?.target || !Number.isFinite(2 ** flat.zoom)) {
        return null;
      }
      const rect = root.getBoundingClientRect();
      return screenToWorld(
        [clientX - rect.left, clientY - rect.top],
        flat,
        viewportSizeRef.current,
      );
    },
    [],
  );

  const dragHandlers = useMemo(
    () =>
      createDragHandlers(activeTool, onOverlayInteraction, getScreenFromWorld),
    [activeTool, onOverlayInteraction, getScreenFromWorld],
  );

  // A click on empty canvas ends arranging; clicks on the image hit the frame.
  const handleClick = useCallback(
    (info: PickInfo) => {
      const app = useAppStore.getState();
      if (app.arrangeImageId) app.setArrangeImageId(null);
      dragHandlers.onClick?.(info);
    },
    [dragHandlers],
  );

  // Memoize cursor function
  const getCursor = useCallback(
    ({ isDragging, isHovering: _isHovering }) => {
      if (sam2Processing) return "wait";
      if (isDragging && activeTool === "move") {
        return "grabbing";
      } else if (activeTool === "move" && hoveredShapeId) {
        return "grab";
      } else if (activeTool === "rectangle") {
        return isDragging ? "grabbing" : "crosshair";
      } else if (activeTool === "ellipse") {
        return isDragging ? "grabbing" : "crosshair";
      } else if (activeTool === "lasso" || activeTool === "magic_wand") {
        return isDragging ? "grabbing" : "crosshair";
      } else if (activeTool === "arrow" || activeTool === "line") {
        return isDragging ? "grabbing" : "crosshair";
      } else if (activeTool === "polyline") {
        return "crosshair";
      } else if (activeTool === "point") {
        return "crosshair";
      } else if (activeTool === "text") {
        return "text";
      } else if (activeTool === "brush") {
        return "none";
      } else if (activeTool === "move") {
        return "default";
      }
      return "default";
    },
    [activeTool, hoveredShapeId, sam2Processing],
  );

  // Drawing tools own the drag. The move tool pans unless it is dragging a shape.
  const controllerConfig = useMemo(
    () => ({
      dragPan:
        !TOOLS_THAT_DRAW_ON_DRAG.has(activeTool) &&
        !(activeTool === "move" && !!hoveredShapeId) &&
        !isDragging,
      dragRotate: false,
      scrollZoom: true,
      doubleClickZoom: true,
      touchZoom: true,
      touchRotate: false,
      keyboard: false,
      /** Pan/pinch coast duration (ms); also scales coast distance. Deck default is 300. */
      inertia: 650,
    }),
    [activeTool, isDragging, hoveredShapeId],
  );

  // Memoize view configuration — main image view + a fixed overlay for the scale bar
  const views = useMemo(
    () => [
      new OrthographicView({ id: ORTHO_VIEW_ID, controller: controllerConfig }),
      new OrthographicView({ id: SCALEBAR_VIEW_ID, controller: false }),
    ],
    [controllerConfig],
  );

  const handleViewStateChange = useCallback(
    ({
      viewState: nextViewState,
      viewId,
      interactionState,
    }: {
      viewState?: OrthographicViewState & {
        ortho?: OrthographicViewState;
        [key: string]: unknown;
      };
      viewId?: string;
      interactionState?: {
        inTransition?: boolean;
        isDragging?: boolean;
        isPanning?: boolean;
        isZooming?: boolean;
      };
    }) => {
      if (viewId === SCALEBAR_VIEW_ID) return;
      // Only skip while dragging an annotation (move tool).
      if (isDragging) return;

      // User pan/zoom cancels a pending waypoint onTransitionEnd snap-back.
      if (
        !interactionState?.inTransition &&
        (interactionState?.isZooming ||
          interactionState?.isPanning ||
          interactionState?.isDragging)
      ) {
        waypointTransitionGenRef.current += 1;
      }

      const ortho =
        (nextViewState?.[ORTHO_VIEW_ID] as OrthographicViewState | undefined) ??
        nextViewState?.ortho ??
        nextViewState;
      const flat = toFlatViewState(ortho) ?? toFlatViewState(nextViewState);
      if (flat) {
        cameraRef.current = withOrthoZoom(flat);
      } else if (nextViewState) {
        cameraRef.current = nextViewState as OrthographicViewState;
      }
      // Same frame as the new camera; a React render would land a frame late.
      const withLens = layersForCameraRef.current;
      const deck = deckRef.current?.deck;
      if (withLens && deck) setDeckLayersNow(deck, withLens(cameraRef.current));
      // DeckGL can call this while rendering (a resize re-applies a waypoint
      // transition in deck.setProps); React state updates must wait.
      queueMicrotask(() => {
        if (flat) publishPyramidHud(flat.zoom);
        arrangeLayoutRef.current?.();
      });
    },
    [isDragging, publishPyramidHud],
  );

  const handleInteractionStateChange = useCallback(
    (state: {
      inTransition?: boolean;
      isDragging?: boolean;
      isPanning?: boolean;
      isZooming?: boolean;
    }) => {
      const busy = !!(
        state.inTransition ||
        state.isPanning ||
        state.isZooming ||
        state.isDragging
      );
      inTransitionRef.current = !!state.inTransition;
      if (busy) {
        isCameraBusyRef.current = true;
        if (idleCommitTimerRef.current) {
          clearTimeout(idleCommitTimerRef.current);
          idleCommitTimerRef.current = null;
        }
        return;
      }
      scheduleIdleCameraCommit();
    },
    [scheduleIdleCameraCommit],
  );

  // LoadingWidget ref for onRedraw callback
  const loadingWidgetRef = useRef<{
    onRedraw: (params: { layers: AnyLayer[] }) => void;
  }>(null);
  const imageLayersLoadedRef = useRef<boolean | null>(null);

  const handleAfterRender = useCallback(() => {
    if (loadingWidgetRef.current) {
      // Display-only overlays (mask opacity/color, annotations) should not
      // activate the image-data loading spinner.
      loadingWidgetRef.current.onRedraw({ layers: imageLayers });
    }
    const lensSpinner = lensSpinnerRef.current;
    const deck = deckRef.current?.deck;
    if (lensSpinner && deck) lensSpinner.setLoading(lensTilesLoading(deck));
    // Skip Zustand while the camera is busy — isLoaded flickers as LODs churn.
    if (isCameraBusyRef.current) return;
    const loaded =
      imageLayers.length > 0 &&
      imageLayers.every((layer) => (layer as { isLoaded?: boolean }).isLoaded);
    if (imageLayersLoadedRef.current !== loaded) {
      imageLayersLoadedRef.current = loaded;
      setViewerImageLayersLoaded(loaded);
    }
  }, [imageLayers, setViewerImageLayersLoaded]);

  useEffect(() => {
    return () => {
      useAppStore.getState().setViewerImageLayersLoaded(false);
    };
  }, []);

  // Route scale bar to the fixed overlay view; everything else to the main view
  const layerFilter = useCallback(
    ({ layer, viewport }: { layer: Layer; viewport: { id: string } }) => {
      if (layer.id.startsWith("scale-bar")) {
        return viewport.id === SCALEBAR_VIEW_ID;
      }
      return viewport.id === ORTHO_VIEW_ID;
    },
    [],
  );

  if (mainSettingsList.length === 0) {
    return null;
  }

  return (
    <div className={styles.main} ref={setRoot}>
      <Deck
        ref={deckRef}
        getCursor={getCursor}
        layers={allLayers}
        controller={controllerConfig}
        deviceProps={{
          webgl: {
            preserveDrawingBuffer,
          },
        }}
        initialViewState={flySeedViewsRef.current ?? deckInitialViewState}
        onViewStateChange={handleViewStateChange}
        onInteractionStateChange={handleInteractionStateChange}
        onClick={handleClick}
        onDragStart={dragHandlers.onDragStart}
        onDrag={dragHandlers.onDrag}
        onDragEnd={dragHandlers.onDragEnd}
        onHover={dragHandlers.onHover}
        onAfterRender={handleAfterRender}
        layerFilter={layerFilter}
        views={views}
      />
      {canArrange && arrangeImageId ? (
        <ImageArrangeBox
          imageId={arrangeImageId}
          images={images}
          loaders={loaderList}
          preview={imageOrientationPreview}
          project={getScreenFromWorld}
          unproject={clientToWorld}
          layoutRef={arrangeLayoutRef}
          getCanvas={getDeckCanvas}
        />
      ) : null}
      <LoadingWidget ref={loadingWidgetRef} placement="center" />
      {lensCentreScreen ? (
        <LensRing
          centre={lensCentreScreen}
          radius={lensRadius}
          opacity={lensOpacity}
          onMove={(next) =>
            setLensPlace((prev) => {
              const at = clampToView(next, viewportSize);
              return prev?.[0] === at[0] && prev[1] === at[1] ? prev : at;
            })
          }
          onOpacity={(opacity) => overrideLens({ opacity })}
          onResize={(radius) => overrideLens({ radius })}
          magnification={lensMagnification}
          onMagnify={(magnification) => overrideLens({ magnification })}
          onRelease={saveLensDrag}
          spinner={lensSpinnerRef}
          // The lens covers the canvas; hand its wheel to Deck so it still zooms.
          onWheel={(event) =>
            getDeckCanvas()?.dispatchEvent(
              new WheelEvent("wheel", event.nativeEvent),
            )
          }
        />
      ) : null}
      {playback && lensArmed && lens ? (
        <button
          type="button"
          className={styles.lensChip}
          aria-pressed={!lensHidden}
          title={`${lensHidden ? "Show" : "Hide"} the lens (L)`}
          onClick={() => setLensHidden((hidden) => !hidden)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="5.5" fill="none" strokeWidth="1.5" />
            {lensHidden ? (
              <path d="M3 13 13 3" strokeWidth="1.5" strokeLinecap="round" />
            ) : null}
          </svg>
          <span className={styles.lensChipLabel}>
            {lensHidden ? "Lens off" : `Lens: ${lens.groupName}`}
          </span>
        </button>
      ) : null}
      <div className={styles.viewerInfo} ref={pyramidInfoRef}>
        {pyramidInfoOpen ? (
          <div
            className={styles.viewerInfoPanel}
            role="dialog"
            aria-label="Image list and resolution"
          >
            <div className={styles.viewerInfoPanelHead}>
              <span>Images</span>
              <button
                type="button"
                className={styles.viewerInfoClose}
                aria-label="Close image list"
                onClick={() => setPyramidInfoOpen(false)}
              >
                ×
              </button>
            </div>
            {pyramidHud.length > 0 ? (
              <output className={styles.viewerInfoList}>
                {pyramidHud.map((line) => (
                  <div key={line.key} title={line.text}>
                    {line.text}
                  </div>
                ))}
              </output>
            ) : null}
            <div
              className={styles.viewerInfoStamp}
              title={[BUILD_STAMP?.title, navigator.userAgent]
                .filter(Boolean)
                .join("\n")}
            >
              {BUILD_STAMP ? <div>{BUILD_STAMP.text}</div> : null}
            </div>
            {props.infoFooter ? (
              <div className={styles.viewerInfoFooter}>{props.infoFooter}</div>
            ) : null}
          </div>
        ) : null}
        <button
          type="button"
          className={styles.viewerInfoButton}
          aria-label="Image list and resolution"
          aria-expanded={pyramidInfoOpen}
          onClick={() => setPyramidInfoOpen((open) => !open)}
        >
          {/* A dark disc just past the ring, drawn here so the global button
              radius cannot square it: reads on light and dark images. */}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="8" fill="#000" fillOpacity="0.55" />
            <g fill="none" stroke="#fff" strokeLinecap="round">
              <circle cx="8" cy="8" r="6.25" strokeWidth="1.25" />
              <path d="M8 7.2v4.2M8 4.6v.6" strokeWidth="1.4" />
            </g>
          </svg>
        </button>
      </div>
      {showSquareViewportOverlay && (
        <div
          className={styles.squareViewportOverlay}
          style={squareViewportStyle}
        />
      )}
    </div>
  );
};

ImageViewer.displayName = "ImageViewer";
