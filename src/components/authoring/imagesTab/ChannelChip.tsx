import { useDraggable } from "@dnd-kit/core";
import {
  type CSSProperties,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CursorHint } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { PlusIcon } from "@/components/shared/common/PlusIcon";
import { cx } from "@/components/shared/cx";
import CheckIcon from "@/components/shared/icons/check.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  RenamePencil,
  revealName,
  scrollNameStyles as scroll,
} from "@/components/shared/ScrollName";
import { VIEWER_INTENSITY_LIMIT_HINT } from "@/lib/imaging/channelKind";
import styles from "./ChannelChip.module.css";
import split from "./Split.module.css";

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

export type ChannelChipMark = "added" | "addable";

/** A dragged chip: its channel, the group it came from, and its face. */
export type ChipDrag = {
  sourceId: string;
  fromGroupId?: string;
  name: string;
  hex: string;
  tone: ChannelChipTone;
};

/**
 * One channel as a compact toggle, as group lines and image tiles draw it:
 * draggable onto any group (from `fromGroupId`, if in one; see `dropChip` in
 * ImagesTab). With `onRename`, a pencil takes its right edge on hover or
 * focus (the name scrolling to show its end) and, like F2, opens a rename
 * box laid over its line, wider than the chip.
 */
export function ChannelChip(props: {
  /** The source channel. */
  id: string;
  fromGroupId?: string;
  className?: string;
  name: string;
  /** Hex without `#`; empty for none. */
  hex: string;
  tone: ChannelChipTone;
  pressed: boolean;
  ariaLabel: string;
  /** Turning on would pass the viewer's channel cap. */
  blocked: boolean;
  /**
   * In a group's add list: "added" shows a check and a click does nothing;
   * "addable" shows a plus.
   */
  mark?: ChannelChipMark;
  onClick: () => void;
  /** The new name, from a rename in place. */
  onRename?: (name: string) => void;
}) {
  const { hex, tone, blocked, mark } = props;
  const added = mark === "added";
  const rename = props.onRename;
  const [renaming, setRenaming] = useState(false);
  const pencil = Boolean(rename) && !renaming;
  const data: ChipDrag = {
    sourceId: props.id,
    fromGroupId: props.fromGroupId,
    name: props.name,
    hex,
    tone,
  };
  const drag = useDraggable({ id: useId(), data, disabled: renaming });
  // From a group and over none: a drop would take it out (it fades).
  const leaving = drag.isDragging && Boolean(props.fromGroupId) && !drag.over;
  const textRef = useRef<HTMLSpanElement>(null);
  const reveal = (e: { currentTarget: HTMLDivElement }) =>
    revealName(e.currentTarget, textRef.current);
  // Enter or Escape gives focus back to the chip; a click elsewhere keeps it there.
  const refocus = useRef(false);
  useEffect(() => {
    if (renaming || !refocus.current) return;
    refocus.current = false;
    drag.node.current
      ?.querySelector<HTMLButtonElement>("button[aria-pressed]")
      ?.focus();
  }, [renaming, drag.node]);
  // The box: up to 12rem from the chip's left, kept inside its line.
  const [box, setBox] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    const el = drag.node.current;
    if (!renaming || !el) return setBox(null);
    const scope = el.closest(
      `.${split.chLines}, .${split.line}, .${split.imageBody}`,
    );
    const chip = el.getBoundingClientRect();
    const line = scope?.getBoundingClientRect() ?? chip;
    const width = Math.max(chip.width, Math.min(192, line.width));
    setBox({ width, left: Math.min(0, line.right - chip.left - width) });
  }, [renaming, drag.node]);

  return (
    <div
      ref={drag.setNodeRef}
      {...drag.listeners}
      data-leaving={leaving ? "" : undefined}
      className={cx(
        props.className,
        !renaming && split.draggable,
        rename && split.renameHost,
      )}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: hover only measures the name for scrolling; the button is the control. */}
      <div
        className={cx(
          styles.cell,
          styles[tone],
          pencil && cx(styles.scrolls, scroll.host),
          mark && styles.marked,
        )}
        style={chipColorStyle(hex)}
        onPointerEnter={pencil ? reveal : undefined}
        onFocus={pencil ? reveal : undefined}
      >
        <CursorHint
          enabled={blocked}
          label={VIEWER_INTENSITY_LIMIT_HINT}
          className={styles.hint}
        >
          <button
            type="button"
            className={cx(minervaTheme.focusRing, styles.button)}
            aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : props.ariaLabel}
            aria-pressed={props.pressed}
            aria-disabled={blocked || added || undefined}
            onKeyDown={(e) => {
              if (e.key === "F2" && rename && !renaming) {
                e.preventDefault();
                setRenaming(true);
              }
            }}
            onClick={() => {
              if (blocked || added) return;
              props.onClick();
            }}
          >
            {pencil ? (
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
        {pencil ? (
          <span className={cx(scroll.trailing, styles.trailing)}>
            <RenamePencil
              name={props.name}
              title="Rename (F2)"
              onClick={() => setRenaming(true)}
            />
          </span>
        ) : null}
      </div>
      {renaming && rename ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: opened by the pencil or F2.
          autoFocus
          className={split.chipRename}
          style={box ?? undefined}
          defaultValue={props.name}
          aria-label={`Rename ${props.name}`}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={(e) => {
            const next = e.currentTarget.value.trim();
            setRenaming(false);
            if (next && next !== props.name) rename(next);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") e.currentTarget.value = props.name;
            if (e.key === "Enter" || e.key === "Escape") {
              // Escape is ours, not the tab's (which would end adding); Enter
              // would also press the chip it refocuses.
              e.preventDefault();
              refocus.current = true;
              e.currentTarget.blur();
            }
          }}
        />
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
      className={cx(styles.cell, styles[props.tone])}
      style={chipColorStyle(props.hex)}
    >
      <span className={styles.button}>{props.name}</span>
    </span>
  );
}
