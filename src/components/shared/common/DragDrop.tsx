/**
 * Drag and drop for the author panels (the Images tab's chips, the waypoints
 * list, the annotations list), on dnd-kit. Each sets what a drop does; this
 * sets how a drag starts and what it lands on.
 */
import {
  type Active,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  type Modifier,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import styles from "./DragDrop.module.css";

/** On the row being dragged: above the rows it passes. */
export const draggingClass = styles.dragging;

/** A sortable list's rows move only along it. */
const alongList: Modifier = ({ transform }) => ({ ...transform, x: 0 });

export function DragDrop(props: {
  /**
   * A list reordered from row handles (`useSortable`): its ids, in order.
   * Rows move only along it, land on the nearest row, and also move by
   * keyboard (Space, arrows). Otherwise a drag lands on whatever is under
   * the pointer.
   */
  sortable?: string[];
  /** `overId`: what it was dropped on, or null for nothing. Not for a drop on itself. */
  onDrop: (dragged: Active, overId: string | null) => void;
  children: ReactNode;
}) {
  // A press becomes a drag only after a few pixels, so it can still click.
  const pointer = useSensor(PointerSensor, {
    activationConstraint: { distance: 4 },
  });
  // Only from a handle: on a row, Space and Enter belong to its buttons.
  const keyboard = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });
  const sensors = useSensors(pointer, props.sortable ? keyboard : null);
  const drop = ({ active, over }: DragEndEvent) => {
    if (over?.id === active.id) return;
    props.onDrop(active, over ? String(over.id) : null);
  };
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={props.sortable ? closestCenter : pointerWithin}
      modifiers={props.sortable ? [alongList] : undefined}
      onDragEnd={drop}
    >
      {props.sortable ? (
        <SortableContext
          items={props.sortable}
          strategy={verticalListSortingStrategy}
        >
          {props.children}
        </SortableContext>
      ) : (
        props.children
      )}
    </DndContext>
  );
}
