import { Fragment } from "react";
import { cx } from "@/components/shared/cx";
import CheckIcon from "@/components/shared/icons/check.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import { CONTOUR_LEVELS_MAX } from "@/lib/imaging/contourExtension";
import { setStainMode } from "@/lib/imaging/psudoPalette";
import { useAppStore } from "@/lib/stores/appStore";
import { useDocumentStore } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

type DrawMode = "contour" | "stain" | null;

const DRAW_MODES: { mode: DrawMode; label: string; title: string }[] = [
  { mode: null, label: "Fill", title: "Glowing color fill" },
  {
    mode: "contour",
    label: "Contour lines",
    title: "Isolines across the contrast range",
  },
  {
    mode: "stain",
    label: "IHC stain",
    title: "Darkens the images below, like a brightfield stain",
  },
];

/**
 * At most one draw mode per channel. Contour is session state in the app
 * store; stain is saved on the document's source channel (see `setStainMode`).
 */
function setDrawMode(
  sourceId: string,
  mode: DrawMode,
  current: { contour: boolean; stain: boolean },
  rowId: string | undefined,
) {
  if (current.contour !== (mode === "contour")) {
    useAppStore.getState().toggleContourChannel(sourceId);
  }
  if (current.stain !== (mode === "stain")) {
    setStainMode(sourceId, mode === "stain", rowId);
  }
}

/**
 * How a channel draws: a glowing fill, contour lines across its contrast
 * range, or an IHC stain that darkens the images below. It stays open, so
 * the contour settings can be set right away, until Done. `rowId` is the
 * group row whose color a stain recolors; none for a channel's own style.
 */
export function DrawModePanel(props: {
  sourceId: string;
  rowId?: string;
  onDone: () => void;
}) {
  const { sourceId, rowId } = props;
  const contour = useAppStore((s) => Boolean(s.contourChannelIds[sourceId]));
  const stain = useDocumentStore((s) =>
    s.images.some((im) =>
      im.channels.some((ch) => ch.id === sourceId && ch.stain),
    ),
  );
  const mode: DrawMode = contour ? "contour" : stain ? "stain" : null;
  return (
    <div className={styles.optPanel}>
      <div className={styles.optHead}>Draw as</div>
      <fieldset aria-label="Draw as" className={styles.drawModes}>
        {DRAW_MODES.map((option) => (
          <Fragment key={option.label}>
            <button
              type="button"
              aria-pressed={mode === option.mode}
              className={cx(minervaTheme.menuItem, styles.drawMode)}
              title={option.title}
              onClick={() =>
                setDrawMode(sourceId, option.mode, { contour, stain }, rowId)
              }
            >
              {option.label}
              {mode === option.mode ? (
                <CheckIcon aria-hidden className={styles.drawCheck} />
              ) : null}
            </button>
            {option.mode === "contour" && contour ? <ContourControls /> : null}
          </Fragment>
        ))}
      </fieldset>
      <div className={styles.optFoot}>
        <PanelActionButton onClick={props.onDone}>Done</PanelActionButton>
      </div>
    </div>
  );
}

const CONTOUR_LEVEL_STEPS = Array.from(
  { length: CONTOUR_LEVELS_MAX },
  (_, i) => i + 1,
);

/** Contour settings, shared by every contoured channel. */
function ContourControls() {
  const levels = useAppStore((s) => s.contourLevels);
  const setContourLevels = useAppStore((s) => s.setContourLevels);
  const smoothing = useAppStore((s) => s.contourSmoothing);
  const setContourSmoothing = useAppStore((s) => s.setContourSmoothing);
  const smoothingSteps = useAppStore((s) => s.contourSmoothingSteps);
  return (
    <>
      <Stepper
        label="Lines"
        title="Lines across the contrast range (shared by all contoured channels)"
        decrease="Fewer contour lines"
        increase="More contour lines"
        steps={CONTOUR_LEVEL_STEPS}
        value={levels}
        onChange={setContourLevels}
      />
      <Stepper
        label="Smoothing"
        title="Smoothing radius in full-resolution pixels (shared by all contoured channels)"
        decrease="Less contour smoothing"
        increase="More contour smoothing"
        steps={smoothingSteps}
        value={smoothing}
        unit="px"
        onChange={setContourSmoothing}
      />
    </>
  );
}

/** − value + row that steps through `steps`. */
function Stepper(props: {
  label: string;
  title: string;
  decrease: string;
  increase: string;
  steps: readonly number[];
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const { steps } = props;
  const at = Math.max(0, steps.indexOf(props.value));
  const step = (delta: number) =>
    props.onChange(steps[Math.min(steps.length - 1, Math.max(0, at + delta))]);
  return (
    <div className={styles.contourLevel} title={props.title}>
      <span>{props.label}</span>
      <span className={styles.contourStepper}>
        <button
          type="button"
          className={minervaTheme.focusRing}
          aria-label={props.decrease}
          disabled={at <= 0}
          onClick={() => step(-1)}
        >
          −
        </button>
        <output aria-live="polite">
          {props.unit ? `${props.value} ${props.unit}` : props.value}
        </output>
        <button
          type="button"
          className={minervaTheme.focusRing}
          aria-label={props.increase}
          disabled={at >= steps.length - 1}
          onClick={() => step(1)}
        >
          +
        </button>
      </span>
    </div>
  );
}
