/**
 * Images tab drag and drop: any chip or list row can be dragged onto any
 * group, at any time; a chip dragged out of a group and dropped outside
 * every group leaves it. While it would leave, its chip in the group fades
 * and is struck through (`data-leaving`).
 */
import {
  type DragEvent,
  type DragEventHandler,
  useEffect,
  useState,
} from "react";
import { channelActions } from "@/lib/imaging/channelState";

const DRAG_MIME = "application/x-minerva-channel";
const FROM_MIME = "application/x-minerva-from-group";

/** A group's chip being dragged, to mark while a drop would remove it. */
let leaving: HTMLElement | null = null;
const markLeaving = (on: boolean) =>
  leaving?.toggleAttribute("data-leaving", on);

/** Spread on a chip/row wrapper to make it draggable. */
export function dragSource(sourceId: string, fromGroupId?: string) {
  return {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData(DRAG_MIME, sourceId);
      if (fromGroupId) {
        e.dataTransfer.setData(FROM_MIME, `${fromGroupId} ${sourceId}`);
      }
      e.dataTransfer.effectAllowed = fromGroupId ? "copyMove" : "copy";
      leaving = fromGroupId ? (e.currentTarget as HTMLElement) : null;
    },
    onDragEnd: () => {
      markLeaving(false);
      leaving = null;
    },
  };
}

/**
 * Spread on a group's element to accept dropped channels. `over` is true
 * while a channel hovers it, for a highlight.
 */
export function useGroupDrop(groupId: string): {
  over: boolean;
  dropProps: {
    onDragOver: DragEventHandler;
    onDragLeave: DragEventHandler;
    onDrop: DragEventHandler;
  };
} {
  const [over, setOver] = useState(false);
  const accepts = (e: DragEvent) => e.dataTransfer.types.includes(DRAG_MIME);
  return {
    over,
    dropProps: {
      onDragOver: (e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        setOver(true);
      },
      onDragLeave: (e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        setOver(false);
      },
      onDrop: (e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData(DRAG_MIME);
        const from = e.dataTransfer.getData(FROM_MIME);
        if (from && from.split(" ")[0] === groupId) return;
        channelActions.addToGroup(groupId, id);
      },
    },
  };
}

/** Mount once (the Images tab): a group's chip dropped outside every group leaves it. */
export function useRemoveOnDropOutside() {
  useEffect(() => {
    const over = (e: globalThis.DragEvent) => {
      // Over a group (which took the event), it stays or is copied there.
      const out =
        !e.defaultPrevented && !!e.dataTransfer?.types.includes(FROM_MIME);
      markLeaving(out);
      if (!out || !e.dataTransfer) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    };
    // Off the window, a drop does nothing.
    const leave = (e: globalThis.DragEvent) => {
      if (!e.relatedTarget) markLeaving(false);
    };
    const drop = (e: globalThis.DragEvent) => {
      const raw = e.dataTransfer?.getData(FROM_MIME);
      if (e.defaultPrevented || !raw) return;
      e.preventDefault();
      const [groupId, sourceId] = raw.split(" ");
      channelActions.removeFromGroup(groupId, sourceId);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, []);
}
