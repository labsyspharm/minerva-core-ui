/**
 * Images tab drag and drop: any chip or list row can be dragged onto any
 * group, at any time; a chip dragged out of a group and dropped outside
 * every group leaves it.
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
      if (e.defaultPrevented || !e.dataTransfer?.types.includes(FROM_MIME))
        return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    };
    const drop = (e: globalThis.DragEvent) => {
      const raw = e.dataTransfer?.getData(FROM_MIME);
      if (e.defaultPrevented || !raw) return;
      e.preventDefault();
      const [groupId, sourceId] = raw.split(" ");
      channelActions.removeFromGroup(groupId, sourceId);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);
}
