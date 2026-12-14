/**
 * Color tools for the Images tab: per-group locks and color names, Optimize
 * colors, and Reset to auto limits. This state is session-only.
 */
import { useSyncExternalStore } from "react";
import { isImageChannel, isRgbDisplayChannel } from "@/lib/imaging/channelKind";
import type { ColorName } from "@/lib/imaging/colorHints";
import { ensureGmm } from "@/lib/imaging/gmmScheduler";
import {
  isGroupEligibleForPsudoOptimize,
  optimizeChannelGroupWithLocks,
  seedRgbForGroupChannelIndex,
  setStackPalettePendingMany,
} from "@/lib/imaging/psudoPalette";
import { useAppStore } from "@/lib/stores/appStore";
import type {
  Channel,
  ChannelGroup,
  ChannelGroupChannel,
} from "@/lib/stores/documentStore";
import {
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import {
  applyGroupChannelRange,
  patchSourceChannelOnImages,
} from "@/lib/stores/storeUtils";

type ColorHint = { name: ColorName; missed?: boolean };

type ToolState = {
  /** Locked row ids, per group. */
  locks: ReadonlyMap<string, ReadonlySet<string>>;
  /** Each named row's color name (`missed` by the last run), per group. */
  hints: ReadonlyMap<string, ReadonlyMap<string, ColorHint>>;
  /** Groups being recolored. */
  optimizing: ReadonlySet<string>;
};

/** Groups with rows added while they were being recolored. */
const rerun = new Set<string>();

let tools: ToolState = {
  locks: new Map(),
  hints: new Map(),
  optimizing: new Set(),
};
const listeners = new Set<() => void>();

function update(patch: Partial<ToolState>) {
  tools = { ...tools, ...patch };
  for (const l of listeners) l();
}

function withId(set: ReadonlySet<string>, id: string, on: boolean) {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
}

export function useColorTools(): ToolState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => tools,
    () => tools,
  );
}

const NO_LOCKS: ReadonlySet<string> = new Set();

/** A group's locked rows (rows since removed drop out). */
export function lockedRows(group: ChannelGroup): ReadonlySet<string> {
  const set = tools.locks.get(group.id);
  if (!set) return NO_LOCKS;
  return new Set(group.channels.map((gc) => gc.id).filter((id) => set.has(id)));
}

/** Whether a row's color is locked (row ids are unique across groups). */
export function isRowLocked(rowId: string): boolean {
  for (const set of tools.locks.values()) if (set.has(rowId)) return true;
  return false;
}

/**
 * A color picked by hand: Optimize colors keeps it. Locking or unlocking
 * drops a row's name.
 */
export function lockRow(groupId: string, rowId: string, on = true) {
  setRow(groupId, rowId, on);
}

/** A color to aim for: drops the row's lock and any picked preview. */
export function setHint(groupId: string, rowId: string, name: ColorName) {
  useAppStore.getState().clearChannelRendering();
  setRow(groupId, rowId, false, name);
}

/** Locked, named, or neither: never both. */
function setRow(
  groupId: string,
  rowId: string,
  lock: boolean,
  name?: ColorName,
) {
  const locked = Boolean(tools.locks.get(groupId)?.has(rowId));
  if (locked === lock && tools.hints.get(groupId)?.get(rowId)?.name === name)
    return;
  const locks = new Map(tools.locks);
  const set = withId(locks.get(groupId) ?? NO_LOCKS, rowId, lock);
  if (set.size) locks.set(groupId, set);
  else locks.delete(groupId);
  const hints = new Map(tools.hints.get(groupId));
  if (name) hints.set(rowId, { name });
  else hints.delete(rowId);
  update({ locks, hints: new Map(tools.hints).set(groupId, hints) });
}

function sourceChannels(): Channel[] {
  return flattenImageChannelsInDocumentOrder(
    useDocumentStore.getState().images,
  );
}

/** The rows Optimize colors recolors: intensity channels, not H&E or masks. */
export function recolorableRows(
  group: ChannelGroup,
  channels: Channel[],
): ChannelGroupChannel[] {
  return group.channels.filter((gc) => {
    const sc = findSourceChannel(channels, gc.channelId);
    return Boolean(
      sc &&
        isImageChannel(sc) &&
        sc.samples !== 3 &&
        !isRgbDisplayChannel(sc, channels),
    );
  });
}

