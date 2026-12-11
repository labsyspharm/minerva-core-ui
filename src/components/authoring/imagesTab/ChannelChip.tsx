import { type DraggableSyntheticListeners, useDraggable } from "@dnd-kit/core";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useId,
} from "react";
import { CursorHint } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { cx } from "@/components/shared/cx";
import MinusIcon from "@/components/shared/icons/minus.svg?react";
import PlusIcon from "@/components/shared/icons/plus.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import { VIEWER_INTENSITY_LIMIT_HINT } from "@/lib/imaging/channelKind";
import {
  type ChannelState,
  canShowChannel,
  channelActions,
} from "@/lib/imaging/channelState";
import type { Unit } from "@/lib/imaging/channelUnits";
import styles from "./ChannelChip.module.css";

/**
 * - `on`: painted in the viewer, filled with its color.
 * - `faded`: painted in its own style, not by a group; a pale fill.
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

/**
 * A dragged chip: its channel, the group (and image) it came from, and its
 * face. From an image's tiles, no group.
 */
export type ChipDrag = {
  sourceId: string;
  fromGroupId?: string;
  /** A closed group's chip: added elsewhere, it keeps this group's limits. */
  styleGroupId?: string;
  imageId?: string;
  name: string;
  hex: string;
  tone: ChannelChipTone;
};

/** What drags a chip: dnd-kit's listeners and node ref, set on its wrapper. */
export type ChipDragHandle = {
  ref?: (el: HTMLElement | null) => void;
  listeners?: DraggableSyntheticListeners;
};

export type ChannelChipProps = ComponentProps<typeof ChannelChip>;

/**
 * One channel as a compact toggle, as group lines and image tiles draw it.
 * With `drag`, it drags (see `dropChip` in ImagesTab). Hover or focus shows
 * its whole name over the line (TruncatedName; not with a `mark`, which it
 * would cover), the chip itself only wider;
 * with `onRenamed`, its pencil renames it in that box.
 */
export function ChannelChip(props: {
  drag?: ChipDragHandle;
  className?: string;
  name: string;
  /** Hex without `#`; empty for none. */
  hex: string;
  tone: ChannelChipTone;
  /** In no group: dashed. */
  unused?: boolean;
  pressed: boolean;
  ariaLabel: string;
  /** Turning on would pass the viewer's channel cap. */
  blocked: boolean;
  /**
   * In a group's add list: "added" shows a minus (a click removes it);
   * "addable" shows a plus.
   */
  mark?: ChannelChipMark;
  onClick?: () => void;
  /** The new name, from a rename in place. */
  onRenamed?: (name: string) => void;
}) {
  const { hex, tone, blocked, mark } = props;
  const cell = (text: ReactNode, id?: string) => (
    <div className={cx(styles.cell, mark && styles.marked)}>
      <CursorHint
        enabled={blocked}
        label={VIEWER_INTENSITY_LIMIT_HINT}
        className={styles.hint}
      >
        <button
          type="button"
          id={id}
          className={cx(minervaTheme.focusRing, styles.button)}
          aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : props.ariaLabel}
          aria-pressed={props.pressed}
          aria-disabled={blocked || undefined}
          onClick={() => {
            if (!blocked) props.onClick?.();
          }}
        >
          {text}
          {mark ? (
            <span className={styles.mark} aria-hidden="true">
              {mark === "added" ? <MinusIcon /> : <PlusIcon />}
            </span>
          ) : null}
        </button>
      </CursorHint>
    </div>
  );
  return (
    <div
      ref={props.drag?.ref}
      {...props.drag?.listeners}
      className={cx(
        props.className,
        styles.chip,
        styles[tone],
        props.unused && styles.unused,
        props.drag && styles.draggable,
      )}
      style={chipColorStyle(hex)}
    >
      {mark ? (
        cell(<span className={styles.markText}>{props.name}</span>)
      ) : (
        <TruncatedName
          name={props.name}
          onRenamed={props.onRenamed}
          boxClassName={styles.peek}
        >
          {cell}
        </TruncatedName>
      )}
    </div>
  );
}

/**
 * A chip's toggle for channel `unit` (on now): `toggle` hides or shows it,
 * true when that showed it (then `onShown`, but not for H&E, which also
 * keeps its name).
 */
export function toggleChip(
  state: ChannelState,
  unit: Unit,
  on: boolean,
  toggle: () => boolean,
  onShown: (sourceId: string) => void,
) {
  return {
    name: unit.name,
    pressed: on,
    ariaLabel: `${on ? "Hide" : "Show"} ${unit.name}`,
    blocked: !on && !canShowChannel(state, unit.id),
    onClick: () => {
      if (toggle() && !unit.rgb) onShown(unit.id);
    },
    onRenamed: unit.rgb
      ? undefined
      : (name: string) => channelActions.renameChannel(unit.id, name),
  };
}

/** Drags channel `sourceId` into the open group (`dropChip` in ImagesTab). */
export function useChipDrag(props: {
  sourceId: string;
  styleGroupId?: string;
  name: string;
  hex: string;
  tone: ChannelChipTone;
  draggable: boolean;
}): ChipDragHandle | undefined {
  const { draggable, ...data } = props;
  const drag = useDraggable({
    id: useId(),
    data: data satisfies ChipDrag,
    disabled: !draggable,
  });
  return draggable
    ? { ref: drag.setNodeRef, listeners: drag.listeners }
    : undefined;
}

/** An image's tile or a closed group's chip; drags into the open group. */
export function DraggableChip(
  props: ChannelChipProps & {
    sourceId: string;
    draggable: boolean;
    styleGroupId?: string;
  },
) {
  const { sourceId, draggable, styleGroupId, ...chip } = props;
  const drag = useChipDrag({
    sourceId,
    styleGroupId,
    name: chip.name,
    hex: chip.hex,
    tone: chip.tone,
    draggable,
  });
  return <ChannelChip {...chip} drag={drag} />;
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
