/**
 * Images tab drag and drop: any chip can be dragged onto any group, at any
 * time; a chip dragged out of a group and dropped outside
 * every group leaves it. While it would leave, its chip in the group and the
 * one under the cursor fade (`data-leaving`).
 */
import {
  type DragEvent,
  type DragEventHandler,
  useEffect,
  useState,
} from "react";
import { channelActions } from "@/lib/imaging/channelState";
import styles from "./Split.module.css";

const DRAG_MIME = "application/x-minerva-channel";
const FROM_MIME = "application/x-minerva-from-group";

/** A group's chip being dragged, to mark while a drop would remove it. */
let leaving: HTMLElement | null = null;

/**
 * A group chip's copy under the cursor, in place of the browser's drag image
 * (a snapshot that can't change mid-drag), so it can show a drop would remove.
 */
let ghost: HTMLElement | null = null;

/**
 * Loaded up front: given an image still loading (as a `data:` one is when
 * just made), the browser drags its own unfaded snapshot over the ghost.
 */
const blank =
  typeof Image === "undefined"
    ? null
    : Object.assign(new Image(), {
        src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      });

function showGhost(e: DragEvent, source: HTMLElement) {
  if (!blank?.complete) return;
  const box = source.getBoundingClientRect();
  ghost = source.cloneNode(true) as HTMLElement;
  ghost.inert = true;
  ghost.classList.add(styles.dragGhost);
  // Offset by where it was grabbed; `moveGhost` then translates by the cursor.
  Object.assign(ghost.style, {
    width: `${box.width}px`,
    left: `${box.left - e.clientX}px`,
    top: `${box.top - e.clientY}px`,
  });
  document.body.append(ghost);
  moveGhost(e.clientX, e.clientY);
  e.dataTransfer.setDragImage(blank, 0, 0);
}

function moveGhost(x: number, y: number) {
  if (!ghost) return;
  ghost.style.transform = `translate(${x}px, ${y}px)`;
  ghost.style.visibility = "";
}

const markLeaving = (on: boolean) => {
  leaving?.toggleAttribute("data-leaving", on);
  ghost?.toggleAttribute("data-leaving", on);
};

/** Also on drop: a chip removed by it is gone before its `dragend`. */
function endDrag() {
  markLeaving(false);
  leaving = null;
  ghost?.remove();
  ghost = null;
}

/** Spread on a chip's wrapper to make it draggable. */
export function dragSource(sourceId: string, fromGroupId?: string) {
  return {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      endDrag();
      e.dataTransfer.setData(DRAG_MIME, sourceId);
      e.dataTransfer.effectAllowed = fromGroupId ? "copyMove" : "copy";
      if (!fromGroupId) return;
      e.dataTransfer.setData(FROM_MIME, `${fromGroupId} ${sourceId}`);
      leaving = e.currentTarget as HTMLElement;
      showGhost(e, leaving);
    },
    onDragEnd: endDrag,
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
      moveGhost(e.clientX, e.clientY);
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
      if (e.relatedTarget) return;
      markLeaving(false);
      if (ghost) ghost.style.visibility = "hidden";
    };
    const drop = (e: globalThis.DragEvent) => {
      const raw = e.dataTransfer?.getData(FROM_MIME);
      endDrag();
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
      endDrag();
    };
  }, []);
}