/** Optimize colors needs two colors of one draw mode to tell apart. */
export const OPTIMIZE_NEEDS =
  "Needs two fluorescence channels, two IHC stains, or a stain over H&E";

export function canOptimize(group: ChannelGroup, channels: Channel[]): boolean {
  return isGroupEligibleForPsudoOptimize(group, channels);
}

/** Channels whose swatches wait on the optimizer: recolorable, not locked. */
function pendingIds(
  group: ChannelGroup,
  channels: Channel[],
  locked: ReadonlySet<string>,
): string[] {
  return recolorableRows(group, channels)
    .filter((gc) => !locked.has(gc.id))
    .map((gc) => gc.channelId);
}

/**
 * A row's color while it waits for an optimized one (marked `awaitingColor`):
 * black, which adds nothing to the image, shown as no color. Stored, so it
 * survives undo and reload; the next recolor of its group fills it in. Any
 * other color written to it ends the wait; a row set to black by hand is just
 * black.
 */
export const AWAITING_COLOR = { r: 0, g: 0, b: 0 };

export function isAwaitingColor(row: ChannelGroupChannel) {
  const { r, g, b } = row.color;
  return row.awaitingColor === true && !r && !g && !b;
}

/**
 * Commit groups without an undo step of their own: colors filled in for
 * rows just added belong to that add's step.
 */
function setGroupsInLastStep(groups: ChannelGroup[]) {
  const history = useDocumentStore.temporal.getState();
  history.pause();
  try {
    useDocumentStore.getState().setChannelGroups(groups);
  } finally {
    history.resume();
  }
}

/** `groupId`'s rows still waiting for a color (of `only`, if given) get seed colors. */
function withSeeds(
  groups: ChannelGroup[],
  groupId: string,
  only?: ReadonlySet<string>,
): ChannelGroup[] {
  return groups.map((g) =>
    g.id !== groupId
      ? g
      : {
          ...g,
          channels: g.channels.map((gc, i) =>
            isAwaitingColor(gc) && (!only || only.has(gc.id))
              ? {
                  ...gc,
                  color: seedRgbForGroupChannelIndex(i),
                  awaitingColor: undefined,
                }
              : gc,
          ),
        },
  );
}

/** A group's rows still waiting for a color get seed colors, so they draw. */
function seedAwaitingRows(groupId: string) {
  const groups = useDocumentStore.getState().channelGroups;
  const group = groups.find((g) => g.id === groupId);
  if (!group?.channels.some(isAwaitingColor)) return;
  setGroupsInLastStep(withSeeds(groups, groupId));
}

/**
 * Recolor a group's channels so they stay distinct, keeping `locked` rows
 * (default: the group's locks) as they are.
 */
