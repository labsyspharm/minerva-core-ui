/**
 * Drag and drop for the author panels (the Images tab's chips, the waypoints
 * list, the annotations list), on dnd-kit. Each sets what a drop does; this
 * sets how a drag starts and what it lands on.
 */
import {
  type Active,
  type Announcements,
  type CollisionDetection,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  type Modifier,
  type Over,
  PointerSensor,
  pointerWithin,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import styles from "./DragDrop.module.css";

/** On the row being dragged: above the rows it passes. */
export const draggingClass = styles.dragging;

/** A row's "⋮⋮" grip, which drags it. */
export const dragHandleClass = cx(
  minervaTheme.focusRing,
  minervaTheme.bare,
  styles.handle,
);

/** A sortable list's rows move only along it. */
const alongList: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** The targets under the pointer, smallest first: a line before its group. */
const innermost: CollisionDetection = (args) => {
  const area = (id: UniqueIdentifier) => {
    const r = args.droppableRects.get(id);
    return r ? r.width * r.height : Number.POSITIVE_INFINITY;
  };
  return pointerWithin(args).sort((a, b) => area(a.id) - area(b.id));
};

/**
 * What a screen reader hears: each item's `data.name`, where dnd-kit would
 * read out raw ids.
 */
const nameOf = (item: Active | Over | null) =>
  String(item?.data.current?.name ?? "item");
const onOther = (active: Active, over: Over | null) =>
  over && over.id !== active.id ? over : null;
const accessibility: { announcements: Announcements } = {
  announcements: {
    onDragStart: ({ active }) => `Picked up ${nameOf(active)}.`,
    onDragOver: ({ active, over }) => {
      const target = onOther(active, over);
      return target ? `Over ${nameOf(target)}.` : undefined;
    },
    onDragEnd: ({ active, over }) => {
      const target = onOther(active, over);
      return target
        ? `Dropped ${nameOf(active)} on ${nameOf(target)}.`
        : `Dropped ${nameOf(active)}.`;
    },
    onDragCancel: ({ active }) => `Put back ${nameOf(active)}.`,
  },
};

export function DragDrop(props: {
  /**
   * A list reordered from row handles (`useSortable`): its ids, in order.
   * Rows move only along it, land on the nearest row, and also move by
   * keyboard (Space, arrows). Otherwise a drag lands on the innermost target
   * under the pointer (a line before the group it's in).
   */
  sortable?: string[];
  /** `over`: what it was dropped on, or null for nothing. Not for a drop on itself. */
  onDrop: (dragged: Active, over: Over | null) => void;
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
    props.onDrop(active, over);
  };
  return (
    <DndContext
      accessibility={accessibility}
      sensors={sensors}
      collisionDetection={props.sortable ? closestCenter : innermost}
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
