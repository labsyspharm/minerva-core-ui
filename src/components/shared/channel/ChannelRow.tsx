import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import {
  ChannelContrastEditor,
  type ChannelContrastEditorProps,
} from "@/components/shared/channel/ChannelContrastEditor";
import ColorIcon from "@/components/shared/icons/annotation-color.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import type { MaskVisualization } from "@/lib/imaging/channelKind";
import { withReseededRandomColors } from "@/lib/imaging/channelKind";
import styles from "./ChannelRow.module.css";

function ChannelColorButton(props: {
  hex?: string;
  /** Solid icon when the channel is shown; an outline of the same color when hidden. */
  filled: boolean;
  ariaLabel: string;
  busy?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  const { hex, filled, ariaLabel, busy, onClick } = props;
  const paint = Boolean(hex) && filled;
  return (
    <PanelIconButton
      variant="row"
      className={
        [
          hex && !filled ? styles.channelColorUnfilled : null,
          busy ? minervaTheme.busyOverlay : null,
        ]
          .filter(Boolean)
          .join(" ") || undefined
      }
      style={
        hex
          ? ({
              color: paint ? `#${hex}` : "transparent",
              "--swatch-color": `#${hex}`,
            } as CSSProperties)
          : undefined
      }
      title={busy ? "Optimizing color…" : "Change color"}
      aria-label={busy ? "Optimizing color…" : ariaLabel}
      aria-busy={busy || undefined}
      onClick={onClick}
    >
      <ColorIcon aria-hidden />
    </PanelIconButton>
  );
}

function MaskVizButton(props: {
  active: boolean;
  label: string;
  onClick: () => void;
  iconClass: string;
}) {
  return (
    <button
      type="button"
      className={`${minervaTheme.focusRing} ${styles.maskVizOption}${
        props.active ? ` ${styles.maskVizOptionActive}` : ""
      }`}
      aria-pressed={props.active}
      title={props.label}
      aria-label={props.label}
      onClick={props.onClick}
    >
      <span className={props.iconClass} aria-hidden />
    </button>
  );
}

function MaskModeControls(props: {
  value: MaskVisualization;
  onChange: (viz: MaskVisualization) => void;
  ariaLabel: string;
  classColors?: boolean;
}) {
  const { value, onChange, ariaLabel, classColors } = props;
  const colored = value.color === "random";
  let colorLabel = "Random colors";
  if (classColors) colorLabel = "Class colors";
  else if (colored) colorLabel = "Shuffle colors";
  return (
    <div className={styles.maskModeControls}>
      <div className={styles.maskModeGroup}>
        <fieldset
          className={styles.maskVizToggle}
          aria-label={`${ariaLabel} fill`}
        >
          <MaskVizButton
            active={value.style === "outline"}
            label="Outline"
            iconClass={styles.maskVizIconOutline}
            onClick={() => onChange({ ...value, style: "outline" })}
          />
          <MaskVizButton
            active={value.style === "full"}
            label="Full"
            iconClass={styles.maskVizIconFull}
            onClick={() => onChange({ ...value, style: "full" })}
          />
        </fieldset>
        <span className={styles.maskModeGroupLabel}>Fill</span>
      </div>
      <div className={styles.maskModeGroup}>
        <fieldset
          className={styles.maskVizToggle}
          aria-label={`${ariaLabel} color`}
        >
          <MaskVizButton
            active={value.color === "white"}
            label="White"
            iconClass={styles.maskVizSwatchWhite}
            onClick={() => onChange({ ...value, color: "white" })}
          />
          <MaskVizButton
            active={colored}
            label={colorLabel}
            iconClass={styles.maskVizSwatchRandom}
            onClick={() =>
              onChange(
                classColors
                  ? { ...value, color: "random" }
                  : withReseededRandomColors(value),
              )
            }
          />
        </fieldset>
        <span className={styles.maskModeGroupLabel}>Color</span>
      </div>
    </div>
  );
}

type ChannelRowProps = {
  /** Fills the color icon. The eye lives on the chip this row opens from. */
  visible: boolean;
  contrast?: ChannelContrastEditorProps;
  trailing?: ReactNode;
  isMask?: boolean;
  maskVisualization?: MaskVisualization;
  onMaskVisualizationChange?: (viz: MaskVisualization) => void;
  maskFooter?: ReactNode;
  maskAction?: ReactNode;
  maskAriaLabel?: string;
  /** Hex without `#`. Empty when the channel has no color yet. */
  colorHex?: string;
  colorAriaLabel?: string;
  busy?: boolean;
  fitting?: boolean;
  /**
   * `inline`: a narrow label slot, quiet limits, a taller
   * plot and `trailing` at the end.
   * `compact`: the same, no taller than a chip (a group's channel lines).
   */
  look?: "inline" | "compact";
  /** The row's name slot (e.g. the channel's chip). */
  label?: ReactNode;
  onColorClick?: MouseEventHandler<HTMLButtonElement>;
};

/** One-row channel editor: the chip, histogram, color, optional action. */
export function ChannelRow(props: ChannelRowProps) {
  const {
    contrast,
    trailing,
    isMask,
    maskVisualization,
    onMaskVisualizationChange,
    maskFooter,
    maskAction,
    maskAriaLabel,
    colorHex,
    colorAriaLabel,
    busy,
    fitting,
    onColorClick,
    visible,
  } = props;

  const showMask = isMask && maskVisualization;
  const showColor = !isMask && onColorClick;

  return (
    <div
      className={[
        styles.channelRow,
        props.look ? styles.lookInline : null,
        props.look === "compact" ? styles.lookCompact : null,
        fitting ? minervaTheme.busyOverlay : null,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-busy={fitting || undefined}
      title={fitting ? "Fitting contrast…" : undefined}
    >
      <div
        className={`${styles.channelRowMain}${
          showMask ? ` ${styles.channelRowMainMask}` : ""
        }`}
      >
        <div
          className={`${styles.channelRowTitle}${
            props.label ? ` ${styles.labelSlot}` : ""
          }`}
        >
          <div className={styles.channelNameSlot}>{props.label}</div>
        </div>
        <div className={styles.channelRowMid}>
          {contrast ? (
            <ChannelContrastEditor {...contrast} look={props.look} />
          ) : null}
          {showMask && onMaskVisualizationChange ? (
            <MaskModeControls
              value={maskVisualization}
              ariaLabel={maskAriaLabel ?? "Mask display"}
              classColors={maskFooter != null}
              onChange={onMaskVisualizationChange}
            />
          ) : null}
        </div>
        {showColor ? (
          <ChannelColorButton
            hex={colorHex}
            filled={visible}
            busy={busy}
            ariaLabel={colorAriaLabel ?? "Change color"}
            onClick={onColorClick}
          />
        ) : null}
        <div className={styles.channelRowTrailing}>{trailing}</div>
        {showMask ? maskAction : null}
      </div>
      {showMask && maskFooter ? (
        <div className={styles.maskControlsPanel}>{maskFooter}</div>
      ) : null}
    </div>
  );
}