export async function optimizeGroupColors(
  groupId: string,
  locked?: ReadonlySet<string>,
) {
  // Rows added meanwhile get colors once this run is done. (Optimize colors
  // itself can't start while one runs.)
  if (tools.optimizing.has(groupId)) {
    rerun.add(groupId);
    return;
  }
  const group = useDocumentStore
    .getState()
    .channelGroups.find((g) => g.id === groupId);
  if (!group) return;
  const channels = sourceChannels();
  if (!canOptimize(group, channels)) return seedAwaitingRows(groupId);
  const keep = locked ?? lockedRows(group);
  const pending = pendingIds(group, channels, keep);
  const names = new Map(
    [...(tools.hints.get(groupId) ?? [])]
      .filter(([id]) => !keep.has(id))
      .map(([id, h]) => [id, h.name]),
  );
  update({ optimizing: withId(tools.optimizing, groupId, true) });
  setStackPalettePendingMany(pending, true);
  useAppStore.getState().clearChannelRendering();
  try {
    const { colors, missed } = await optimizeChannelGroupWithLocks(
      group,
      keep,
      names,
    );
    // Only the names this run aimed at (still the row's) are met or missed.
    if (names.size) {
      const marked = new Map(tools.hints.get(groupId));
      for (const [id, name] of names) {
        if (marked.get(id)?.name !== name) continue;
        marked.set(id, { name, missed: missed.has(id) });
      }
      update({ hints: new Map(tools.hints).set(groupId, marked) });
    }
    // By row id: rows may have come or gone while it ran. Rows locked or
    // recolored meanwhile keep their color (the H&E fit can take seconds).
    const before = new Map(group.channels.map((gc) => [gc.id, gc.color]));
    const byRow = new Map(group.channels.map((gc, i) => [gc.id, colors[i]]));
    const lockedNow = lockedRows(group);
    const recolored = (gc: ChannelGroupChannel) => {
      const was = before.get(gc.id);
      return (
        was?.r !== gc.color.r || was?.g !== gc.color.g || was?.b !== gc.color.b
      );
    };
    // Rows of a draw mode with nothing to tell apart (one fluorescence
    // channel beside stains) aren't optimized: waiting ones get seeds.
    const next = withSeeds(
      useDocumentStore.getState().channelGroups.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              channels: g.channels.map((gc) => {
                const c = byRow.get(gc.id);
                return !c ||
                  keep.has(gc.id) ||
                  lockedNow.has(gc.id) ||
                  recolored(gc)
                  ? gc
                  : {
                      ...gc,
                      color: { r: c.r, g: c.g, b: c.b },
                      awaitingColor: undefined,
                    };
              }),
            },
      ),
      groupId,
      new Set(before.keys()),
    );
    // Filling in rows just added completes their add; otherwise a recolor
    // is its own undo step.
    if (group.channels.some(isAwaitingColor)) {
      setGroupsInLastStep(next);
    } else {
      useDocumentStore.getState().setChannelGroups(next);
    }
  } catch {
    seedAwaitingRows(groupId);
  } finally {
    setStackPalettePendingMany(pending, false);
    update({ optimizing: withId(tools.optimizing, groupId, false) });
  }
  if (rerun.delete(groupId)) colorAwaitingRows(groupId);
}

/**
 * Fill in a group's rows waiting for a color (`AWAITING_COLOR`) with
 * optimized ones; its other rows keep theirs.
 */
export function colorAwaitingRows(groupId: string) {
  const group = useDocumentStore
    .getState()
    .channelGroups.find((g) => g.id === groupId);
  if (!group?.channels.some(isAwaitingColor)) return;
  const keep = new Set(lockedRows(group));
  for (const gc of group.channels) {
    if (!isAwaitingColor(gc)) keep.add(gc.id);
  }
  void optimizeGroupColors(groupId, keep);
}

/**
 * Set the style being edited back to the channel's fitted contrast: a
 * group's row, or (none) the channel's own style. A channel not fitted yet
 * (rows loaded with a story skip the automatic fit) is fitted first.
 */
export async function resetContrastToAuto(
  sourceId: string,
  row?: { groupId: string; rowId: string },
) {
  const fit =
    findSourceChannel(sourceChannels(), sourceId)?.gmmContrastLimits ??
    (await ensureGmm([sourceId])).get(sourceId);
  if (!fit || !(fit.upper > fit.lower)) return;
  writeContrastRange(row ?? { sourceId }, fit.lower, fit.upper);
}

/**
 * Write contrast limits: a group's row, or a channel's own style (its fitted
 * range stays, for Reset to auto limits). Ends any in-flight drag preview.
 */
export function writeContrastRange(
  target: { groupId: string; rowId: string } | { sourceId: string },
  lower: number,
  upper: number,
) {
  // Read at write time: a drag's closures can be stale by then.
  const doc = useDocumentStore.getState();
  if ("rowId" in target) {
    doc.setChannelGroups(
      applyGroupChannelRange(doc.channelGroups, {
        LowerRange: lower,
        UpperRange: upper,
        group_uuid: target.groupId,
        channel_uuid: target.rowId,
      }),
    );
  } else {
    doc.setImages(
      patchSourceChannelOnImages(doc.images, target.sourceId, {
        lowerLimit: lower,
        upperLimit: upper,
      }),
    );
  }
  useAppStore.getState().clearChannelRendering();
}
