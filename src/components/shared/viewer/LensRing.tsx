import {
  type PointerEvent as ReactPointerEvent,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  LENS_MAGNIFICATION_MAX,
  LENS_RADIUS_MAX_PX,
  LENS_RADIUS_MIN_PX,
} from "@/lib/waypoints/lensConfig";
import styles from "./ImageViewer.module.css";

/**
 * Lens controls after Minerva Story 1.x (labsyspharm/minerva-browser): a white
 * edge with a resize cap and two sliding caps. In compass degrees (0° at noon,
 * clockwise): opacity slides over the top from 310° (0%) to 50° (100%), the
 * resize cap sits at 120°, and magnification slides under the bottom from 230°
 * (1×) back to 130° (20×). The two tracks mirror each other across the
 * horizontal and both read like ordinary sliders, less on the left and more on
 * the right.
 */
const CAP_PX = 45;
/** Space kept between neighbouring caps. */
const CAP_GAP_PX = 3;
/** Centred baselines sit digits' ink ~0.09em high (DM Sans); drop it onto the centroid. */
const INK_DY = "0.09em";

type XY = [number, number];
/**
 * A track on the rim: start angle (screen, y down), signed sweep, and the turn
 * that keeps its label upright (labels follow the rim, tops out over the top
 * and in round the bottom).
 */
type Arc = { start: number; sweep: number; upright: number };
const DEG = Math.PI / 180;
/** Compass degrees (0° at noon, clockwise) as a screen angle (0 at 3 o'clock, y down). */
const compass = (deg: number) => (deg - 90) * DEG;
const RESIZE_ANGLE = compass(120);
/** The angle at the centre of a circle of radius `r` that a chord spans. */
const chordAngle = (chord: number, r: number) =>
  2 * Math.asin(Math.min(1, chord / (2 * r)));

/**
 * Opacity from 310° to 50° and magnification from 230° to 130°. Opacity is 70°
 * from the resize cap and 80° from magnification, clear at any radius, but
 * magnification's 20× end is 10° from the resize cap: a cap that close would
 * overlap it below ~280px, so that end stops short just enough to keep a gap
 * (at 148° on a 100px lens).
 */
function tracks(radius: number): { opacity: Arc; magnify: Arc } {
  const needed = chordAngle(CAP_PX + CAP_GAP_PX, radius);
  const resizeShort = Math.max(0, needed - 10 * DEG);
  return {
    opacity: { start: compass(310), sweep: 100 * DEG, upright: 90 },
    magnify: {
      start: compass(230),
      sweep: -(100 * DEG - resizeShort),
      upright: -90,
    },
  };
}

type Drag = {
  id: number;
  kind: "move" | "resize" | "opacity" | "magnify";
  /** Move: grab offset. Resize: grab distance past the edge. Sliders: grab offset along the arc. */
  dx: number;
  dy: number;
};

/**
 * The part of a disc centred on the rim at screen angle `t` that lies
 * outside the lens: out along the disc, back along the rim.
 */
function rimCap(c: number, r: number, t: number): string {
  const h = CAP_PX / 2;
  const a = chordAngle(h, r);
  const at = (angle: number) =>
    `${c + r * Math.cos(angle)} ${c + r * Math.sin(angle)}`;
  return `M ${at(t - a)} A ${h} ${h} 0 1 1 ${at(t + a)} A ${r} ${r} 0 0 0 ${at(t - a)} Z`;
}

