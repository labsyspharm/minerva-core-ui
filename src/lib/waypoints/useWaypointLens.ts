import { useMemo } from "react";
import { useAppStore } from "@/lib/stores/appStore";
import {
  useDocumentStore,
  type WaypointLens,
} from "@/lib/stores/documentStore";
import { useActiveWaypoint } from "@/lib/stores/useActiveWaypoint";

/** The lens the viewer should arm: whose group to draw, how wide, how magnified. */
export type ActiveLens = {
  waypointId: string;
  groupId: string;
  groupName: string;
  /** Screen pixels. */
  radius: number;
  magnification: number;
  /** Authoring only: save a size or magnification set on the lens itself. */
  save?: (patch: { radius?: number; magnification?: number }) => void;
};

/** A saved lens with changes applied; 1× is stored as no magnification. */
export function patchLens(
  lens: WaypointLens,
  patch: Partial<WaypointLens>,
): WaypointLens {
  const next = { ...lens, ...patch };
  if ((next.magnification ?? 1) <= 1) next.magnification = undefined;
  return next;
}

/**
 * Playback arms the lens of the waypoint on screen. Authoring arms it only
 * while that waypoint is open in the editor, so moving around the story
 * without editing a lens waypoint does not load the lens group's tiles.
 */
export function useWaypointLens(playback: boolean): ActiveLens | null {
  const activeWaypoint = useActiveWaypoint();
  const editorOpen = useAppStore((s) => s.authoringWaypointEditorOpen);
  const openWaypointId = useAppStore((s) => s.openWaypointId);
  const waypoints = useDocumentStore((s) => s.waypoints);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const updateStory = useAppStore((s) => s.updateStory);

  const waypoint = playback
    ? activeWaypoint
    : editorOpen && openWaypointId
      ? waypoints.find((w) => w.id === openWaypointId)
      : undefined;
  const lens = waypoint?.lens;
  const group = lens
    ? channelGroups.find((g) => g.id === lens.groupId)
    : undefined;

  const waypointId = waypoint?.id;
  const groupId = group?.id;
  const groupName = group?.name;
  const radius = lens?.radius;
  const magnification = lens?.magnification ?? 1;
  return useMemo(() => {
    if (!waypointId || !groupId || !radius) return null;
    const save = (patch: { radius?: number; magnification?: number }) => {
      const waypoints = useDocumentStore.getState().waypoints;
      const index = waypoints.findIndex((w) => w.id === waypointId);
      const saved = waypoints[index]?.lens;
      if (!saved) return;
      const next = patchLens(saved, patch);
      if (
        next.radius === saved.radius &&
        next.magnification === saved.magnification
      ) {
        return;
      }
      updateStory(index, { lens: next });
    };
    return {
      waypointId,
      groupId,
      groupName: groupName ?? "",
      radius,
      magnification,
      save: playback ? undefined : save,
    };
  }, [
    waypointId,
    groupId,
    groupName,
    radius,
    magnification,
    playback,
    updateStory,
  ]);
}
