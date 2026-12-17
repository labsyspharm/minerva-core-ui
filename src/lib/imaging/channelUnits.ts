/** The Images tab's chips, for its image and group lists. */
import type {
  Channel,
  ChannelGroup,
  ChannelGroupChannel,
} from "@/lib/stores/documentStore";
import { isImageChannel, planarRgbName } from "./channelKind";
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
  /** Planar RGB: named on its image, since its planes keep R/G/B names. */
  planar: boolean;
  imageId: string;
};
export type Member = Unit & { row: ChannelGroupChannel };

function toUnit(state: ChannelState, sc: Channel): Unit {
  if (!isImageChannel(sc) || !isRgbImage(state, sc.imageId)) {
    const { id, name, imageId } = sc;
    return { key: id, id, name, rgb: false, planar: false, imageId };
  }
  // Packed RGB has one name of its own; planar RGB's planes are R/G/B.
  const packed = sc.samples === 3;
  const image = state.images.find((im) => im.id === sc.imageId);
  const planes = channelsOfImage(state, sc.imageId).filter(isImageChannel);
  return {
    key: `rgb:${sc.imageId}`,
    id: sc.id,
    name: packed ? sc.name || "Brightfield" : planarRgbName(image, planes),
    rgb: true,
    planar: !packed,
    imageId: sc.imageId,
  };
}

const dedupe = <T extends Unit>(list: T[]): T[] =>
  list.filter((u, i) => list.findIndex((v) => v.key === u.key) === i);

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
