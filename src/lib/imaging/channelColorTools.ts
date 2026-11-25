/**
 * Color tools for the Images tab: per-group color locks, Optimize colors
 * (recolor a group's unlocked channels so they stay distinct) and Reset to
 * auto limits (the channel's fitted range). Locks and busy state are
 * session-only.
 */
import { useSyncExternalStore } from "react";
import { isImageChannel, isRgbDisplayChannel } from "@/lib/imaging/channelKind";
import { ensureGmm } from "@/lib/imaging/gmmScheduler";
import {
  applyOptimizedColorsToChannelGroup,
  optimizeChannelGroupWithLocks,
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

type ToolState = {
  /** Locked row ids, per group. */
  locks: ReadonlyMap<string, ReadonlySet<string>>;
  /** Groups being recolored. */
  optimizing: ReadonlySet<string>;
};

let tools: ToolState = {
  locks: new Map(),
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

export function toggleLock(groupId: string, rowId: string) {
  setLock(groupId, rowId, !tools.locks.get(groupId)?.has(rowId));
}

/** A color picked by hand: Optimize colors keeps it. */
export function lockRow(groupId: string, rowId: string) {
  setLock(groupId, rowId, true);
}

function setLock(groupId: string, rowId: string, on: boolean) {
  if (Boolean(tools.locks.get(groupId)?.has(rowId)) === on) return;
  const locks = new Map(tools.locks);
  const set = withId(locks.get(groupId) ?? NO_LOCKS, rowId, on);
  if (set.size) locks.set(groupId, set);
  else locks.delete(groupId);
  update({ locks });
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

/** Optimize colors needs two rows to tell apart. */
export const OPTIMIZE_NEEDS = "Needs at least two image channels";

export function canOptimize(group: ChannelGroup, channels: Channel[]): boolean {
  return recolorableRows(group, channels).length >= 2;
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
 * Recolor a group's channels so they stay distinct, keeping `locked` rows
 * (default: the group's locks) as they are. One undo step.
 */
export async function optimizeGroupColors(
  groupId: string,
  locked?: ReadonlySet<string>,
) {
  if (tools.optimizing.has(groupId)) return;
  const group = useDocumentStore
    .getState()
    .channelGroups.find((g) => g.id === groupId);
  const channels = sourceChannels();
  if (!group || !canOptimize(group, channels)) return;
  const keep = locked ?? lockedRows(group);
  const pending = pendingIds(group, channels, keep);
  update({ optimizing: withId(tools.optimizing, groupId, true) });
  setStackPalettePendingMany(pending, true);
  useAppStore.getState().clearChannelRendering();
  try {
    const colors = await optimizeChannelGroupWithLocks(group, channels, keep);
    const doc = useDocumentStore.getState();
    doc.setChannelGroups(
      applyOptimizedColorsToChannelGroup(doc.channelGroups, groupId, colors, {
        lockedChannelRowIds: keep,
      }),
    );
  } catch {
    // Colors stay as they were.
  } finally {
    setStackPalettePendingMany(pending, false);
    update({ optimizing: withId(tools.optimizing, groupId, false) });
  }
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
