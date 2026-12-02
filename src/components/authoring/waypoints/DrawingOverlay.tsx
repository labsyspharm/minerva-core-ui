import {
  BitmapLayer,
  IconLayer,
  PolygonLayer,
  ScatterplotLayer,
} from "@deck.gl/layers";
import * as React from "react";
import { cx } from "@/components/shared/cx";
import ArrowDrawingIconUrl from "@/components/shared/icons/arrow-annotation-drawing.svg?url";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { TextEditPanel } from "@/components/shared/tools/TextEditPanel";
import { useSam2 } from "@/lib/sam2/useSam2";
import { arrowLineDegeneratePolygon } from "@/lib/shapes/shapeGeometry";
import { ARROW_ICON_SIZE } from "@/lib/shapes/shapeLayers";
import {
  type DrawingState,
  ellipseToPolygon,
  type OverlayLayer,
  rectangleToPolygon,
} from "@/lib/shapes/shapeModel";
import { useAppStore } from "@/lib/stores/appStore";
import { isTextField } from "@/lib/viewer/isTextField";
import styles from "./DrawingOverlay.module.css";

type Pt = [number, number];

const LINE_PX = 3;
// What's being drawn is orange; the fill faint, so the brush reads as one level.
const PREVIEW_FILL_COLOR: [number, number, number, number] = [255, 165, 0, 32];
const PREVIEW_LINE_COLOR: [number, number, number, number] = [255, 165, 0, 255];

/**
 * A polyline is drawn as a closed outline that goes out and back, so each
 * point goes in twice, at the middle.
 */
const withMiddle = (points: Pt[], p: Pt): Pt[] => {
  const mid = points.length / 2;
  return [...points.slice(0, mid), p, p, ...points.slice(mid)];
};

/** A two-click shape's ends: its first click and the pointer, else a drag's. */
function shapeEnds(
  clicks: Pt[],
  hover: Pt | null,
  drawing: DrawingState,
): [Pt, Pt] | null {
  if (clicks.length) return hover && [clicks[0], hover];
  const { isDrawing, dragStart, dragEnd } = drawing;
  return isDrawing && dragStart && dragEnd ? [dragStart, dragEnd] : null;
}

/** Shows `layer` over the image while it's set (a new one replaces it by id). */
function useOverlayLayer(layer: OverlayLayer | null) {
  React.useEffect(() => {
    if (!layer) return;
    const { addOverlayLayer, removeOverlayLayer } = useAppStore.getState();
    addOverlayLayer(layer);
    return () => removeOverlayLayer(layer.id);
  }, [layer]);
}

/**
 * Draws with the active tool from the viewer's interactions: previews over
 * the image while a shape is drawn, and the store's builders to finish it.
 * Enter finishes the shape and Escape drops it (a polyline's finishes it).
 * Also the text tool's box, and the magic wand's hints.
 */
