import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import {
  ChannelChip,
  type ChannelChipMark,
  type ChannelChipTone,
} from "@/components/shared/channel/ChannelChip";
import { ChannelEditor } from "@/components/shared/channel/ChannelEditorPopover";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { RenamePencil } from "@/components/shared/ScrollName";
import { lockRow, resetContrastToAuto } from "@/lib/imaging/channelColorTools";
import {
  isGmmEligible,
  isImageChannel,
  isRgbDisplayChannel,
} from "@/lib/imaging/channelKind";
import { type ChannelState, findChannel } from "@/lib/imaging/channelState";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";
import { cx } from "./cx";
import { DrawModePanel } from "./DrawModePanel";
import { dragSource } from "./dragDrop";
import { MoreMenu } from "./MoreMenu";
import styles from "./Split.module.css";

/** What the tab hands each of its sections. */
export type Shared = {
  state: ChannelState;
  onWarm: (sourceId: string) => void;
  /** The group whose "+" has turned the image tiles into its add list. */
  adding: string | null;
  setAdding: (groupId: string | null) => void;
};

/** A section header: chevron and label fold the section to this one line. */
export function SectionHead(props: {
  label: string;
  folded: boolean;
  count: number;
  onToggle: () => void;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx(styles.head, props.className)}>
      <h2 className={styles.sectionLabel}>
        <button
          type="button"
          className={cx(minervaTheme.focusRing, styles.bare, styles.fold)}
          aria-expanded={!props.folded}
          onClick={props.onToggle}
        >
          <ChevronIcon direction={props.folded ? "right" : "down"} />
          {props.label}
          {props.folded ? (
            <span className={styles.count}>{props.count}</span>
          ) : null}
        </button>
      </h2>
      {props.children}
    </div>
  );
}

/**
 * One channel chip, as group lines and image tiles draw it: draggable onto
 * any group (from `fromGroupId`, if in one). With `onRename`, a pencil takes
 * its right edge on hover or focus (the name scrolling to show its end) and,
 * like F2, opens a rename box laid over its line, wider than the chip.
 */
export function UnitChip(props: {
  id: string;
  fromGroupId?: string;
  className?: string;
  name: string;
  hex: string;
  tone: ChannelChipTone;
  pressed: boolean;
  ariaLabel: string;
  blocked: boolean;
  mark?: ChannelChipMark;
  onClick: () => void;
  /** The new name, from a rename in place. */
  onRename?: (name: string) => void;
}) {
  const [renaming, setRenaming] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Enter or Escape gives focus back to the chip; a click elsewhere keeps it there.
  const refocus = useRef(false);
  useEffect(() => {
    if (renaming || !refocus.current) return;
    refocus.current = false;
    ref.current
      ?.querySelector<HTMLButtonElement>("button[aria-pressed]")
      ?.focus();
  }, [renaming]);
  const rename = props.onRename;
  // The box: up to 12rem from the chip's left, kept inside its line.
  const [box, setBox] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!renaming || !el) return setBox(null);
    const scope = el.closest(
      `.${styles.chLines}, .${styles.line}, .${styles.imageBody}`,
    );
    const chip = el.getBoundingClientRect();
    const line = scope?.getBoundingClientRect() ?? chip;
    const width = Math.max(chip.width, Math.min(192, line.width));
    setBox({ width, left: Math.min(0, line.right - chip.left - width) });
  }, [renaming]);

  return (
    <div
      ref={ref}
      {...dragSource(props.id, props.fromGroupId)}
      draggable={!renaming}
      className={cx(props.className, rename && styles.renameHost)}
    >
      <ChannelChip
        name={props.name}
        hex={props.hex}
        tone={props.tone}
        pressed={props.pressed}
        ariaLabel={props.ariaLabel}
        blocked={props.blocked}
        mark={props.mark}
        onClick={props.onClick}
        onKeyDown={(e) => {
          if (e.key === "F2" && rename && !renaming) {
            e.preventDefault();
            setRenaming(true);
          }
        }}
        trailing={
          rename && !renaming ? (
            <RenamePencil
              name={props.name}
              title="Rename (F2)"
              onClick={() => setRenaming(true)}
            />
          ) : null
        }
      />
      {renaming && rename ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: opened by the pencil or F2.
          autoFocus
          className={styles.chipRename}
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

/**
 * A chip's one-line channel editor (name or `label`, contrast, color, then
 * `actions`).
 */
export function InlineEditor(props: {
  chip: ImageChannelChip;
  className: string;
  actions?: ReactNode;
  /** In place of the editable name (e.g. the channel's chip). */
  label?: ReactNode;
}) {
  return (
    <div className={props.className}>
      <ChannelEditor
        key={props.chip.key}
        chip={props.chip}
        look="compact"
        actions={props.actions}
        label={props.label}
        onGroupColorPicked={lockRow}
      />
    </div>
  );
}

/**
 * The editor's end: a "⋯" menu (when contrast is editable here) whose Reset
 * to auto limits sets the style `chip` edits to the channel's fitted range,
 * and whose Draw as picks a fill, contour lines or an IHC stain.
 */
export function EditorActions(props: {
  chip: ImageChannelChip;
  state: ChannelState;
}) {
  const { chip, state } = props;
  const nav = useAuthorChannelNav();
  const sc = findChannel(state, chip.sourceId);
  if (nav?.contrastEditable === false || !sc) return null;
  // Where the GMM fit applies: intensity, not 8-bit or H&E.
  const fits = isGmmEligible(sc, state.sourceChannels);
  // Draw modes: intensity channels, not H&E or masks.
  const drawable =
    isImageChannel(sc) && !isRgbDisplayChannel(sc, state.sourceChannels);
  if (!fits && !drawable) return null;
  const { groupId, groupRowId: rowId } = chip;
  return (
    <MoreMenu
      name={sc.name}
      items={[
        ...(fits
          ? [
              {
                label: "Reset to auto limits",
                // Not fitted yet (rows loaded with a story skip the automatic
                // fit): the pick fits it first.
                onSelect: () =>
                  void resetContrastToAuto(
                    sc.id,
                    groupId && rowId ? { groupId, rowId } : undefined,
                  ),
              },
            ]
          : []),
        ...(drawable
          ? [
              {
                label: "Draw as",
                panel: {
                  label: `Draw ${sc.name} as`,
                  render: (done: () => void) => (
                    <DrawModePanel
                      sourceId={sc.id}
                      rowId={groupId ? rowId : undefined}
                      onDone={done}
                    />
                  ),
                },
              },
            ]
          : []),
      ]}
    />
  );
}
