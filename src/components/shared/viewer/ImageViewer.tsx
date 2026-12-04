import {
  type Layer,
  OrthographicView,
  type OrthographicViewState,
} from "@deck.gl/core";
import { PolygonLayer } from "@deck.gl/layers";
import Deck, { type DeckGLRef } from "@deck.gl/react";
import { ScaleBarLayer } from "@hms-dbmi/viv";
import {
  forwardRef,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { cx } from "@/components/shared/cx";
import CloseIcon from "@/components/shared/icons/close.svg?react";
import InfoIcon from "@/components/shared/icons/info.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { ImageArrangeBox } from "@/components/shared/viewer/ImageArrangeBox";
import {
  classViewFor,
  gpuStyleForFeatureTable,
  withHiddenClasses,
} from "@/lib/featureTable";
import { useFeatureTableLutEpoch } from "@/lib/featureTable/hooks";
import { isMaskSourceRendered } from "@/lib/imaging/channelCompositor";
import { isMaskChannel } from "@/lib/imaging/channelKind";
import { opacityForImage } from "@/lib/imaging/imageOpacity";
import { orientationForImage } from "@/lib/imaging/imageOrientation";
import type {
  LoaderList,
  MainSettings,
  OmeLoaderEntry,
} from "@/lib/imaging/loaderEntries";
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
import {
  getViewerViewportSnapshotFromDeck,
  orthographicZoomToNumber,
  registerViewerLiveSnapshotReader,
  toFlatViewState,
  WAYPOINT_TRANSITION_INTERPOLATOR,
  withOrthoZoom,
} from "@/lib/viewer/viewerViewport";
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

/** The square overlay, the waypoint thumbnail's frame: 90% of the short side. */
const squareSide = (width: number, height: number) =>
  Math.floor(Math.min(width, height) * 0.9);
const SQUARE_BORDER = 2;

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
  onInteraction: InteractionCallback,
  getScreenFromWorld: WorldToScreen,
) => {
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
      if (coord && activeTool === "brush") {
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
      if (coord && activeTool === "brush") {
        const screen = getScreenFromWorld(coord[0], coord[1]);
        if (screen) store().brushPaintStart(screen);
      }
      if (coord) emit("dragStart", coord);
    },

    onDrag: (info: PickInfo) => {
      const coord = toCoord(info);
      if (coord && activeTool === "brush") {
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
      // The move tool's shape under the pointer, while a waypoint is open for
      // edit (shape layers are not pickable otherwise). An arrow's head and a
      // text's label pick as their shape.
      const id = info.object?.id;
      const onShape =
        activeTool === "move" &&
        store().authoringWaypointEditorOpen &&
        info.layer?.id?.startsWith("shape-");
      store().setHoveredShape(
        onShape && id ? id.replace(/-(arrow|text)$/, "") : null,
      );
      emit("hover", toCoord(info));
    },
  };
};

/**
 * The spinner while image tiles load, fed each frame through `ref` so its
 * flips re-render only it.
 */
const TileSpinner = forwardRef<(layers: Layer[]) => void>(
  function TileSpinner(_props, ref) {
    const [loading, setLoading] = useState(false);
    useImperativeHandle(
      ref,
      () => (layers: Layer[]) =>
        setLoading(layers.some((layer) => !layer.isLoaded)),
      [],
    );
    return loading ? (
      <output className={styles.tileSpinner} aria-label="Loading…">
        <div className={minervaTheme.spinnerMd} aria-hidden />
      </output>
    ) : null;
  },
);

type AnyLayer = Layer | OverlayLayer;

export type ImageViewerProps = {
  omeLoaderEntries: OmeLoaderEntry[];
  imageLayers: Layer[];
  mainSettingsList: MainSettings[];
  loaderList: LoaderList;
  /** Show the frame for the store's `arrangeImageId`. */
  canArrange?: boolean;
  /**
   * Keep the drawn frame for later reads (thumbnail capture, SAM2). The
   * published player reads nothing back, and a preserved buffer costs an
   * extra full-canvas copy each frame on mobile GPUs.
   */
  preserveDrawingBuffer?: boolean;
  /** Last row of the info panel (the published player's Edit link). */
  infoFooter?: ReactNode;
};

