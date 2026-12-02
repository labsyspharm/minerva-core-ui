import { type Active, useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { ChannelEditor } from "@/components/shared/channel/ChannelEditor";
import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import { draggingClass, dragHandleClass } from "@/components/shared/DragDrop";
import PlusIcon from "@/components/shared/icons/plus.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import { MoreMenu } from "@/components/shared/MoreMenu";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import {
  canOptimize,
  colorAwaitingRows,
  OPTIMIZE_NEEDS,
} from "@/lib/imaging/channelColorTools";
import {
  canShowGroup,
  channelActions,
  displayHex,
  editorChip,
  isChannelPainted,
  isGroupShown,
  isRowVisible,
  RGB_UNIT_CHIP_HEX,
} from "@/lib/imaging/channelState";
import { groupMembers, type Member } from "@/lib/imaging/channelUnits";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import {
  ChannelChip,
  type ChannelChipProps,
  type ChannelChipTone,
  type ChipDrag,
  DraggableChip,
  toggleChip,
} from "./ChannelChip";
import { ChannelMenu } from "./ChannelMenu";
import { ClampedChips } from "./ClampedChips";
import type { Shared } from "./ImagesTab";
import { OptimizePanel } from "./OptimizePanel";
import styles from "./Split.module.css";

/** Filled when drawn, outlined when not; no color yet reads as such. */
const toneOf = (hex: string, drawn: boolean): ChannelChipTone =>
  !hex ? "unassigned" : drawn ? "on" : "outlined";

type Board = Shared & {
  /** The group whose name is being edited (a new one starts so). */
  renaming: string | null;
  setRenaming: (groupId: string | null) => void;
};

/**
 * What a chip is dropped on (see `dropChip` in ImagesTab): a group, open or
 * not, or one of the open group's lines (`lineOf` its channel, of `imageId`).
 */
export type DropTarget = {
  name: string;
  groupId: string;
  open: boolean;
  lineOf?: string;
  imageId?: string;
};

/**
 * A chip that adds (an image's, or a closed group's; not an open group's
 * line): it joins the open group where dropped.
 */
const isAdding = (active: Active | null) =>
  Boolean(active) && !(active?.data.current as ChipDrag).fromGroupId;

/** In the open group, where an adding chip would land. */
const dropGap = <div className={styles.dropGap} aria-hidden />;

/**
 * The Channel groups list (its section and header are the tab's). Each
 * group is a line of its channel chips, whose "+N" (past the fit)
 * wraps it to show them all. The selected group is the open one: a line per
 * channel, its chip beside its histogram and color. Its name (with the
 * chevron) expands it, which selects it, or collapses it, which deselects
 * it. Its name's pencil, or F2, renames it. The dashed "+" chip after its
 * last channel turns the image tiles into its add list (`adding`, owned by
 * the tab), ended by the bar's Done; the chip hides meanwhile. Every group
 * line ends in a trash (deletes the group) and an eye (shows or hides all of
 * it, leaving the others and the selection alone); a channel line's trash
 * removes it from the group. Only the open group has a "⋯" (Optimize
 * colors), in its chip line's place. These, and the lines' palettes, show
 * quiet, in ink on the row under the pointer or keyboard.
 */
export function Groups(props: Board) {
  return (
    <ul className={cx(styles.list, panel.thinScrollbar)}>
      {props.state.groups.map((group) => (
        <Group key={group.id} {...props} group={group} />
      ))}
    </ul>
  );
}

