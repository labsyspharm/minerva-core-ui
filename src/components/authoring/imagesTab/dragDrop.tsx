/**
 * Images tab drag and drop: any chip can be dragged onto any group, at any
 * time; a chip dragged out of a group and dropped outside every group leaves
 * it. While it would leave, it fades, both in its group and under the cursor
 * (`data-leaving`).
 */
import {
  type Active,
  DragOverlay,
  useDndContext,
  useDraggable,
} from "@dnd-kit/core";
import { type ReactNode, useId } from "react";
import { createPortal } from "react-dom";
import {
  type ChannelChipTone,
  ChipFace,
} from "@/components/shared/channel/ChannelChip";
import { DragDrop } from "@/components/shared/common/DragDrop";
import { channelActions } from "@/lib/imaging/channelState";
import styles from "./Split.module.css";

/** A dragged chip: its channel, the group it came from, and its face. */
type ChipDrag = {
  sourceId: string;
  fromGroupId?: string;
  name: string;
  hex: string;
  tone: ChannelChipTone;
};

/** Around the tab, so its chips can be dropped on its groups. */
export function ChipDragDrop(props: { children: ReactNode }) {
  return (
    <DragDrop onDrop={dropChip}>
      {props.children}
      <DraggedChip />
    </DragDrop>
  );
}

/** Onto another group: added there. Onto none, from a group: removed from it. */
function dropChip(dragged: Active, groupId: string | null) {
  const { sourceId, fromGroupId } = dragged.data.current as ChipDrag;
  if (groupId === null) {
    if (fromGroupId) channelActions.removeFromGroup(fromGroupId, sourceId);
  } else if (groupId !== fromGroupId) {
    channelActions.addToGroup(groupId, sourceId);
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
          className={styles.draggedChip}
          data-leaving={chip.fromGroupId && !over ? "" : undefined}
        >
          <ChipFace name={chip.name} hex={chip.hex} tone={chip.tone} />
        </div>
      ) : null}
    </DragOverlay>,
    document.body,
  );
}

/** A chip's drag: set `ref` and spread `listeners` on its wrapper. */
export function useChipDrag(chip: ChipDrag, disabled: boolean) {
  const { setNodeRef, node, listeners, isDragging, over } = useDraggable({
    id: useId(),
    data: chip,
    disabled,
  });
  return {
    ref: setNodeRef,
    node,
    listeners,
    leaving: isDragging && Boolean(chip.fromGroupId) && !over,
  };
}