export const ImageViewer = (props: ImageViewerProps) => {
  const {
    loaderList,
    mainSettingsList,
    imageLayers,
    omeLoaderEntries,
    canArrange = false,
    preserveDrawingBuffer = true,
  } = props;
  const overlayLayers = useAppStore((s) => s.overlayLayers);
  const activeTool = useAppStore((s) => s.activeTool);
  const isDragging = useAppStore((s) => s.dragState.isDragging);
  const hoveredShapeId = useAppStore((s) => s.hoverState.hoveredShapeId);
  const onOverlayInteraction = useAppStore((s) => s.handleOverlayInteraction);
  const showSquareViewportOverlay = useAppStore(
    (s) => s.showSquareViewportOverlay,
  );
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
  const imageOrientationPreview = useAppStore((s) => s.imageOrientationPreview);
  const imageOpacityPreview = useAppStore((s) => s.imageOpacityPreview);
  const arrangeImageId = useAppStore((s) => s.arrangeImageId);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const images = useDocumentStore((s) => s.images);
  const featureTables = useDocumentStore((s) => s.featureTables);
  const activeWaypoint = useActiveWaypoint();
  const hiddenLegendClasses = useAppStore((s) => s.hiddenLegendClasses);
  const featureTableLutEpoch = useFeatureTableLutEpoch();
  useShapeLayers(authoringWaypointEditorOpen);
  const [viewportSize, setViewportSize] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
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
  const infoButtonRef = useRef<HTMLButtonElement>(null);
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
    const flat = toFlatViewState(viewState);
    if (!flat) return;
    setViewportZoom(flat.zoom);
    setViewerViewState(flat);
  }, [viewState, setViewportZoom, setViewerViewState]);

  // Only a measured size: the window's is a guess (the store stays null).
  useEffect(() => {
    if (viewportMeasured) setViewerViewportSize(viewportSize);
  }, [viewportSize, viewportMeasured, setViewerViewportSize]);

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

  const allLayers = useMemo(() => {
    const layers: AnyLayer[] = [
      worldPickSurfaceLayer,
      ...imageLayers,
      ...maskDisplayLayers,
      ...overlayLayers,
    ];
    if (scaleBarLayer) layers.push(scaleBarLayer);
    return layers;
  }, [
    worldPickSurfaceLayer,
    imageLayers,
    maskDisplayLayers,
    overlayLayers,
    scaleBarLayer,
  ]);

  const captureSquareViewportThumbnail = useCallback((): string | null => {
    const canvas = deckRef.current?.deck?.getCanvas() ?? undefined;
    if (!canvas) return null;
    if (canvas.clientWidth <= 0 || canvas.clientHeight <= 0) return null;

    // Inside the frame's border.
    const innerSideCss = Math.max(
      1,
      squareSide(viewportSize.width, viewportSize.height) - SQUARE_BORDER * 2,
    );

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
    sourceCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);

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
  }, [viewportSize.width, viewportSize.height]);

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
      if (!root || !flat?.target) return null;
      const scale = 2 ** (flat.zoom ?? 0);
      if (!Number.isFinite(scale) || scale === 0) return null;
      const rect = root.getBoundingClientRect();
      const vp = viewportSizeRef.current;
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return [
        (sx - vp.width / 2) / scale + flat.target[0],
        (sy - vp.height / 2) / scale + flat.target[1],
      ];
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
      dragHandlers.onClick(info);
    },
    [dragHandlers],
  );

  const getCursor = useCallback(
    ({ isDragging }: { isDragging: boolean }) => {
      if (sam2Processing) return "wait";
      switch (activeTool) {
        case "move":
          if (isDragging) return "grabbing";
          return hoveredShapeId ? "grab" : "default";
        case "text":
          return "text";
        // The brush draws its own cursor.
        case "brush":
          return "none";
        case "polyline":
        case "point":
          return "crosshair";
        default:
          return isDragging ? "grabbing" : "crosshair";
      }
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

  const tileSpinnerRef = useRef<(layers: Layer[]) => void>(null);
  const imageLayersLoadedRef = useRef<boolean | null>(null);

  const handleAfterRender = useCallback(() => {
    // Display-only overlays (mask opacity/color, annotations) should not
    // activate the image-data loading spinner.
    tileSpinnerRef.current?.(imageLayers);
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
  const side = squareSide(viewportSize.width, viewportSize.height);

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
      <TileSpinner ref={tileSpinnerRef} />
      <button
        ref={infoButtonRef}
        type="button"
        className={cx(minervaTheme.focusRing, styles.viewerInfoButton)}
        aria-label="Image list and resolution"
        aria-expanded={pyramidInfoOpen}
        onClick={() => setPyramidInfoOpen((open) => !open)}
      >
        <InfoIcon aria-hidden />
      </button>
      {pyramidInfoOpen ? (
        <AnchoredPopover
          role="dialog"
          aria-label="Image list and resolution"
          anchor={infoButtonRef}
          onClose={() => setPyramidInfoOpen(false)}
          className={cx(minervaTheme.surface, styles.viewerInfoPanel)}
        >
          <div className={styles.viewerInfoPanelHead}>
            <span>Images</span>
            {/* The control the panel focuses on opening, so Escape reaches it. */}
            <button
              type="button"
              className={cx(
                minervaTheme.focusRing,
                minervaTheme.bare,
                styles.viewerInfoClose,
              )}
              aria-label="Close image list"
              onClick={() => {
                setPyramidInfoOpen(false);
                infoButtonRef.current?.focus();
              }}
            >
              <CloseIcon aria-hidden />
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
        </AnchoredPopover>
      ) : null}
      {showSquareViewportOverlay ? (
        <div
          className={styles.squareViewportOverlay}
          style={{
            width: side,
            height: side,
            border: `${SQUARE_BORDER}px solid rgb(255 255 255 / 0.9)`,
          }}
        />
      ) : null}
    </div>
  );
};
