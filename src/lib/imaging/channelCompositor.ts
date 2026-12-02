import type {
  Channel,
  ChannelGroup,
  ChannelGroupChannel,
} from "@/lib/stores/documentStore";
import {
  DEFAULT_VISIBLE_INTENSITY_CHANNELS,
  isImageChannel,
  isMaskChannel,
  isRgbDisplayChannel,
  isRgbDisplaySource,
  MAX_VIV_INTENSITY_CHANNELS,
} from "./channelKind";

/** Stack (All Channels) eye — layer overlay for ungrouped channels. */
export function isStackVisible(
  stackVisibilities: Record<string, boolean>,
  sourceChannelId: string,
): boolean {
  return stackVisibilities[sourceChannelId] !== false;
}

const OWN_PREFIX = "own:";

/**
 * A grouped channel shown on its own, outside its groups, in its own color
 * (the author Images tab's channel lists do this). It is marked in the stack
 * map under this key, so it travels wherever stack visibility does; showing a
 * group clears every mark. Ungrouped channels use their plain stack entry.
 */
export function ownStyleKey(sourceId: string): string {
  return `${OWN_PREFIX}${sourceId}`;
}

export function isOwnStyleShown(
  stackVisibilities: Record<string, boolean>,
  sourceId: string,
): boolean {
  return stackVisibilities[ownStyleKey(sourceId)] === true;
}

/** Per group-row eye. */
export function isGroupRowVisible(
  groupRowVisibilities: Record<string, boolean>,
  rowId: string,
): boolean {
  return groupRowVisibilities[rowId] !== false;
}

export type CompositedIntensityLayer = {
  sc: Channel;
  /** When set, use group row color/limits; when null, use source (stack overlay). */
  gc: ChannelGroupChannel | null;
};

/** True when any group-row eye for this source is on. */
function isDisplayedViaGroupRow(
  sourceId: string,
  channelGroups: readonly ChannelGroup[],
  groupRowVisibilities: Record<string, boolean>,
): boolean {
  return channelGroups.some((g) =>
    g.channels.some(
      (gc) =>
        gc.channelId === sourceId &&
        isGroupRowVisible(groupRowVisibilities, gc.id),
    ),
  );
}

/** Viv draws one layer per source; turning a row on hides other memberships. */
export function withGroupRowVisible(
  prev: Record<string, boolean>,
  channelGroups: readonly ChannelGroup[],
  rowId: string,
  visible: boolean,
): Record<string, boolean> {
  const next = { ...prev, [rowId]: visible };
  if (!visible) return next;
  let sourceId: string | undefined;
  for (const group of channelGroups) {
    const row = group.channels.find((gc) => gc.id === rowId);
    if (row) {
      sourceId = row.channelId;
      break;
    }
  }
  if (!sourceId) return next;
  for (const group of channelGroups) {
    for (const gc of group.channels) {
      if (gc.channelId === sourceId && gc.id !== rowId) next[gc.id] = false;
    }
  }
  return next;
}

type CompositedLayersArgs = {
  onLoader: Channel[];
  activeGroup: ChannelGroup | undefined;
  channelGroups?: readonly ChannelGroup[];
  stackVisibilities: Record<string, boolean>;
  groupRowVisibilities: Record<string, boolean>;
  requireColor?: boolean;
};

function sourceIdsInAnyGroup(
  channelGroups: readonly ChannelGroup[],
): Set<string> {
  return new Set(
    channelGroups.flatMap((g) => g.channels.map((gc) => gc.channelId)),
  );
}

export function sourceChannelInAnyGroup(
  channelGroups: ChannelGroup[],
  sourceId: string,
): boolean {
  return sourceIdsInAnyGroup(channelGroups).has(sourceId);
}

/**
 * Every channel in `group` on, every other source channel and group row off
 * (and no channel shown in its own style).
 */