export function DrawingOverlay() {
  const activeTool = useAppStore((s) => s.activeTool);
  const currentInteraction = useAppStore((s) => s.currentInteraction);
  const drawingState = useAppStore((s) => s.drawingState);
  const brushRadiusPx = useAppStore((s) => s.brushRadiusPx);
  const viewportZoom = useAppStore((s) => s.viewportZoom);
  const brushMask = useAppStore((s) => s.brushMask);
  const brushMaskVersion = useAppStore((s) => s.brushMaskVersion);
  const brushViewBounds = useAppStore((s) => s.brushViewBounds);
  const sam2DebugImages = useAppStore((s) => s.sam2DebugImages);
  const sam2 = useSam2();

  // Points placed by clicks: a two-click shape's first, or a lasso's corners.
  const [clicks, setClicks] = React.useState<Pt[]>([]);
  // The pointer since the last click, where the shape being drawn ends.
  const [hover, setHover] = React.useState<Pt | null>(null);
  // A lasso being dragged.
  const [lasso, setLasso] = React.useState<Pt[] | null>(null);
  // A polyline's points so far (see `withMiddle`), and whether it's dragged.
  const [polyline, setPolyline] = React.useState<Pt[]>([]);
  const [polylineDragging, setPolylineDragging] = React.useState(false);
  // Where the text being typed goes.
  const [textAt, setTextAt] = React.useState<Pt | null>(null);

  // Shift+click with the wand marks what to leave out.
  const shiftKeyRef = React.useRef(false);
  React.useEffect(() => {
    const track = (e: KeyboardEvent) => {
      if (e.key === "Shift") shiftKeyRef.current = e.type === "keydown";
    };
    document.addEventListener("keydown", track);
    document.addEventListener("keyup", track);
    return () => {
      document.removeEventListener("keydown", track);
      document.removeEventListener("keyup", track);
    };
  }, []);

  // A new tool starts clean; the wand loads its model before its first click.
  const { warmup, cancelSession } = sam2;
  React.useEffect(() => {
    setClicks([]);
    setHover(null);
    setLasso(null);
    setPolyline([]);
    setPolylineDragging(false);
    if (activeTool === "magic_wand") void warmup();
    else cancelSession();
  }, [activeTool, warmup, cancelSession]);

  const dropClicks = () => {
    setClicks([]);
    setHover(null);
  };
  const finishClicks = (a: Pt, b: Pt) => {
    const store = useAppStore.getState();
    if (activeTool === "rectangle")
      store.finalizeLasso(rectangleToPolygon(a, b));
    else if (activeTool === "ellipse")
      store.finalizeLasso(ellipseToPolygon(a, b));
    else store.addLineShape(a, b, activeTool === "arrow");
    dropClicks();
  };
  const finishClickedLasso = () => {
    if (clicks.length < 3) return;
    useAppStore.getState().finalizeLasso([...clicks, clicks[0]]);
    dropClicks();
  };
  const finishPolyline = () => {
    if (polyline.length >= 2) useAppStore.getState().finalizePolyline(polyline);
    setPolyline([]);
    setHover(null);
  };

  React.useEffect(() => {
    const keys: Partial<Record<string, () => void>> =
      activeTool === "polyline"
        ? { Enter: finishPolyline, Escape: finishPolyline }
        : activeTool === "magic_wand"
          ? { Enter: sam2.confirmSession, Escape: sam2.cancelSession }
          : clicks.length === 0
            ? {}
            : activeTool === "lasso"
              ? { Enter: finishClickedLasso, Escape: dropClicks }
              : { Escape: dropClicks };
    const onKeyDown = (event: KeyboardEvent) => {
      const act = keys[event.key];
      // Typed in a text field (a waypoint's markdown), it isn't the tool's.
      if (!act || isTextField(event.target)) return;
      event.preventDefault();
      act();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  // A polyline drag ends on a pointerup anywhere: deck.gl may send no
  // dragEnd for one outside the canvas.
  React.useEffect(() => {
    if (!polylineDragging) return;
    const end = () => {
      finishPolyline();
      setPolylineDragging(false);
    };
    window.addEventListener("pointerup", end, true);
    return () => window.removeEventListener("pointerup", end, true);
  });

  // Each interaction once, with the tool it happened with (not one from
  // before this mounted).
  const handled = React.useRef(currentInteraction);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per interaction, on the state it finds.
  React.useEffect(() => {
    if (!currentInteraction || currentInteraction === handled.current) return;
    handled.current = currentInteraction;
    const { type } = currentInteraction;
    const [x, y] = currentInteraction.coordinate;
    const p: Pt = [x, y];
    switch (activeTool) {
      case "text":
        if (type === "click") setTextAt(p);
        break;
      case "point":
        if (type === "click" || type === "dragEnd")
          useAppStore.getState().createPointShape(p, 5);
        break;
      case "magic_wand":
        if (type !== "click" || sam2.isProcessing) break;
        if (!sam2.session) void sam2.startSession(x, y);
        else void sam2.refineSession(x, y, shiftKeyRef.current ? 0 : 1);
        break;
      case "rectangle":
      case "ellipse":
      case "line":
      case "arrow":
        if (type === "hover" && clicks.length) setHover(p);
        else if (type === "click" && clicks.length) finishClicks(clicks[0], p);
        else if (type === "click") setClicks([p]);
        break;
      case "lasso":
        if (type === "click") setClicks([...clicks, p]);
        else if (type === "hover" && clicks.length) setHover(p);
        else if (type === "dragStart" && !lasso && !clicks.length)
          setLasso([p]);
        else if (type === "drag" && lasso) setLasso([...lasso, p]);
        else if (type === "dragEnd" && lasso) {
          useAppStore.getState().finalizeLasso([...lasso, p]);
          setLasso(null);
        }
        break;
      case "polyline":
        if (type === "click" || type === "drag") {
          setPolyline(withMiddle(polyline, p));
          setHover(null);
        } else if (type === "hover") setHover(p);
        else if (type === "dragStart") setPolylineDragging(true);
        else if (type === "dragEnd") {
          finishPolyline();
          setPolylineDragging(false);
        }
        break;
    }
  }, [currentInteraction]);

  const ends = React.useMemo(
    () => shapeEnds(clicks, hover, drawingState),
    [clicks, hover, drawingState],
  );

  // The shape being drawn (an arrow's is its icon, below; the brush's its mask).
  const drawingLayer = React.useMemo(() => {
    let polygon: Pt[] | null = null;
    let filled = true;
    if (activeTool === "rectangle" && ends) {
      polygon = rectangleToPolygon(...ends);
    } else if (activeTool === "ellipse" && ends) {
      polygon = ellipseToPolygon(...ends);
    } else if (activeTool === "line" && ends) {
      polygon = arrowLineDegeneratePolygon(...ends);
      filled = false;
    } else if (activeTool === "lasso" && clicks.length) {
      polygon = hover ? [...clicks, hover] : clicks;
      filled = false;
    } else if (activeTool === "lasso" && lasso && lasso.length >= 3) {
      polygon = [...lasso, lasso[0]];
    } else if (activeTool === "polyline") {
      polygon = hover ? withMiddle(polyline, hover) : polyline;
      filled = false;
    }
    if (!polygon?.length) return null;
    return new PolygonLayer({
      id: "drawing-layer",
      data: [{ polygon }],
      getPolygon: (d) => d.polygon,
      getFillColor: PREVIEW_FILL_COLOR,
      getLineColor: PREVIEW_LINE_COLOR,
      getLineWidth: LINE_PX,
      lineWidthUnits: "pixels",
      lineWidthMinPixels: LINE_PX,
      lineWidthMaxPixels: LINE_PX,
      stroked: true,
      filled,
    });
  }, [activeTool, ends, clicks, hover, lasso, polyline]);

  // The brush: a circle at the pointer.
  const brushCursorLayer = React.useMemo(() => {
    if (activeTool !== "brush") return null;
    const type = currentInteraction?.type;
    if (type !== "hover" && type !== "drag" && type !== "dragStart")
      return null;
    const [cx, cy] = currentInteraction.coordinate;
    const scale = 2 ** (viewportZoom ?? 0);
    const radiusWorld = brushRadiusPx / Math.max(scale, 0.01);
    const segments = 32;
    const circle: Pt[] = [];
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * 2 * Math.PI;
      circle.push([
        cx + radiusWorld * Math.cos(angle),
        cy + radiusWorld * Math.sin(angle),
      ]);
    }
    return new PolygonLayer({
      id: "brush-cursor-layer",
      data: [{ polygon: circle }],
      getPolygon: (d) => d.polygon,
      getFillColor: PREVIEW_FILL_COLOR,
      getLineColor: PREVIEW_LINE_COLOR,
      getLineWidth: 2,
      lineWidthUnits: "pixels",
      lineWidthMinPixels: 2,
      lineWidthMaxPixels: 2,
      stroked: true,
      filled: true,
      pickable: false,
    });
  }, [activeTool, currentInteraction, brushRadiusPx, viewportZoom]);

  // The point tool: a dot at the pointer.
  const pointHoverLayer = React.useMemo(() => {
    if (activeTool !== "point") return null;
    if (currentInteraction?.type !== "hover") return null;
    const [cx, cy] = currentInteraction.coordinate;
    return new ScatterplotLayer({
      id: "point-hover-preview",
      data: [{ position: [cx, cy, 0], radius: 5 }],
      getPosition: (d) => d.position,
      getRadius: (d) => d.radius,
      radiusMinPixels: 5,
      radiusMaxPixels: 5,
      getFillColor: PREVIEW_FILL_COLOR,
      getLineColor: PREVIEW_LINE_COLOR,
      getLineWidth: 2,
      lineWidthMinPixels: 2,
      lineWidthMaxPixels: 2,
      stroked: true,
      filled: true,
      pickable: false,
    });
  }, [activeTool, currentInteraction]);

  // The wand's mask so far.
  const sam2PreviewLayer = React.useMemo(() => {
    if (!sam2.session || sam2.session.previewPolygon.length < 3) return null;
    return new PolygonLayer({
      id: "sam2-preview-polygon",
      data: [{ polygon: sam2.session.previewPolygon }],
      getPolygon: (d: { polygon: Pt[] }) => d.polygon,
      getFillColor: [66, 133, 244, 80],
      getLineColor: [66, 133, 244, 255],
      getLineWidth: 2,
      lineWidthMinPixels: 2,
      lineWidthMaxPixels: 2,
      stroked: true,
      filled: true,
      pickable: false,
    });
  }, [sam2.session]);

  // The wand's clicks: green to keep, red to leave out.
  const sam2PointsLayer = React.useMemo(() => {
    if (!sam2.session || sam2.session.points.length === 0) return null;
    return new ScatterplotLayer({
      id: "sam2-preview-points",
      data: sam2.session.points.map((p) => ({
        position: [p.x, p.y, 0] as [number, number, number],
        color: (p.label === 1 ? [0, 200, 0, 255] : [255, 50, 50, 255]) as [
          number,
          number,
          number,
          number,
        ],
      })),
      getPosition: (d: { position: [number, number, number] }) => d.position,
      getRadius: 6,
      radiusMinPixels: 6,
      radiusMaxPixels: 6,
      getFillColor: (d: { color: [number, number, number, number] }) => d.color,
      getLineColor: [255, 255, 255, 255],
      getLineWidth: 2,
      lineWidthMinPixels: 2,
      lineWidthMaxPixels: 2,
      stroked: true,
      filled: true,
      pickable: false,
    });
  }, [sam2.session]);

  // What the brush has painted, over the visible part of the image (so it
  // works zoomed out, the canvas bigger than the image).
  const brushMaskLayer = React.useMemo(() => {
    if (activeTool !== "brush" || !brushMask || !brushViewBounds) return null;
    // A new version is a changed mask.
    void brushMaskVersion;
    const { width, height, data } = brushMask;
    const rgba = new Uint8ClampedArray(width * height * 4);
    const orangeAlpha = 140;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const v = data[y * width + x] ? 255 : 0;
        const o = (y * width + x) * 4;
        rgba[o] = 255;
        rgba[o + 1] = 165;
        rgba[o + 2] = 0;
        rgba[o + 3] = (orangeAlpha * v) / 255;
      }
    }
    const [minX, minY, maxX, maxY] = brushViewBounds;
    return new BitmapLayer({
      id: "brush-mask-layer",
      bounds: [minX, minY, maxX, maxY],
      image: new ImageData(rgba, width, height),
      opacity: 1,
    });
  }, [activeTool, brushMask, brushMaskVersion, brushViewBounds]);

  // An arrow being drawn: its icon at the end, pointing away from the start.
  const arrowPreviewLayer = React.useMemo(() => {
    if (activeTool !== "arrow" || !ends) return null;
    const [[startX, startY], [endX, endY]] = ends;
    const angle =
      (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI + 90;
    return new IconLayer({
      id: "drawing-arrow-preview",
      data: [{ position: [endX, endY, 0], angle }],
      getPosition: (d) => d.position,
      getIcon: () => ({
        url: ArrowDrawingIconUrl,
        width: ARROW_ICON_SIZE,
        height: ARROW_ICON_SIZE,
        anchorX: ARROW_ICON_SIZE / 2,
        anchorY: ARROW_ICON_SIZE / 2,
      }),
      getSize: ARROW_ICON_SIZE,
      sizeUnits: "pixels",
      sizeMinPixels: ARROW_ICON_SIZE,
      sizeMaxPixels: ARROW_ICON_SIZE,
      getAngle: (d) => d.angle,
      getColor: PREVIEW_LINE_COLOR,
      pickable: false,
      billboard: false,
    });
  }, [activeTool, ends]);

  // Where the text being typed goes.
  const textMarkerLayer = React.useMemo(
    () =>
      textAt &&
      new ScatterplotLayer({
        id: "text-placement-marker",
        data: [{ position: [textAt[0], textAt[1], 0], radius: 5 }],
        getPosition: (d) => d.position,
        getRadius: (d) => d.radius,
        radiusMinPixels: 5,
        radiusMaxPixels: 5,
        getFillColor: [255, 255, 0, 200],
        getLineColor: [255, 255, 255, 255],
        getLineWidth: 2,
        lineWidthMinPixels: 2,
        lineWidthMaxPixels: 2,
        stroked: true,
        filled: true,
        pickable: false,
      }),
    [textAt],
  );

  useOverlayLayer(drawingLayer);
  useOverlayLayer(brushCursorLayer);
  useOverlayLayer(pointHoverLayer);
  useOverlayLayer(brushMaskLayer);
  useOverlayLayer(sam2PreviewLayer);
  useOverlayLayer(sam2PointsLayer);
  useOverlayLayer(arrowPreviewLayer);
  useOverlayLayer(textMarkerLayer);

  const wand = activeTool === "magic_wand";
  return (
    <>
      {sam2.error && wand && !sam2.session ? (
        <div className={cx(minervaTheme.surface, styles.notice)}>
          {sam2.error}
        </div>
      ) : null}

      {sam2.session && wand ? (
        <div
          className={cx(minervaTheme.surface, styles.notice, styles.hintBar)}
        >
          <span>Add (click)</span>
          <span>Remove (Shift+click)</span>
          <span>Confirm (Enter)</span>
          <span>Cancel (Esc)</span>
          <span className={styles.hintCount}>
            {sam2.session.points.length === 1
              ? "1 point"
              : `${sam2.session.points.length} points`}
          </span>
        </div>
      ) : null}

      {/* The wand's model input and output, with localStorage sam2_debug=1. */}
      {sam2DebugImages ? (
        <div className={styles.debugOverlay}>
          {sam2DebugImages.encoded ? (
            <div>
              <div className={styles.debugLabel}>Encoded (1024×1024)</div>
              <img
                src={sam2DebugImages.encoded}
                alt="SAM2 encoded"
                className={styles.debugImage}
                title="Right-click → Save image as"
              />
            </div>
          ) : null}
          {sam2DebugImages.mask ? (
            <div>
              <div className={styles.debugLabel}>Mask (256×256)</div>
              <img
                src={sam2DebugImages.mask}
                alt="SAM2 mask"
                className={styles.debugImage}
                title="Right-click → Save image as"
              />
            </div>
          ) : (
            <div className={styles.debugWaiting}>Mask: waiting for decode…</div>
          )}
        </div>
      ) : null}

      {textAt ? (
        <TextEditPanel
          key={textAt.join()}
          title="Add text"
          text=""
          fontSize={14}
          submitButtonText="Add text"
          onSubmit={(text, fontSize) => {
            useAppStore.getState().createTextShape(textAt, text, fontSize);
            setTextAt(null);
          }}
          onCancel={() => setTextAt(null)}
        />
      ) : null}
    </>
  );
}
