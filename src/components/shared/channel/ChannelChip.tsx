import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useRef,
} from "react";
import { CursorHint } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { PlusIcon } from "@/components/shared/common/PlusIcon";
import CheckIcon from "@/components/shared/icons/check.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  revealName,
  scrollNameStyles as scroll,
} from "@/components/shared/ScrollName";
import { VIEWER_INTENSITY_LIMIT_HINT } from "@/lib/imaging/channelKind";
import styles from "./ChannelChip.module.css";

/**
 * - `on`: painted in the viewer, filled with its color.
 * - `faded`: painted, but shown by a group line elsewhere; a pale fill.
 * - `outlined`: part of what's on screen (the active group) but hidden or not drawn.
 * - `neutral`: not part of what's on screen; no color shown.
 * - `unassigned`: shown, but no color picked yet.
 */
export type ChannelChipTone =
  | "on"
  | "faded"
  | "outlined"
  | "neutral"
  | "unassigned";

/** Black or white label, whichever reads on a filled chip of `hex`. */
function inkOnHex(hex: string): string {
  const n = Number.parseInt(hex.slice(0, 6), 16);
  if (Number.isNaN(n)) return "#000";
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 110 ? "#000" : "#fff";
}

/** A chip's color variables (`--ch` and its label ink); none without one. */
function chipColorStyle(hex?: string): CSSProperties | undefined {
  return hex
    ? ({ "--ch": `#${hex}`, "--ch-ink": inkOnHex(hex) } as CSSProperties)
    : undefined;
}

const TONE_CLASS: Record<ChannelChipTone, string> = {
  on: styles.on,
  faded: styles.faded,
  outlined: styles.outlined,
  neutral: styles.neutral,
  unassigned: styles.unassigned,
};

export type ChannelChipMark = "added" | "addable";

/** One channel as a compact toggle (the author Images tab's chips and tiles). */
export function ChannelChip(props: {
  name: string;
  /** Hex without `#`; empty for none. */
  hex?: string;
  tone: ChannelChipTone;
  pressed: boolean;
  ariaLabel: string;
  /** Turning on would pass the viewer's channel cap. */
  blocked?: boolean;
  /**
   * In a group's add list: "added" shows a check and a click does nothing;
   * "addable" shows a plus.
   */
  mark?: ChannelChipMark;
  onClick?: () => void;
  /** Keys on the chip's button (e.g. F2 to rename). */
  onKeyDown?: (e: KeyboardEvent<HTMLButtonElement>) => void;
  /**
   * Shown at the chip's right edge on hover or focus (e.g. a rename pencil);
   * the name then scrolls, within the space left, to show its end.
   */
  trailing?: ReactNode;
}) {
  const { hex, tone, blocked, mark, trailing } = props;
  const added = mark === "added";
  const textRef = useRef<HTMLSpanElement>(null);
  const reveal = (e: { currentTarget: HTMLDivElement }) =>
    revealName(e.currentTarget, textRef.current);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only measures the name for scrolling; the button is the control.
    <div
      className={[
        styles.cell,
        TONE_CLASS[tone],
        trailing ? `${styles.scrolls} ${scroll.host}` : "",
        mark ? styles.marked : "",
      ].join(" ")}
      style={chipColorStyle(hex)}
      onPointerEnter={trailing ? reveal : undefined}
      onFocus={trailing ? reveal : undefined}
    >
      <CursorHint
        enabled={Boolean(blocked)}
        label={VIEWER_INTENSITY_LIMIT_HINT}
        className={styles.hint}
      >
        <button
          type="button"
          className={`${minervaTheme.focusRing} ${styles.button}`}
          aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : props.ariaLabel}
          aria-pressed={props.pressed}
          aria-disabled={blocked || added || undefined}
          onKeyDown={props.onKeyDown}
          onClick={() => {
            if (blocked || added) return;
            props.onClick?.();
          }}
        >
          {trailing ? (
            <span ref={textRef} className={scroll.text}>
              {props.name}
            </span>
          ) : mark ? (
            <>
              <span className={styles.markText}>{props.name}</span>
              <span className={styles.mark} aria-hidden="true">
                {added ? <CheckIcon /> : <PlusIcon />}
              </span>
            </>
          ) : (
            props.name
          )}
        </button>
      </CursorHint>
      {trailing ? (
        <span className={`${scroll.trailing} ${styles.trailing}`}>
          {trailing}
        </span>
      ) : null}
    </div>
  );
}

/** A chip's face alone, not a control (e.g. inside a row that is one). */
export function ChipFace(props: {
  name: string;
  hex?: string;
  tone: ChannelChipTone;
}) {
  return (
    <span
      className={`${styles.cell} ${TONE_CLASS[props.tone]}`}
      style={chipColorStyle(props.hex)}
    >
      <span className={styles.button}>{props.name}</span>
    </span>
  );
}