export function visibilitiesShowingOnlyGroup(args: {
  group: ChannelGroup;
  channelGroups: readonly ChannelGroup[];
  sourceChannels: readonly Channel[];
  stackVisibilities: Record<string, boolean>;
}): {
  channelVisibilities: Record<string, boolean>;
  channelGroupRowVisibilities: Record<string, boolean>;
} {
  const memberIds = new Set(args.group.channels.map((gc) => gc.channelId));
  const channelVisibilities = { ...args.stackVisibilities };
  for (const sc of args.sourceChannels) {
    channelVisibilities[sc.id] = memberIds.has(sc.id);
    delete channelVisibilities[ownStyleKey(sc.id)];
  }
  const channelGroupRowVisibilities: Record<string, boolean> = {};
  for (const group of args.channelGroups) {
    const on = group.id === args.group.id;
    for (const gc of group.channels) channelGroupRowVisibilities[gc.id] = on;
  }
  return { channelVisibilities, channelGroupRowVisibilities };
}

/** Flip every RGB / H&E plane of one image together. */
export function visibilitiesForRgbUnit(args: {
  rgbChannels: readonly Channel[];
  channelGroups: readonly ChannelGroup[];
  groupRowVisibilities: Record<string, boolean>;
  stackVisibilities: Record<string, boolean>;
  visible: boolean;
  groupId?: string;
}): {
  channelGroupRowVisibilities: Record<string, boolean>;
  channelVisibilities: Record<string, boolean>;
} {
  const ids = new Set(args.rgbChannels.filter(isImageChannel).map((c) => c.id));
  const channelGroupRowVisibilities = { ...args.groupRowVisibilities };
  for (const group of args.channelGroups) {
    if (args.groupId && group.id !== args.groupId) continue;
    for (const gc of group.channels) {
      if (ids.has(gc.channelId)) {
        channelGroupRowVisibilities[gc.id] = args.visible;
      }
    }
  }
  const channelVisibilities = { ...args.stackVisibilities };
  if (!args.groupId) {
    for (const id of ids) channelVisibilities[id] = args.visible;
  }
  return { channelGroupRowVisibilities, channelVisibilities };
}

/**
 * Show / hide one channel-legend row: RGB / H&E planes move together (within
 * the row's group), a group row hides the source's other memberships, an
 * ungrouped source edits the stack. Returns only the maps that change.
 */
export function visibilitiesForLegendRow(args: {
  sourceChannels: Channel[];
  channelGroups: readonly ChannelGroup[];
  stackVisibilities: Record<string, boolean>;
  groupRowVisibilities: Record<string, boolean>;
  sourceId: string;
  /** Group row id when the row belongs to a channel group. */
  rowId?: string;
  visible: boolean;
}): {
  channelVisibilities?: Record<string, boolean>;
  channelGroupRowVisibilities?: Record<string, boolean>;
} {
  const { sourceChannels, channelGroups, sourceId, rowId, visible } = args;
  const sc = sourceChannels.find((c) => c.id === sourceId);
  if (sc && isRgbDisplayChannel(sc, sourceChannels)) {
    return visibilitiesForRgbUnit({
      rgbChannels: sourceChannels.filter(
        (c) => c.imageId === sc.imageId && isImageChannel(c),
      ),
      channelGroups,
      groupRowVisibilities: args.groupRowVisibilities,
      stackVisibilities: args.stackVisibilities,
      visible,
      groupId: rowId
        ? channelGroups.find((g) => g.channels.some((gc) => gc.id === rowId))
            ?.id
        : undefined,
    });
  }
  if (rowId) {
    return {
      channelGroupRowVisibilities: withGroupRowVisible(
        args.groupRowVisibilities,
        channelGroups,
        rowId,
        visible,
      ),
    };
  }
  const stack =
    Object.keys(args.stackVisibilities).length > 0
      ? args.stackVisibilities
      : applyStackVisibilities(
          sourceChannels,
          {},
          { kind: "fresh" },
          channelGroups.length > 0,
        );
  return { channelVisibilities: { ...stack, [sourceId]: visible } };
}