/** 0–1 along an arc for a pointer offset; past either end snaps to the nearer one. */
function arcPosition(arc: Arc, [dx, dy]: XY): number {
  const span = Math.abs(arc.sweep);
  const gap = 2 * Math.PI - span;
  let along = (Math.atan2(dy, dx) - arc.start) * Math.sign(arc.sweep);
  while (along < -gap / 2) along += 2 * Math.PI;
  while (along >= span + gap / 2) along -= 2 * Math.PI;
  return along / span;
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Magnification multiplies, so its track is logarithmic and continuous: each
 * doubling takes the same drag, with 2× under a quarter of the way along and
 * 10× about three quarters.
 */
const magnificationAt = (t: number) => LENS_MAGNIFICATION_MAX ** t;
const magnificationPosition = (m: number) =>
  clamp01(Math.log(m) / Math.log(LENS_MAGNIFICATION_MAX));

/** Tenths below 10×, whole numbers above, so the label fits its cap. */
export const formatMagnification = (m: number) =>
  `${m < 9.95 ? Math.round(m * 10) / 10 : Math.round(m)}×`;

export type LensSpinnerHandle = { setLoading: (loading: boolean) => void };

/**
 * Shown while tiles under the lens load. The viewer sets it after each Deck
 * frame through `handle`; holding the state here keeps a change from
 * re-rendering the viewer, whose every render also redraws Deck.
 */
function LensSpinner(props: { handle?: Ref<LensSpinnerHandle>; at: number }) {
  const [loading, setLoading] = useState(false);
  useImperativeHandle(props.handle, () => ({ setLoading }), []);
  return loading ? (
    <output
      className={styles.lensSpinner}
      style={{ left: props.at, top: props.at }}
      aria-label="Loading the lens"
    >
      <div className={minervaTheme.spinnerMd} aria-hidden="true" />
    </output>
  ) : null;
}

/**
 * Drag inside the circle to move it, the lower right cap to resize it, the top
 * cap to fade the lens group into the image underneath and the bottom cap to
 * magnify it. The wheel still zooms the image.
 */
export function LensRing(props: {
  centre: XY;
  radius: number;
  opacity: number;
  onMove: (centre: XY) => void;
  onOpacity: (opacity: number) => void;
  onResize: (radius: number) => void;
  magnification: number;
  onMagnify: (magnification: number) => void;
  /** A resize or magnification drag ended. */
  onRelease: () => void;
  /** For the viewer to show the spinner while tiles under the lens load. */
  spinner?: Ref<LensSpinnerHandle>;
  onWheel: (event: WheelEvent<HTMLElement>) => void;
}) {
  const { centre, radius } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const half = radius + CAP_PX;
  const arcs = tracks(radius);
  const sliders = {
    opacity: { arc: arcs.opacity, t: props.opacity },
    magnify: {
      arc: arcs.magnify,
      t: magnificationPosition(props.magnification),
    },
  };

  /** Pointer offset from the lens centre (the middle of this ring's box). */
  const offset = (event: { clientX: number; clientY: number }): XY | null => {
    const box = rootRef.current?.getBoundingClientRect();
    return box
      ? [event.clientX - box.left - half, event.clientY - box.top - half]
      : null;
  };
  const start = (kind: Drag["kind"]) => (event: ReactPointerEvent<Element>) => {
    const p = event.button === 0 && offset(event);
    if (!p) return;
    // No text selection while dragging.
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture only keeps the cursor; the window listeners run the drag.
    }
    let dx = p[0];
    if (kind === "resize") dx = Math.hypot(p[0], p[1]) - radius;
    else if (kind !== "move") {
      // Keep where on the cap it was grabbed, so it does not jump.
      dx = arcPosition(sliders[kind].arc, p) - sliders[kind].t;
    }
    drag.current = { id: event.pointerId, kind, dx, dy: p[1] };
  };
  // The window hears every move and release of a drag, wherever the pointer
  // is; the listeners reach this render's values through these refs.
  const dragMove = useRef<(event: PointerEvent) => void>(() => {});
  const dragEnd = useRef<(event?: PointerEvent) => void>(() => {});
  dragEnd.current = (event) => {
    const d = drag.current;
    if (!d || (event && event.pointerId !== d.id)) return;
    drag.current = null;
    if (d.kind === "resize" || d.kind === "magnify") props.onRelease();
  };
  dragMove.current = (event) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    // The button is already up: a release the page never heard (outside
    // the window, a trackpad's drag lock). End the drag here instead.
    if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
      dragEnd.current(event);
      return;
    }
    const p = offset(event);
    if (!p) return;
    if (d.kind === "move") {
      props.onMove([centre[0] + p[0] - d.dx, centre[1] + p[1] - d.dy]);
    } else if (d.kind === "resize") {
      const next = Math.hypot(p[0], p[1]) - d.dx;
      props.onResize(
        Math.min(LENS_RADIUS_MAX_PX, Math.max(LENS_RADIUS_MIN_PX, next)),
      );
    } else {
      const t = clamp01(arcPosition(sliders[d.kind].arc, p) - d.dx);
      if (d.kind === "opacity") props.onOpacity(t);
      else props.onMagnify(magnificationAt(t));
    }
  };
  useEffect(() => {
    const move = (event: PointerEvent) => dragMove.current(event);
    const end = (event: PointerEvent) => dragEnd.current(event);
    const blur = () => dragEnd.current();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("blur", blur);
    };
  }, []);

  // Labels sit on each cap's centroid (a half-disc's is 4r/3π past its flat
  // edge) and follow the rim so they fit their cap.
  const inCap = radius + (2 * CAP_PX) / (3 * Math.PI);
  const onCap = (angle: number) => ({
    x: half + inCap * Math.cos(angle),
    y: half + inCap * Math.sin(angle),
  });
  const sliderCap = (
    kind: "opacity" | "magnify",
    label: string,
    title: string,
  ) => {
    const { arc, t } = sliders[kind];
    const angle = arc.start + arc.sweep * t;
    const { x, y } = onCap(angle);
    const tilt = (angle * 180) / Math.PI + arc.upright;
    return (
      <>
        <path
          className={styles.lensCap}
          d={rimCap(half, radius, angle)}
          onPointerDown={start(kind)}
        >
          <title>{title}</title>
        </path>
        <text
          className={styles.lensLabel}
          x={x}
          y={y}
          dy={INK_DY}
          transform={`rotate(${tilt} ${x} ${y})`}
        >
          {label}
        </text>
      </>
    );
  };
  const percent = Math.round(props.opacity * 100);
  const times = formatMagnification(props.magnification);
  const grip = onCap(RESIZE_ANGLE);

  return (
    <div
      ref={rootRef}
      className={styles.lensRing}
      style={{
        left: centre[0] - half,
        top: centre[1] - half,
        width: half * 2,
        height: half * 2,
      }}
      onWheel={props.onWheel}
    >
      <div
        className={styles.lensBody}
        style={{
          left: CAP_PX,
          top: CAP_PX,
          width: radius * 2,
          height: radius * 2,
        }}
        onPointerDown={start("move")}
      />
      <LensSpinner handle={props.spinner} at={half} />
      <svg className={styles.lensRingSvg} width={half * 2} height={half * 2}>
        <title>Lens</title>
        <circle className={styles.lensEdge} cx={half} cy={half} r={radius} />
        <path
          className={`${styles.lensCap} ${styles.lensResizeCap}`}
          d={rimCap(half, radius, RESIZE_ANGLE)}
          onPointerDown={start("resize")}
        >
          <title>Resize lens</title>
        </path>
        {/* Diagonal ↖↘, as the nwse-resize cursor. */}
        <path
          className={styles.lensResizeArrow}
          transform={`translate(${grip.x} ${grip.y}) rotate(45)`}
          d="M -6 0 H 6 M -3 -3 L -6 0 L -3 3 M 3 -3 L 6 0 L 3 3"
        />
        {sliderCap("opacity", `${percent}%`, `Lens opacity ${percent}%`)}
        {sliderCap("magnify", times, `Magnification ${times}`)}
      </svg>
    </div>
  );
}