function Group(props: Board & { group: ChannelGroup }) {
  const { group, state } = props;
  // Open is selected: expanding selects it, collapsing deselects it.
  const open = state.activeGroupId === group.id;
  // Its line wrapped to show every chip ("+N"), without selecting it.
  const [wrapped, setWrapped] = useState(false);
  const expand = () => {
    setWrapped(false);
    channelActions.showGroup(group.id);
  };
  const collapse = () => channelActions.clearGroup();
  // Open, it takes chips that add; closed, a drop on it does nothing.
  const target: DropTarget = { name: group.name, groupId: group.id, open };
  const drop = useDroppable({ id: group.id, data: target });
  // Rows still waiting for a color (a reload mid-recolor) get one.
  useEffect(() => {
    colorAwaitingRows(group.id);
  }, [group.id]);
  const optimizable = canOptimize(group, state.sourceChannels);
  const shown = isGroupShown(state, group);
  const adding = props.adding === group.id;
  const members = groupMembers(state, group);
  const byImage = state.images.flatMap((im) => {
    const ms = members.filter((m) => m.imageId === im.id);
    return ms.length ? [{ id: im.id, ms }] : [];
  });

  // A group shown from elsewhere (a waypoint) scrolls into view.
  useEffect(() => {
    if (open) drop.node.current?.scrollIntoView({ block: "nearest" });
  }, [open, drop.node]);

  const chip = (m: Member): ChannelChipProps => {
    const visible = isRowVisible(state, m.row.id);
    const hex = m.rgb ? RGB_UNIT_CHIP_HEX : displayHex(state, m.id, m.row);
    return {
      hex,
      tone: toneOf(hex, visible && isChannelPainted(state, m.id)),
      ...toggleChip(
        state,
        m,
        visible,
        () => channelActions.toggleRowShown(group.id, m.id),
        props.onWarm,
      ),
    };
  };

  // Opened: one line per channel, its chip beside its histogram and color.
  const lineId = (m: Member) => `line:${group.id}:${m.key}`;
  const channelLine = (m: Member) => {
    const editing = editorChip(state, m.id, group.id);
    const face = chip(m);
    return editing ? (
      <ChannelLine
        key={m.key}
        id={lineId(m)}
        groupId={group.id}
        member={m}
        chip={face}
        editing={editing}
        actions={
          <LineActs
            more={<ChannelMenu chip={editing} state={state} />}
            face={face}
            remove={{
              label: `Remove ${m.name} from ${group.name}`,
              onClick: () => channelActions.removeFromGroup(group.id, m.id),
            }}
          />
        }
      />
    ) : null;
  };

  return (
    <li
      ref={drop.setNodeRef}
      className={cx(
        styles.group,
        // The open group: the shared selected-row look; .active only marks it.
        open && cx(styles.active, minervaTheme.selectLeft),
        // While adding: the group being added to is framed, the rest dim.
        props.adding && (adding ? styles.addingFrame : styles.addingDim),
      )}
    >
      <TruncatedName
        name={group.name}
        className={styles.nameBox}
        renaming={props.renaming === group.id}
        onRenaming={(on) => props.setRenaming(on ? group.id : null)}
        onRenamed={(name) => channelActions.renameGroup(group.id, name)}
      >
        {(text, id) => (
          <button
            type="button"
            id={id}
            className={cx(
              minervaTheme.focusRing,
              minervaTheme.bare,
              styles.name,
            )}
            aria-expanded={open}
            onClick={open ? collapse : expand}
          >
            <ChevronIcon direction={open ? "down" : "right"} />
            {text}
          </button>
        )}
      </TruncatedName>
      {open ? (
        <span className={cx(styles.groupActs, minervaTheme.quietRow)}>
          <MoreMenu
            name={group.name}
            items={[
              {
                label: "Optimize colors",
                disabled: !optimizable,
                title: optimizable ? undefined : OPTIMIZE_NEEDS,
                panel: {
                  label: `Optimize colors for ${group.name}`,
                  render: (done) => (
                    <OptimizePanel group={group} state={state} onDone={done} />
                  ),
                },
              },
            ]}
          />
        </span>
      ) : (
        <ClampedChips
          rows={1}
          className={styles.line}
          open={wrapped}
          onOpen={() => setWrapped(true)}
          onClose={() => setWrapped(false)}
          sig={members.map((m) => m.key).join()}
        >
          {byImage.flatMap(({ id, ms }, i) => [
            // Several images: a rule parts them (named on hover; opened, each
            // image's channels sit under its name).
            i > 0 ? (
              <div
                key={`sep:${id}`}
                data-sep=""
                className={styles.sepRule}
                title={state.imageLabels.get(id)}
                aria-hidden
              />
            ) : null,
            // Closed: its chips drag only into the open group, to add there.
            ...ms.map((m) => (
              <DraggableChip
                key={m.key}
                sourceId={m.id}
                draggable={Boolean(state.activeGroup)}
                {...chip(m)}
              />
            )),
          ])}
        </ClampedChips>
      )}
      <div className={cx(styles.acts, minervaTheme.quietRow)}>
        <PanelIconButton
          variant="row"
          title="Delete group"
          aria-label={`Delete ${group.name}`}
          onClick={() => channelActions.deleteGroup(group.id)}
        >
          <TrashIcon aria-hidden />
        </PanelIconButton>
        <ChannelVisibilitySwatch
          visible={shown}
          title={shown ? "Hide all" : "Show all"}
          ariaLabel={`${shown ? "Hide" : "Show"} all of ${group.name}`}
          blocked={!canShowGroup(state, group)}
          disabled={group.channels.length === 0}
          onClick={() => channelActions.setGroupShown(group.id, !shown)}
        />
      </div>
      {open ? (
        <div className={styles.chLines}>
          {/* Each image's lines reorder among themselves. */}
          {byImage.map(({ id, ms }) => (
            <SortableContext
              key={id}
              items={ms.map(lineId)}
              strategy={verticalListSortingStrategy}
            >
              {byImage.length > 1 ? (
                <div className={styles.chImage}>
                  {state.imageLabels.get(id)}
                </div>
              ) : null}
              {ms.map(channelLine)}
            </SortableContext>
          ))}
          {/* An adding chip over the group, not a line: it lands last. */}
          {drop.isOver && isAdding(drop.active) ? dropGap : null}
          {/* Where the next channel lands: adds from the image tiles. */}
          {adding ? null : (
            <div className={styles.chLine}>
              <button
                type="button"
                className={cx(
                  minervaTheme.focusRing,
                  minervaTheme.bare,
                  styles.addChip,
                )}
                title="Add channels"
                aria-label={`Add channels to ${group.name}`}
                onClick={() => props.setAdding(group.id)}
              >
                <PlusIcon width={12} height={12} aria-hidden />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </li>
  );
}

/**
 * A channel line's end, under its group's or image's line: its "⋯" (`more`;
 * a slot kept empty without one), `remove` as a trash (a slot kept empty
 * without one), then its eye, as a click on its chip (`face`). So every
 * line's trash and eye line up.
 */
export function LineActs(props: {
  more: ReactNode;
  face: ChannelChipProps;
  remove?: { label: string; onClick: () => void };
}) {
  const { face, remove } = props;
  return (
    <span className={styles.lineActs}>
      <span className={styles.slot}>{props.more}</span>
      {remove ? (
        <PanelIconButton
          variant="row"
          title="Remove from group"
          aria-label={remove.label}
          onClick={remove.onClick}
        >
          <TrashIcon aria-hidden />
        </PanelIconButton>
      ) : (
        <span className={styles.slot} />
      )}
      <ChannelVisibilitySwatch
        visible={face.pressed}
        title={face.pressed ? "Hide" : "Show"}
        ariaLabel={face.ariaLabel}
        blocked={face.blocked}
        onClick={face.onClick}
      />
    </span>
  );
}

/**
 * An open group's channel line. Its chip drags it to another of its image's
 * lines (those between shift over), or out of every group to leave it (a
 * blank row in its place meanwhile). An adding chip over it opens a gap
 * above: dropped, it lands there.
 */
function ChannelLine(props: {
  id: string;
  groupId: string;
  member: Member;
  chip: ChannelChipProps;
  /** Its editor's chip. */
  editing: ImageChannelChip;
  actions: ReactNode;
}) {
  const { groupId, member: m, chip } = props;
  const data: ChipDrag & DropTarget = {
    sourceId: m.id,
    fromGroupId: groupId,
    imageId: m.imageId,
    name: chip.name,
    hex: chip.hex,
    tone: chip.tone,
    groupId,
    open: true,
    lineOf: m.id,
  };
  const s = useSortable({ id: props.id, data });
  const root: ComponentPropsWithRef<"div"> = {
    ref: s.setNodeRef,
    className: cx(
      styles.chLine,
      minervaTheme.quietRow,
      s.isDragging && draggingClass,
      s.isDragging && !s.over && styles.leaving,
    ),
    style: {
      transform: CSS.Translate.toString(s.transform),
      transition: s.transition,
    },
  };
  const label = (
    <div className={styles.lineLabel}>
      <span
        ref={s.setActivatorNodeRef}
        className={cx(dragHandleClass, styles.lineHandle)}
        title="Reorder"
        aria-hidden
        {...s.listeners}
      >
        ⋮⋮
      </span>
      <ChannelChip {...chip} drag={{ listeners: s.listeners }} />
    </div>
  );
  return (
    <>
      {s.isOver && isAdding(s.active) ? dropGap : null}
      <ChannelEditor
        key={props.editing.key}
        chip={props.editing}
        root={root}
        label={label}
        actions={props.actions}
      />
    </>
  );
}