/**
 * Every group's visible rows may paint. The active group is first so its
 * color wins when the same source is showing in more than one group.
 */
function groupsOnView(
  activeGroup: ChannelGroup | undefined,
  channelGroups: readonly ChannelGroup[],
): readonly ChannelGroup[] {
  if (!activeGroup) return channelGroups;
  return [activeGroup, ...channelGroups.filter((g) => g.id !== activeGroup.id)];
}

/** Intensity layers sent to Viv. Visible rows from every group; active group color wins ties. */
export function buildCompositedIntensityLayers(
  args: CompositedLayersArgs,
): CompositedIntensityLayer[] {
  const {
    onLoader,
    activeGroup,
    channelGroups = [],
    stackVisibilities,
    groupRowVisibilities,
    requireColor = true,
  } = args;

  const viewGroups = groupsOnView(activeGroup, channelGroups);
  const groupedIds = sourceIdsInAnyGroup(channelGroups);
  const rgbSource = isRgbDisplaySource(onLoader);

  if (rgbSource) {
    const intensity = onLoader.filter(isImageChannel);
    const unitOn = intensity.every((sc) =>
      groupedIds.has(sc.id)
        ? isDisplayedViaGroupRow(sc.id, viewGroups, groupRowVisibilities) ||
          isOwnStyleShown(stackVisibilities, sc.id)
        : isStackVisible(stackVisibilities, sc.id),
    );
    if (!unitOn) return [];
    return intensity.map((sc) => {
      let gc: ChannelGroupChannel | null = null;
      for (const group of viewGroups) {
        const row = group.channels.find(
          (r) =>
            r.channelId === sc.id &&
            isGroupRowVisible(groupRowVisibilities, r.id),
        );
        if (row) {
          gc = row;
          break;
        }
      }
      return { sc, gc };
    });
  }

  if (channelGroups.length === 0) {
    const layers = onLoader.filter((sc) =>
      isStackVisible(stackVisibilities, sc.id),
    );
    return layers
      .filter((sc) => !(requireColor && sc.samples !== 3 && !sc.color))
      .map((sc) => ({ sc, gc: null }));
  }

  const ordered: CompositedIntensityLayer[] = [];
  const usedSourceIds = new Set<string>();

  for (const group of viewGroups) {
    for (const gc of group.channels) {
      if (!isGroupRowVisible(groupRowVisibilities, gc.id)) continue;
      const sc = onLoader.find((c) => c.id === gc.channelId);
      if (!sc || usedSourceIds.has(sc.id)) continue;
      usedSourceIds.add(sc.id);
      ordered.push({ sc, gc });
    }
  }

  // Then ungrouped channels by their eye, and grouped ones shown in their
  // own style (a visible row above wins).
  for (const sc of onLoader) {
    if (usedSourceIds.has(sc.id)) continue;
    const on = groupedIds.has(sc.id)
      ? isOwnStyleShown(stackVisibilities, sc.id)
      : isStackVisible(stackVisibilities, sc.id);
    if (!on) continue;
    if (requireColor && sc.samples !== 3 && !sc.color) continue;
    usedSourceIds.add(sc.id);
    ordered.push({ sc, gc: null });
  }

  return ordered;
}

export type VivIntensityCapVis = {
  channels: readonly Channel[];
  activeGroup: ChannelGroup | undefined;
  channelGroups: readonly ChannelGroup[];
  stackVisibilities: Record<string, boolean>;
  groupRowVisibilities: Record<string, boolean>;
};

function compositedForImage(
  imageId: string,
  vis: VivIntensityCapVis,
  requireColor = false,
) {
  return buildCompositedIntensityLayers({
    onLoader: vis.channels.filter(
      (sc) => sc.imageId === imageId && isImageChannel(sc),
    ),
    activeGroup: vis.activeGroup,
    channelGroups: vis.channelGroups,
    stackVisibilities: vis.stackVisibilities,
    groupRowVisibilities: vis.groupRowVisibilities,
    requireColor,
  });
}

