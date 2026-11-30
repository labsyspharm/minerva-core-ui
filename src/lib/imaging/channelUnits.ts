/** The Images tab's chips, for its image and group lists. */
import type {
  Channel,
  ChannelGroup,
  ChannelGroupChannel,
} from "@/lib/stores/documentStore";
import { isImageChannel } from "./channelKind";
import {
  type ChannelState,
  channelsOfImage,
  findChannel,
  isRgbImage,
} from "./channelState";

/** One chip: a channel, or an H&E image's planes as one unit (`id` = a plane). */
export type Unit = {
  key: string;
  id: string;
  name: string;
  rgb: boolean;
  imageId: string;
};
export type Member = Unit & { row: ChannelGroupChannel };

function toUnit(state: ChannelState, sc: Channel): Unit {
  return isImageChannel(sc) && isRgbImage(state, sc.imageId)
    ? {
        key: `rgb:${sc.imageId}`,
        id: sc.id,
        name: "H&E",
        rgb: true,
        imageId: sc.imageId,
      }
    : { key: sc.id, id: sc.id, name: sc.name, rgb: false, imageId: sc.imageId };
}

const dedupe = <T extends Unit>(list: T[]): T[] =>
  list.filter((u, i) => list.findIndex((v) => v.key === u.key) === i);

/**
 * An H&E unit whose stains can be separated: packed RGB, which the stain
 * shader reads as one interleaved channel (a planar RGB image can't).
 */
export function canSplitStains(state: ChannelState, unit: Unit): boolean {
  return unit.rgb && findChannel(state, unit.id)?.samples === 3;
}

/** An image's chips in document order. */
export function imageUnits(state: ChannelState, imageId: string): Unit[] {
  return dedupe(channelsOfImage(state, imageId).map((sc) => toUnit(state, sc)));
}

/** A group's chips in row order. */
export function groupMembers(
  state: ChannelState,
  group: ChannelGroup,
): Member[] {
  return dedupe(
    group.channels.flatMap((row) => {
      const sc = findChannel(state, row.channelId);
      return sc ? [{ ...toUnit(state, sc), row }] : [];
    }),
  );
}

/** Groups whose rows include this unit, in group order. */
export function groupsUsing(state: ChannelState, unit: Unit): ChannelGroup[] {
  return state.groups.filter((g) =>
    g.channels.some((gc) => gc.channelId === unit.id),
  );
}
