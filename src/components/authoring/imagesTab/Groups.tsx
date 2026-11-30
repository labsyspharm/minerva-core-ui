import { type ReactNode, useEffect, useRef, useState } from "react";
import type { ChannelChipTone } from "@/components/shared/channel/ChannelChip";
import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { PlusIcon } from "@/components/shared/common/PlusIcon";
import { TrashIcon } from "@/components/shared/common/TrashIcon";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { ScrollName } from "@/components/shared/ScrollName";
import {
  canOptimize,
  colorAwaitingRows,
  OPTIMIZE_NEEDS,
} from "@/lib/imaging/channelColorTools";
import {
  canShowChannel,
  canShowGroup,
  channelActions,
  displayHex,
  editorChip,
  isChannelPainted,
  isGroupShown,
  isRowVisible,
  RGB_UNIT_CHIP_HEX,
} from "@/lib/imaging/channelState";
import {
  canSplitStains,
  groupMembers,
  type Member,
} from "@/lib/imaging/channelUnits";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import { ClampedChips } from "./ClampedChips";
import { cx } from "./cx";
import { useGroupDrop } from "./dragDrop";
import { MoreMenu } from "./MoreMenu";
import { OptimizePanel } from "./OptimizePanel";
import {
  EditorActions,
  InlineEditor,
  SectionHead,
  type Shared,
  UnitChip,
} from "./parts";
import styles from "./Split.module.css";

/** Filled when drawn, outlined when not; no color yet reads as such. */
const toneOf = (hex: string, drawn: boolean): ChannelChipTone =>
  !hex ? "unassigned" : drawn ? "on" : "outlined";

type Board = Shared & {
  renaming: string | null;
  setRenaming: (groupId: string | null) => void;
};

/**
 * The Channel groups section. Its header folds the whole list to that one
 * line; each group is a line of its channel chips, whose "+N" (past the fit)
 * wraps it to show them all. The selected group is the open one: a line per
 * channel, its chip beside its histogram and color. Expanding a group (its
 * chevron) selects it, as clicking its name does; collapsing it deselects
 * it (so does clicking the open group's name). Its name's pencil, or F2,
 * renames it. The dashed "+" chip after its last channel turns the image
 * tiles into its add list (`adding`, owned by the tab), ended by the bar's
 * Done; the chip hides meanwhile. Trashes show on hover or focus: a
 * channel line's removes it from the group, a group line's deletes the
 * group. A group's "⋯" (on hover; always for the open one) holds Optimize
 * colors.
 * Each line's eye shows or hides all of that group, leaving the others (and
 * the selection) alone.
 */