/** True when this image's composite would exceed the Viv shader cap. */
export function vivIntensityCapExceeded(
  imageId: string,
  vis: VivIntensityCapVis,
): boolean {
  return compositedForImage(imageId, vis).length > MAX_VIV_INTENSITY_CHANNELS;
}

/** Intensity layers the viewer paints for one image (same call as `toSettings`). */
export function paintedIntensityLayers(
  imageId: string,
  vis: VivIntensityCapVis,
): CompositedIntensityLayer[] {
  return compositedForImage(imageId, vis, true).slice(
    0,
    MAX_VIV_INTENSITY_CHANNELS,
  );
}

export function isMaskSourceRendered(args: {
  sc: Channel;
  channelGroups?: ChannelGroup[];
  stackVisibilities: Record<string, boolean>;
  groupRowVisibilities: Record<string, boolean>;
}): boolean {
  const {
    sc,
    channelGroups = [],
    stackVisibilities,
    groupRowVisibilities,
  } = args;
  return (
    isDisplayedViaGroupRow(sc.id, channelGroups, groupRowVisibilities) ||
    (!sourceChannelInAnyGroup(channelGroups, sc.id) &&
      isStackVisible(stackVisibilities, sc.id))
  );
}

export type VisibilityTransition =
  | { kind: "fresh" }
  | { kind: "appendMask"; newChannelIds: readonly string[] }
  | {
      kind: "appendIntensity";
      newChannelIds: readonly string[];
      newGroupRowIds: readonly string[];
    }
  | { kind: "remove" }
  | { kind: "sync" };

export function diffChannelIds(
  before: readonly Channel[],
  after: readonly Channel[],
): string[] {
  const beforeIds = new Set(before.map((sc) => sc.id));
  return after.filter((sc) => !beforeIds.has(sc.id)).map((sc) => sc.id);
}

export function diffGroupRowIds(
  before: readonly ChannelGroup[],
  after: readonly ChannelGroup[],
): string[] {
  const beforeIds = new Set(
    before.flatMap((g) => g.channels.map((gc) => gc.id)),
  );
  return after
    .flatMap((g) => g.channels.map((gc) => gc.id))
    .filter((id) => !beforeIds.has(id));
}

function preservedStackVisibilities(
  sourceChannels: Channel[],
  prev: Record<string, boolean>,
): Record<string, boolean> {
  const sourceIds = new Set(sourceChannels.map((sc) => sc.id));
  const out: Record<string, boolean> = {};
  for (const [key, visible] of Object.entries(prev)) {
    const id = key.startsWith(OWN_PREFIX) ? key.slice(OWN_PREFIX.length) : key;
    if (sourceIds.has(id)) out[key] = visible;
  }
  return out;
}

/**
 * What's on when a story opens with no visibility yet. Without groups, the
 * first few intensity channels; with groups, those draw what's on screen
 * and every intensity channel starts off (an ungrouped one on by default
 * would count as shown, yet without a color it isn't drawn).
 */
function freshStackDefaults(
  sourceChannels: Channel[],
  hasGroups: boolean,
): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  let intensitySeen = 0;
  for (const sc of sourceChannels) {
    if (isMaskChannel(sc)) {
      out[sc.id] = true;
      continue;
    }
    if (isImageChannel(sc)) {
      const show =
        !hasGroups && intensitySeen < DEFAULT_VISIBLE_INTENSITY_CHANNELS;
      out[sc.id] = show;
      if (show) intensitySeen++;
      continue;
    }
    out[sc.id] = true;
  }
  return out;
}

