import {
  type Active,
  DragOverlay,
  type Over,
  useDndContext,
} from "@dnd-kit/core";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import { DragDrop } from "@/components/shared/DragDrop";
import PlusIcon from "@/components/shared/icons/plus.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  PanelActionButton,
  PanelIconButton,
} from "@/components/shared/panel/PanelButtons";
import type { UploadSlots } from "@/components/shared/Upload";
import {
  type ChannelState,
  channelActions,
  displayHex,
  editorChip,
  isChannelPainted,
  isDrawnOwnStyle,
  isRowVisible,
  isShownViaRow,
  RGB_UNIT_CHIP_HEX,
  rowInGroup,
  shownHex,
  useChannelState,
} from "@/lib/imaging/channelState";
import {
  groupMembers,
  groupsUsing,
  imageUnits,
  type Member,
  type Unit,
} from "@/lib/imaging/channelUnits";
import {
  channelNameMatchesQuery,
  type ImageChannelChip,
} from "@/lib/imaging/imageChannelOverview";
import type { ChannelGroup, Image } from "@/lib/stores/documentStore";
import {
  type ChannelChipProps,
  type ChannelChipTone,
  type ChipDrag,
  ChipFace,
  DraggableChip,
  toggleChip,
  useChipDrag,
} from "./ChannelChip";
import { ChannelMenu } from "./ChannelMenu";
import { ClampedChips } from "./ClampedChips";
import { type DropTarget, Groups, LineEditor } from "./Groups";
import { ImageEye } from "./ImageEye";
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
function SectionHead(props: {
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
          className={cx(minervaTheme.focusRing, minervaTheme.bare, styles.fold)}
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

/** Drawn: some channel of the image is on screen. */
function isImageDrawn(state: ChannelState, units: Unit[]) {
  return units.some((u) => isChannelPainted(state, u.id));
}

/** A header trash's label, and its action (none disables it). */
type Trash = { label: string; run?: () => void };

function HeaderTrash(props: Trash) {
  return (
    <PanelIconButton
      variant="row"
      title={props.label}
      aria-label={props.label}
      disabled={!props.run}
      onClick={props.run}
    >
      <TrashIcon aria-hidden />
    </PanelIconButton>
  );
}

/** Removes the open group's selected channel, or deletes the group. */
function groupTrash(group?: ChannelGroup, member?: Member): Trash {
  if (!group) return { label: "Select a group or channel to delete" };
  return member
    ? {
        label: `Remove ${member.name} from ${group.name}`,
        run: () => channelActions.removeFromGroup(group.id, member.id),
      }
    : {
        label: `Delete ${group.name}`,
        run: () => channelActions.deleteGroup(group.id),
      };
}

type ImageSelection = { imageId: string; channel: string | null };

/** Deletes the selected image; a channel can't leave its image. */
function imageTrash(
  state: ChannelState,
  sel: ImageSelection | null,
  removeImage: (imageId: string) => void,
): Trash {
  const image = sel && state.images.find((im) => im.id === sel.imageId);
  if (!image) return { label: "Select an image to delete" };
  if (sel.channel) return { label: "Channels can't be removed from an image" };
  const name = state.imageLabels.get(image.id) ?? "Image";
  return { label: `Delete ${name}`, run: () => removeImage(image.id) };
}

/**
 * The author Images tab: channel groups fill the top half of the panel and
 * images the bottom half, each scrolling on its own; either header folds its
 * half away and the other takes the room. With no groups, images fill it. A group line shows its channels by
 * name on one row, an image its channels as tiles on two ("+N" shows all).
 * Each image's eye hides or shows it. A group's "+" turns the image tiles
 * into its add list (`adding`): a click adds or removes a channel, until
 * Done or Escape. A click on a card selects it, and Escape steps back out.
 * Each header's trash deletes what's selected under it.
 */
export function ImagesTab(props: {
  renderUpload: (slots: UploadSlots) => ReactNode;
}) {
  const state = useChannelState();
  const [groupsFolded, setGroupsFolded] = useState(false);
  // The group whose name is being edited (a new one starts so).
  const [renaming, setRenaming] = useState<string | null>(null);
  const [imagesFolded, setImagesFolded] = useState(false);
  // Each image's channel search.
  const [queries, setQueries] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );
  const setQuery = (imageId: string, q: string) =>
    setQueries((m) => new Map(m).set(imageId, q));
  const channelEditing = useAuthorChannelNav();
  const onWarm = (id: string) =>
    void channelEditing?.ensureChannelHistograms?.([id]).catch(() => undefined);
  // The group the image tiles add to, while its "+" is on.
  const [adding, setAdding] = useState<string | null>(null);
  const addingGroup = adding
    ? state.groups.find((g) => g.id === adding)
    : undefined;
  // The open group's selected channel; null selects the group.
  const [selected, setSelected] = useState<string | null>(null);
  const [optimizeMode, setOptimizeMode] = useState(false);
  // Changing the open group resets all three.
  const [seenActive, setSeenActive] = useState(state.activeGroupId);
  if (seenActive !== state.activeGroupId) {
    setSeenActive(state.activeGroupId);
    if (adding) setAdding(null);
    if (optimizeMode) setOptimizeMode(false);
    if (selected) setSelected(null);
  }
  if (adding && !addingGroup) setAdding(null);
  // Only while it's still in the group.
  const group = state.activeGroup;
  const member =
    group && selected
      ? groupMembers(state, group).find((m) => m.id === selected)
      : undefined;
  const [imageSel, setImageSel] = useState<ImageSelection | null>(null);
  const selectImage = (imageId: string, channel: string | null = null) =>
    setImageSel({ imageId, channel });
  // A selected line that went away selects its image.
  if (imageSel?.channel && !isDrawnOwnStyle(state, imageSel.channel)) {
    selectImage(imageSel.imageId);
  }
  // Escape ends adding, then optimizing, then deselects a channel, then an
  // image. The search box's own Escape comes first.
  const firstSearch = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (adding) {
      setImagesFolded(false);
      firstSearch.current?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (adding) return setAdding(null);
      if (optimizeMode) return setOptimizeMode(false);
      setSelected(null);
      setImageSel((sel) =>
        sel?.channel ? { imageId: sel.imageId, channel: null } : null,
      );
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [adding, optimizeMode]);
  const shared: Shared = { state, onWarm, adding, setAdding };
  const showGroups = state.images.length > 0 || state.groups.length > 0;
  const label = (image: Image) => state.imageLabels.get(image.id) ?? "Image";
  const units = new Map(
    state.images.map((im) => [im.id, imageUnits(state, im.id)]),
  );
  const unitsOf = (image: Image) => units.get(image.id) ?? [];
  const tab = props.renderUpload({
    split: {
      dock: !groupsFolded && state.groups.length > 0,
      body: !imagesFolded,
    },
    picking: Boolean(addingGroup),
    bodyClassName: addingGroup ? styles.addingFrame : undefined,
    selectedImageId: imageSel?.imageId ?? null,
    onSelectImage: selectImage,
    dockAfter: showGroups ? (
      <section className={styles.groups} aria-label="Channel groups">
        <SectionHead
          label="Channel groups"
          folded={groupsFolded}
          count={state.groups.length}
          onToggle={() => setGroupsFolded(!groupsFolded)}
        >
          <PanelIconButton
            variant="row"
            title="New group from view"
            aria-label="New group"
            onClick={() => {
              setGroupsFolded(false);
              setRenaming(channelActions.createGroupFromView());
            }}
          >
            <PlusIcon aria-hidden />
          </PanelIconButton>
          <HeaderTrash {...groupTrash(group, member)} />
        </SectionHead>
        {groupsFolded ? null : (
          <Groups
            {...shared}
            renaming={renaming}
            setRenaming={setRenaming}
            selected={member?.id ?? null}
            setSelected={setSelected}
            optimizeMode={optimizeMode}
            setOptimizeMode={setOptimizeMode}
          />
        )}
      </section>
    ) : null,
    bodyBefore: (addImage, removeImage) =>
      state.images.length > 0 ? (
        <>
          <SectionHead
            className={styles.imagesHead}
            label="Images"
            folded={imagesFolded}
            count={state.images.length}
            onToggle={() => setImagesFolded(!imagesFolded)}
          >
            <PanelIconButton
              variant="row"
              title="Add image"
              aria-label="Add image"
              aria-haspopup="dialog"
              onClick={(e) => addImage(e.currentTarget)}
            >
              <PlusIcon aria-hidden />
            </PanelIconButton>
            <HeaderTrash {...imageTrash(state, imageSel, removeImage)} />
          </SectionHead>
          {addingGroup ? (
            <div className={styles.addingBar}>
              <output className={styles.addingText}>
                Adding to <b>{addingGroup.name}</b>
              </output>
              <PanelActionButton onClick={() => setAdding(null)}>
                Done
              </PanelActionButton>
            </div>
          ) : null}
        </>
      ) : null,
    // Its channel search (Escape clears it, or with it empty ends adding),
    // and its eye (in the line's indent).
    renderImageHeaderExtra: (image) => (
      <>
        {unitsOf(image).length > 1 ? (
          <input
            ref={image.id === state.images[0]?.id ? firstSearch : undefined}
            type="search"
            className={cx(minervaTheme.input, styles.imageSearch)}
            placeholder="Search channels"
            aria-label={`Search ${label(image)} channels`}
            value={queries.get(image.id) ?? ""}
            onChange={(e) => setQuery(image.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              e.preventDefault();
              if (e.currentTarget.value) setQuery(image.id, "");
              else setAdding(null);
            }}
          />
        ) : null}
        {addingGroup ? null : (
          <ImageEye
            image={image}
            label={label(image)}
            drawn={isImageDrawn(state, unitsOf(image))}
          />
        )}
      </>
    ),
    renderImageBody: (image) => (
      <ImageChips
        {...shared}
        selected={imageSel?.imageId === image.id ? imageSel.channel : null}
        onSelect={(channel) => selectImage(image.id, channel)}
        addTo={addingGroup}
        units={unitsOf(image)}
        query={queries.get(image.id) ?? ""}
      />
    ),
  });
  return (
    <DragDrop onDrop={dropChip}>
      {tab}
      <DraggedChip />
    </DragDrop>
  );
}

/**
 * Only the open group's chips drag, and only it takes drops. Its line's chip
 * dropped on another of its lines (same image) moves there; dropped outside
 * every group it leaves (fading, in its line and under the cursor,
 * meanwhile). An image's chip dropped on the open group joins it: before the
 * line it's dropped on, else last. A closed group takes nothing.
 */
function dropChip(dragged: Active, over: Over | null) {
  const chip = dragged.data.current as ChipDrag;
  const target = over?.data.current as DropTarget | undefined;
  if (!chip.fromGroupId) {
    if (target?.open) {
      channelActions.addToGroup(
        target.groupId,
        chip.sourceId,
        target.lineOf,
        chip.styleGroupId,
      );
    }
  } else if (!over) {
    channelActions.removeFromGroup(chip.fromGroupId, chip.sourceId);
  } else if (target?.lineOf && target.imageId === chip.imageId) {
    channelActions.moveInGroup(chip.fromGroupId, chip.sourceId, target.lineOf);
  }
}

/**
 * The chip under the cursor. In the body: the sidebar's transform would
 * otherwise offset its fixed position.
 */
function DraggedChip() {
  const { active, over } = useDndContext();
  const chip = active?.data.current as ChipDrag | undefined;
  return createPortal(
    <DragOverlay dropAnimation={null}>
      {chip ? (
        <div
          className={cx(
            styles.draggedChip,
            chip.fromGroupId && !over && styles.leaving,
          )}
        >
          <ChipFace name={chip.name} hex={chip.hex} tone={chip.tone} />
        </div>
      ) : null}
    </DragOverlay>,
    document.body,
  );
}

/**
 * One tile (`imageLooks`, or `addLooks` while adding): its channel, its
 * chip, and dashed when in no group.
 */
type Tile = { unit: Unit; chip: ChannelChipProps; unused: boolean };

/**
 * How an image's channels look. A channel shows its color only while it is
 * on: pale when a group shows it (that group's line has it at full
 * strength), full when shown here in its own style. Off, a member of the
 * selected group is outlined in its color; others are plain (dashed when in
 * no group, while a group is selected). A click hides it however it is
 * shown, or shows it: through the selected group if a member, else in its
 * own style (a line under the image; see `channelActions.toggleFromImage`),
 * then `onShown`. A click never adds a channel to a group: drag it onto the
 * group's line, or use the dashed "+" chip at the end of an open group.
 */
function imageLooks(
  state: ChannelState,
  units: Unit[],
  onShown: (sourceId: string) => void,
): Tile[] {
  const target = state.activeGroup;
  return units.map((u) => {
    const row = rowInGroup(target, u.id);
    const inNoGroup = groupsUsing(state, u).length === 0;
    // A visible row wins over its own style, as in the viewer.
    const viaRow = isShownViaRow(state, u.id);
    const on = viaRow || isDrawnOwnStyle(state, u.id);
    const hex = u.rgb
      ? RGB_UNIT_CHIP_HEX
      : !viaRow
        ? displayHex(state, u.id)
        : row && isRowVisible(state, row.id)
          ? displayHex(state, u.id, row)
          : shownHex(state, u.id);
    const tone: ChannelChipTone = !on
      ? row
        ? "outlined"
        : "neutral"
      : !isChannelPainted(state, u.id)
        ? "outlined"
        : !hex
          ? "unassigned"
          : viaRow
            ? "faded"
            : "on";
    return {
      unit: u,
      unused: Boolean(target) && !row && inNoGroup,
      chip: {
        // Off, a member of the selected group keeps its row's color (outlined).
        hex: on ? hex : row && !u.rgb ? displayHex(state, u.id, row) : "",
        tone,
        ...toggleChip(
          state,
          u,
          on,
          () => channelActions.toggleFromImage(u.id),
          onShown,
        ),
      },
    };
  });
}

/**
 * The same tiles as a group's add list: a member of `group` is filled in its
 * color there with a check, any other channel plain (dashed when in no
 * group). A click adds a channel, or unchecks a member to remove it.
 */
function addLooks(
  state: ChannelState,
  units: Unit[],
  group: ChannelGroup,
): Tile[] {
  return units.map((u) => {
    const row = rowInGroup(group, u.id);
    const hex = !row
      ? ""
      : u.rgb
        ? RGB_UNIT_CHIP_HEX
        : displayHex(state, u.id, row);
    return {
      unit: u,
      unused: groupsUsing(state, u).length === 0,
      chip: {
        name: u.name,
        hex,
        tone: !row ? "neutral" : hex ? "on" : "unassigned",
        pressed: Boolean(row),
        ariaLabel: row
          ? `Remove ${u.name} from ${group.name}`
          : `Add ${u.name} to ${group.name}`,
        blocked: false,
        mark: row ? "added" : "addable",
        onClick: () =>
          row
            ? channelActions.removeFromGroup(group.id, u.id)
            : channelActions.addToGroup(group.id, u.id),
      },
    };
  });
}

/**
 * An image's channels in document order: tiles under its name, two rows
 * until opened ("+N"), or one chip on the name line for a one-channel image.
 * Drag one onto any group line to add it. As a group's add list (`addTo`)
 * all of them show and a click adds or removes one. Under the tiles, a line
 * per channel drawn in its own style (on, but not through a group), as a
 * group's lines are. One a click turns on scrolls into view.
 */
function ImageChips(
  props: Shared & {
    units: Unit[];
    /** Only channels whose names match; all of them show. */
    query: string;
    /** A group whose add list these tiles are (see `addLooks`). */
    addTo?: ChannelGroup;
    /** Its selected channel line. */
    selected: string | null;
    onSelect: (sourceId: string) => void;
  },
) {
  const { state, addTo } = props;
  const inline = props.units.length === 1;
  // Its tiles wrapped to show them all ("+N").
  const [open, setOpen] = useState(false);
  // The channel a click just turned on: its new line scrolls into view.
  const [shownNow, setShownNow] = useState<string | null>(null);
  const onShown = (sourceId: string) => {
    props.onWarm(sourceId);
    setShownNow(sourceId);
  };
  const q = props.query.trim();
  const matching = props.units.filter((u) =>
    channelNameMatchesQuery(u.name, q),
  );
  const tiles = addTo
    ? addLooks(state, matching, addTo)
    : imageLooks(state, matching, onShown);
  const own = imageLooks(
    state,
    props.units.filter((u) => !u.rgb && isDrawnOwnStyle(state, u.id)),
    onShown,
  );
  const linesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!shownNow) return;
    const i = own.findIndex((t) => t.unit.id === shownNow);
    if (i >= 0) {
      linesRef.current?.children[i]?.scrollIntoView({ block: "nearest" });
    }
    setShownNow(null);
  });
  const chip = (t: Tile, className?: string) => (
    <DraggableChip
      key={t.unit.key}
      sourceId={t.unit.id}
      draggable={Boolean(state.activeGroup)}
      className={className}
      {...t.chip}
    />
  );
  return (
    <>
      <ClampedChips
        rows={inline ? 1 : 2}
        open={open || Boolean(q) || Boolean(addTo)}
        onOpen={() => setOpen(true)}
        onClose={q || addTo ? undefined : () => setOpen(false)}
        sig={tiles.map((t) => t.unit.key).join()}
        className={cx(
          styles.imageBody,
          inline ? styles.imageBodyInline : styles.tiles,
        )}
      >
        {q && tiles.length === 0 ? (
          <div data-aux="" className={styles.noMatch}>
            No matches.
          </div>
        ) : null}
        {tiles.map((t) => chip(t, cx(t.unused && styles.unused)))}
      </ClampedChips>
      {own.length > 0 ? (
        <div ref={linesRef} className={cx(styles.chLines, styles.imageLines)}>
          {own.map((t) => {
            const editing = editorChip(state, t.unit.id);
            return editing ? (
              <OwnLine
                key={`${t.unit.key}:${editing.key}`}
                state={state}
                tile={t}
                editing={editing}
                selected={props.selected === t.unit.id}
                onSelect={() => props.onSelect(t.unit.id)}
              />
            ) : null;
          })}
        </div>
      ) : null}
    </>
  );
}

/** An image's own-style channel line; with a group open, it drags into it. */
function OwnLine(props: {
  state: ChannelState;
  tile: Tile;
  /** Its editor's chip. */
  editing: ImageChannelChip;
  selected: boolean;
  onSelect: () => void;
}) {
  const { state, tile: t } = props;
  const drag = useChipDrag({
    sourceId: t.unit.id,
    name: t.chip.name,
    hex: t.chip.hex,
    tone: t.chip.tone,
    draggable: Boolean(state.activeGroup),
  });
  return (
    <LineEditor
      editing={props.editing}
      chip={t.chip}
      selected={props.selected}
      onSelect={props.onSelect}
      actions={<ChannelMenu chip={props.editing} state={state} />}
      grip={
        drag && { title: "Drag into the open group", listeners: drag.listeners }
      }
      drag={drag}
    />
  );
}