export function Groups(
  props: Shared & { folded: boolean; onFold: (folded: boolean) => void },
) {
  const { state, folded, onFold } = props;
  const [renaming, setRenaming] = useState<string | null>(null);
  const board = { ...props, renaming, setRenaming };
  return (
    <section className={styles.groups} aria-label="Channel groups">
      <SectionHead
        label="Channel groups"
        folded={folded}
        count={state.groups.length}
        onToggle={() => onFold(!folded)}
      >
        <PanelIconButton
          variant="row"
          title="New group from view"
          aria-label="New group"
          onClick={() => {
            onFold(false);
            setRenaming(channelActions.createGroupFromView());
          }}
        >
          <PlusIcon />
        </PanelIconButton>
      </SectionHead>
      {folded ? null : (
        <ul className={cx(styles.list, panel.thinScrollbar)}>
          {state.groups.map((group) => (
            <Group key={group.id} {...board} group={group} />
          ))}
        </ul>
      )}
    </section>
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
  const { over, dropProps } = useGroupDrop(group.id);
  // Rows still waiting for a color (a reload mid-recolor) get one.
  useEffect(() => {
    colorAwaitingRows(group.id);
  }, [group.id]);
  const ref = useRef<HTMLLIElement>(null);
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
    if (open) ref.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const chip = (m: Member) => {
    const visible = isRowVisible(state, m.row.id);
    const hex = m.rgb ? RGB_UNIT_CHIP_HEX : displayHex(state, m.id, m.row);
    return (
      <UnitChip
        key={m.key}
        id={m.id}
        fromGroupId={group.id}
        name={m.name}
        hex={hex}
        tone={toneOf(hex, visible && isChannelPainted(state, m.id))}
        pressed={visible}
        ariaLabel={`${visible ? "Hide" : "Show"} ${m.name}`}
        blocked={!visible && !canShowChannel(state, m.id)}
        onClick={() => {
          if (channelActions.toggleRowShown(group.id, m.id) && !m.rgb) {
            props.onWarm(m.id);
          }
        }}
        onRename={
          m.rgb ? undefined : (name) => channelActions.renameChannel(m.id, name)
        }
      />
    );
  };

  // A line's end: its "⋯" (a slot kept empty without one, so every line's
  // trash lines up), then remove it from the group.
  const lineActs = (m: Member, more: ReactNode) => (
    <span className={styles.lineActs}>
      <span className={styles.moreSlot}>{more}</span>
      <PanelIconButton
        variant="row"
        title="Remove from group"
        aria-label={`Remove ${m.name} from ${group.name}`}
        onClick={() => channelActions.removeFromGroup(group.id, m.id)}
      >
        <TrashIcon size={14} />
      </PanelIconButton>
    </span>
  );

  // Opened: one line per channel, its chip beside its histogram and color
  // (packed H&E: its stain toggles, and the stains once separated).
  const channelLine = (m: Member) => {
    const editing =
      m.rgb && !canSplitStains(state, m)
        ? null
        : editorChip(state, m.id, group.id);
    if (!editing) {
      return (
        <div key={m.key} className={styles.chLine}>
          <div className={styles.chLabel}>{chip(m)}</div>
          {lineActs(m, null)}
        </div>
      );
    }
    return (
      <InlineEditor
        key={m.key}
        chip={editing}
        className={styles.chLine}
        label={chip(m)}
        actions={lineActs(m, <EditorActions chip={editing} state={state} />)}
      />
    );
  };

  return (
    <li
      ref={ref}
      className={cx(
        styles.group,
        open && styles.active,
        over && styles.over,
        // While adding: the group being added to is framed, the rest dim.
        props.adding && (adding ? styles.addingFrame : styles.addingDim),
      )}
      {...dropProps}
    >
      <button
        type="button"
        className={cx(minervaTheme.focusRing, styles.bare, styles.disclose)}
        title={open ? "Collapse" : "Expand"}
        aria-label={`${open ? "Collapse" : "Expand"} ${group.name}`}
        aria-expanded={open}
        onClick={open ? collapse : expand}
      >
        <ChevronIcon direction={open ? "down" : "right"} />
      </button>
      {props.renaming === group.id ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: opened by an explicit rename or create.
          autoFocus
          className={styles.rename}
          defaultValue={group.name}
          aria-label="Group name"
          onFocus={(e) => e.currentTarget.select()}
          onBlur={(e) => {
            channelActions.renameGroup(group.id, e.currentTarget.value);
            props.setRenaming(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              // Ours, not the tab's (which would end adding).
              e.preventDefault();
              e.currentTarget.value = group.name;
            }
            if (e.key === "Enter" || e.key === "Escape") {
              e.currentTarget.blur();
            }
          }}
        />
      ) : (
        <ScrollName
          name={group.name}
          className={styles.nameBox}
          renameTitle="Rename (F2)"
          onRename={() => props.setRenaming(group.id)}
        >
          {(text) => (
            <button
              type="button"
              className={cx(minervaTheme.focusRing, styles.bare, styles.name)}
              onClick={open ? collapse : expand}
              onKeyDown={(e) => {
                if (e.key === "F2") {
                  e.preventDefault();
                  props.setRenaming(group.id);
                }
              }}
            >
              {text}
            </button>
          )}
        </ScrollName>
      )}
      {open ? null : (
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
            ...ms.map(chip),
          ])}
        </ClampedChips>
      )}
      <div className={styles.acts}>
        <ChannelVisibilitySwatch
          visible={shown}
          title={shown ? "Hide all" : "Show all"}
          ariaLabel={`${shown ? "Hide" : "Show"} all of ${group.name}`}
          blocked={!canShowGroup(state, group)}
          disabled={group.channels.length === 0}
          onClick={() => channelActions.setGroupShown(group.id, !shown)}
        />
        {/* Like a channel line's end, so the trashes line up. */}
        <span className={styles.lineActs}>
          <span className={cx(styles.moreSlot, styles.groupMore)}>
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
                      <OptimizePanel
                        group={group}
                        state={state}
                        onDone={done}
                      />
                    ),
                  },
                },
              ]}
            />
          </span>
          <PanelIconButton
            variant="row"
            className={styles.groupTrash}
            title="Delete group"
            aria-label={`Delete ${group.name}`}
            onClick={() => channelActions.deleteGroup(group.id)}
          >
            <TrashIcon size={14} />
          </PanelIconButton>
        </span>
      </div>
      {open ? (
        <div className={styles.chLines}>
          {byImage.flatMap(({ id, ms }) => [
            byImage.length > 1 ? (
              <div key={`sep:${id}`} className={styles.chImage}>
                {state.imageLabels.get(id)}
              </div>
            ) : null,
            ...ms.map(channelLine),
          ])}
          {/* Where the next channel lands: adds from the image tiles. */}
          {adding ? null : (
            <div className={styles.chLine}>
              <button
                type="button"
                className={cx(
                  minervaTheme.focusRing,
                  styles.bare,
                  styles.addChip,
                )}
                title="Add channels"
                aria-label={`Add channels to ${group.name}`}
                onClick={() => props.setAdding(group.id)}
              >
                <PlusIcon size={12} />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </li>
  );
}