/** Apply explicit stack (All Channels) visibility for import / remove / sync. */
export function applyStackVisibilities(
  sourceChannels: Channel[],
  prev: Record<string, boolean>,
  transition: VisibilityTransition,
  /** Whether the document has channel groups (see `freshStackDefaults`). */
  hasGroups: boolean,
): Record<string, boolean> {
  switch (transition.kind) {
    case "fresh":
      return freshStackDefaults(sourceChannels, hasGroups);
    case "remove":
      return preservedStackVisibilities(sourceChannels, prev);
    case "appendMask": {
      const out = preservedStackVisibilities(sourceChannels, prev);
      const newIds = new Set(transition.newChannelIds);
      for (const sc of sourceChannels) {
        if (newIds.has(sc.id) && isMaskChannel(sc)) out[sc.id] = true;
      }
      return out;
    }
    case "appendIntensity": {
      const out = preservedStackVisibilities(sourceChannels, prev);
      const newIds = new Set(transition.newChannelIds);
      for (const sc of sourceChannels) {
        if (newIds.has(sc.id)) out[sc.id] = false;
      }
      return out;
    }
    case "sync": {
      // Visibility is session-only. A restored document can inherit a non-empty
      // map containing only ids from the previously open story.
      if (!sourceChannels.some((sc) => prev[sc.id] !== undefined)) {
        return freshStackDefaults(sourceChannels, hasGroups);
      }
      const out = preservedStackVisibilities(sourceChannels, prev);
      for (const sc of sourceChannels) {
        if (out[sc.id] !== undefined) continue;
        out[sc.id] = isMaskChannel(sc);
      }
      return out;
    }
  }
}

/**
 * Apply explicit group-row visibility for import / remove / sync. Every group
 * with a visible row paints, so a row new to a known map shows only in a
 * group already showing one, or in `activeGroupId` (the group being edited).
 */
export function applyGroupRowVisibilities(
  channelGroups: ChannelGroup[],
  prev: Record<string, boolean>,
  transition: VisibilityTransition,
  activeGroupId?: string | null,
): Record<string, boolean> {
  const rowIds = new Set(
    channelGroups.flatMap((g) => g.channels.map((gc) => gc.id)),
  );

  const out: Record<string, boolean> = {};
  for (const [id, visible] of Object.entries(prev)) {
    if (rowIds.has(id)) out[id] = visible;
  }
  if (transition.kind === "remove") return out;

  const newRowIds =
    transition.kind === "appendIntensity"
      ? new Set(transition.newGroupRowIds)
      : null;
  const inherited = Object.keys(out).length > 0;
  // A fresh map shows the first group only.
  const showing = new Set(
    inherited
      ? channelGroups
          .filter(
            (g) =>
              g.id === activeGroupId || g.channels.some((gc) => out[gc.id]),
          )
          .map((g) => g.id)
      : channelGroups.slice(0, 1).map((g) => g.id),
  );

  for (const group of channelGroups) {
    for (const gc of group.channels) {
      if (out[gc.id] !== undefined) continue;
      out[gc.id] = !newRowIds?.has(gc.id) && showing.has(group.id);
    }
  }
  return out;
}

/** Empty session map → first-group / import defaults. A written map is kept. */
function visibilityKindForMap(
  map: Record<string, boolean>,
): VisibilityTransition {
  return Object.keys(map).length === 0 ? { kind: "fresh" } : { kind: "sync" };
}

export function applyVisibilityTransition(
  sourceChannels: Channel[],
  channelGroups: ChannelGroup[],
  stackVisibilities: Record<string, boolean>,
  groupRowVisibilities: Record<string, boolean>,
  transition: VisibilityTransition,
  /** Rows new to its group show; see {@link applyGroupRowVisibilities}. */
  activeGroupId?: string | null,
) {
  const useStored = transition.kind === "fresh" || transition.kind === "sync";
  const channelVisibilities = applyStackVisibilities(
    sourceChannels,
    stackVisibilities,
    useStored ? visibilityKindForMap(stackVisibilities) : transition,
    channelGroups.length > 0,
  );
  return {
    channelVisibilities,
    channelGroupRowVisibilities: applyGroupRowVisibilities(
      channelGroups,
      groupRowVisibilities,
      transition,
      activeGroupId,
    ),
  };
}
