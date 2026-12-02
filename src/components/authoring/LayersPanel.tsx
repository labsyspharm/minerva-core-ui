import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import styles from "@/components/authoring/LayersPanel.module.css";
import {
  ColorPicker,
  ColorPickerPopover,
} from "@/components/shared/ColorPickerPopover";
import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import {
  DragDrop,
  draggingClass,
  dragHandleClass,
} from "@/components/shared/DragDrop";
import AddBrushIcon from "@/components/shared/icons/add-brush.svg?react";
import AnnotationColorIcon from "@/components/shared/icons/annotation-color.svg?react";
import CopyAnnotationsIcon from "@/components/shared/icons/copy-annotations.svg?react";
import EraserIcon from "@/components/shared/icons/eraser.svg?react";
import FolderIcon from "@/components/shared/icons/folder.svg?react";
import LineIcon from "@/components/shared/icons/line.svg?react";
import PasteAnnotationsIcon from "@/components/shared/icons/paste-annotations.svg?react";
import PointIcon from "@/components/shared/icons/point.svg?react";
import PolygonIcon from "@/components/shared/icons/polygon.svg?react";
import PolylineIcon from "@/components/shared/icons/polyline.svg?react";
import TextIcon from "@/components/shared/icons/text.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import { MoreMenu } from "@/components/shared/MoreMenu";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import { TextEditPanel } from "@/components/shared/tools/TextEditPanel";
import {
  cloneShapesForPaste,
  readShapesFromSystemClipboard,
  writeShapesToSystemClipboard,
} from "@/lib/shapes/shapeClipboard";
import type { Shape, ShapeGroup } from "@/lib/shapes/shapeModel";
import { useAppStore } from "@/lib/stores/appStore";

type Rgba = [number, number, number, number];

/** Each kind's icon on its row. */
const kindIcon = {
  polygon: PolygonIcon,
  line: LineIcon,
  polyline: PolylineIcon,
  point: PointIcon,
  text: TextIcon,
};

/** The color the picker opens on. */
const rgbaOf = (shape: Shape): Rgba =>
  shape.type === "text"
    ? shape.style.fontColor
    : shape.type === "point"
      ? shape.style.fillColor
      : shape.style.lineColor;

/** Arrows and text keep their own colors. */
const colorLocked = (shape: Shape) =>
  shape.type === "text" ||
  (shape.type === "line" && shape.hasArrowHead !== false);

/** Writes a picked color into the fields the renderer reads (`style.*`). */
function applyColor(shapeId: string, rgba: Rgba) {
  const { shapes, updateShape } = useAppStore.getState();
  const shape = shapes.find((s) => s.id === shapeId);
  if (shape?.type === "polygon" || shape?.type === "line") {
    const fill: Rgba = [rgba[0], rgba[1], rgba[2], shape.style.fillColor[3]];
    updateShape(shapeId, {
      style: { ...shape.style, lineColor: rgba, fillColor: fill },
    } as Partial<Shape>);
  } else if (shape?.type === "polyline") {
    updateShape(shapeId, {
      style: { ...shape.style, lineColor: rgba },
    } as Partial<Shape>);
  } else if (shape?.type === "point") {
    updateShape(shapeId, {
      style: { ...shape.style, fillColor: rgba, strokeColor: rgba },
    } as Partial<Shape>);
  }
}

/** A polygon's brush modes: add to it, or erase from it. */
const brushModes = [
  {
    mode: "add",
    title: "Add with brush",
    label: (name: string) => `Add to ${name} with brush`,
    Icon: AddBrushIcon,
  },
  {
    mode: "subtract",
    title: "Erase with brush",
    label: (name: string) => `Erase from ${name} with brush`,
    Icon: EraserIcon,
  },
] as const;

/**
 * The waypoint's annotations: `tools` and the list's actions on one bar,
 * then each annotation group (its annotations under it while expanded) and
 * the annotations in none, each with its own actions. A click selects an
 * annotation (Shift a range, Cmd/Ctrl one more) or an annotation group, to
 * copy; in a selection of several, an annotation's trash and eye act on them
 * all. An annotation's name renames in place (its pencil or F2). It drags
 * by its grip onto an annotation group to move into it (onto its own, out of
 * it).
 */
export function LayersPanel(props: { tools: React.ReactNode }) {
  const shapes = useAppStore((s) => s.shapes);
  const shapeGroups = useAppStore((s) => s.shapeGroups);
  const hiddenShapeIds = useAppStore((s) => s.hiddenShapeIds);
  const brushEditTargetId = useAppStore((s) => s.brushEditTargetId);
  const brushEditMode = useAppStore((s) => s.brushEditMode);
  // The store's actions, which never change.
  const actions = useAppStore.getState();

  const [selectedGroupId, setSelectedGroupId] = React.useState<string | null>(
    null,
  );
  const [selectedShapeIds, setSelectedShapeIds] = React.useState<string[]>([]);
  // Where Shift+click's range starts: the last plain or Cmd/Ctrl+click.
  const rangeAnchor = React.useRef<string | null>(null);
  // Rows a copy or paste just took (they flash, and come into view).
  const [pulse, setPulse] = React.useState<ReadonlySet<string>>(new Set());
  // The color picker for new annotations.
  const [picker, setPicker] = React.useState<{
    anchor: React.RefObject<HTMLElement | null>;
    rgba: Rgba;
  } | null>(null);

  React.useEffect(() => {
    if (pulse.size === 0) return;
    const t = window.setTimeout(() => setPulse(new Set()), 600);
    return () => window.clearTimeout(t);
  }, [pulse]);

  // Index in drawing order, for the "Untitled N" default name.
  const indexOf = new Map(shapes.map((s, i) => [s.id, i]));
  const nameOf = (s: Shape) =>
    s.metadata?.label || `Untitled ${(indexOf.get(s.id) ?? 0) + 1}`;

  // The selection, less what's since been deleted.
  const selectedGroup = shapeGroups.find((g) => g.id === selectedGroupId);
  const selectedIds = selectedShapeIds.filter((id) => indexOf.has(id));
  const selected = new Set(selectedIds);
  const copyIds = selectedGroup ? selectedGroup.shapeIds : selectedIds;

  // The annotations' order as listed, for Shift+click (filled as rows render).
  const order: string[] = [];
  const selectShape = (id: string, e: React.MouseEvent) => {
    setSelectedGroupId(null);
    if (e.shiftKey) {
      const to = order.indexOf(id);
      const at = order.indexOf(rangeAnchor.current ?? selectedIds[0] ?? id);
      const from = at < 0 ? to : at;
      setSelectedShapeIds(
        order.slice(Math.min(from, to), Math.max(from, to) + 1),
      );
      return;
    }
    rangeAnchor.current = id;
    if (!(e.metaKey || e.ctrlKey)) setSelectedShapeIds([id]);
    else if (selected.has(id))
      setSelectedShapeIds(selectedIds.filter((s) => s !== id));
    else setSelectedShapeIds([...selectedIds, id]);
  };
  const selectGroup = (id: string) => {
    setSelectedGroupId(id);
    setSelectedShapeIds([]);
    rangeAnchor.current = null;
  };

  /** Shows them all if all are hidden, else hides the shown ones. */
  const toggleShown = (ids: string[]) => {
    const allHidden = ids.every((id) => hiddenShapeIds.has(id));
    for (const id of ids) {
      if (allHidden || !hiddenShapeIds.has(id))
        actions.toggleShapeVisibility(id);
    }
  };

  // An annotation dropped on an annotation group moves into it; dropped on
  // its own, it leaves it.
  const moveToGroup = (shapeId: string, groupId: string) => {
    const wasIn = shapeGroups
      .find((g) => g.id === groupId)
      ?.shapeIds.includes(shapeId);
    for (const g of shapeGroups) {
      if (g.shapeIds.includes(shapeId))
        actions.removeShapeFromGroup(g.id, shapeId);
    }
    if (!wasIn) actions.addShapeToGroup(groupId, shapeId);
  };

  const copy = async () => {
    setPulse(new Set(selectedGroup ? [selectedGroup.id, ...copyIds] : copyIds));
    const ids = new Set(copyIds);
    const toCopy = shapes.filter((s) => ids.has(s.id));
    if (toCopy.length === 0) return;
    try {
      await writeShapesToSystemClipboard(toCopy);
    } catch (e) {
      console.warn("Copy shapes to clipboard failed", e);
    }
  };

  // Pasted annotations come in selected.
  const paste = async () => {
    let read: Shape[] | null;
    try {
      read = await readShapesFromSystemClipboard();
    } catch (e) {
      console.warn("Read shapes from clipboard failed", e);
      return;
    }
    if (!read?.length) return;
    const pasted = cloneShapesForPaste(read);
    actions.addShapesBatch(pasted);
    const ids = pasted.map((s) => s.id);
    setSelectedGroupId(null);
    setSelectedShapeIds(ids);
    rangeAnchor.current = ids.at(-1) ?? null;
    setPulse(new Set(ids));
  };

  // An annotation's "⋯": its text (and a text's font size) in a panel, and
  // its color (not an arrow's or a text's).
  const moreItems = (shape: Shape, name: string) => {
    const rgba = rgbaOf(shape);
    const locked = colorLocked(shape);
    return [
      {
        label: "Edit text",
        panel: {
          label: `Edit text of ${name}`,
          render: (done: () => void) => (
            <TextEditPanel
              inline
              title="Edit text"
              text={shape.text ?? ""}
              fontSize={
                shape.type === "text" ? shape.style.fontSize : undefined
              }
              submitButtonText="Update text"
              allowEmpty={shape.type !== "text"}
              onSubmit={(text, fontSize) => {
                if (shape.type === "text")
                  actions.updateTextShape(shape.id, text, fontSize);
                else actions.updateShapeText(shape.id, text);
                done();
              }}
              onCancel={done}
            />
          ),
        },
      },
      {
        label: "Color",
        disabled: locked,
        title: locked ? "Color locked" : undefined,
        panel: {
          label: `Color of ${name}`,
          render: (done: () => void) => (
            <ColorPicker
              color={{ r: rgba[0], g: rgba[1], b: rgba[2] }}
              // The picker has no alpha: the color keeps its own.
              onChange={({ r, g, b }) =>
                applyColor(shape.id, [r, g, b, rgba[3]])
              }
              onClose={done}
            />
          ),
        },
      },
    ];
  };

  const annotationRow = (shape: Shape, inGroup: boolean) => {
    order.push(shape.id);
    const name = nameOf(shape);
    const shown = !hiddenShapeIds.has(shape.id);
    const brushing = brushEditTargetId === shape.id;
    const Icon = kindIcon[shape.type];
    // In a selection of several, its trash and eye act on them all.
    const rowIds =
      selectedIds.length > 1 && selected.has(shape.id)
        ? selectedIds
        : [shape.id];
    const several = rowIds.length > 1;
    return (
      <Row
        key={shape.id}
        id={shape.id}
        name={name}
        draggable
        pulse={pulse.has(shape.id)}
        className={cx(
          inGroup && styles.child,
          selected.has(shape.id) && minervaTheme.selectLeft,
          !shown && styles.hidden,
          brushing && styles.brushing,
        )}
      >
        <RowMain
          icon={<Icon aria-hidden />}
          name={name}
          note={shape.type === "text" ? undefined : shape.text}
          onSelect={(e) => selectShape(shape.id, e)}
          onRenamed={(label) => actions.updateShapeLabel(shape.id, label)}
        />
        <span className={cx(styles.acts, minervaTheme.quietRow)}>
          {shape.type === "polygon"
            ? brushModes.map(({ mode, title, label, Icon: BrushIcon }) => {
                const on = brushing && brushEditMode === mode;
                return (
                  <PanelIconButton
                    key={mode}
                    variant="row"
                    active={on}
                    aria-pressed={on}
                    title={title}
                    aria-label={label(name)}
                    onClick={() =>
                      on
                        ? actions.stopBrushEdit()
                        : actions.startBrushEdit(shape.id, mode)
                    }
                  >
                    <BrushIcon aria-hidden />
                  </PanelIconButton>
                );
              })
            : null}
          <MoreMenu name={name} items={moreItems(shape, name)} />
          <PanelIconButton
            variant="row"
            title={several ? "Delete annotations" : "Delete annotation"}
            aria-label={
              several ? `Delete ${rowIds.length} annotations` : `Delete ${name}`
            }
            onClick={() => {
              for (const id of rowIds) actions.removeShape(id);
            }}
          >
            <TrashIcon aria-hidden />
          </PanelIconButton>
          <ChannelVisibilitySwatch
            visible={shown}
            title={shown ? "Hide" : "Show"}
            ariaLabel={`${shown ? "Hide" : "Show"} ${name}`}
            onClick={() => toggleShown(rowIds)}
          />
        </span>
      </Row>
    );
  };

  const groupRow = (group: ShapeGroup, members: Shape[]) => {
    const shown =
      !members.length || members.some((s) => !hiddenShapeIds.has(s.id));
    const fold = group.isExpanded ? "Collapse" : "Expand";
    return (
      <Row
        key={group.id}
        id={group.id}
        name={group.name}
        pulse={pulse.has(group.id)}
        className={cx(
          selectedGroup === group && minervaTheme.selectLeft,
          !shown && styles.hidden,
        )}
      >
        <PanelIconButton
          variant="row"
          title={fold}
          aria-label={`${fold} ${group.name}`}
          aria-expanded={group.isExpanded}
          onClick={() => actions.toggleGroupExpanded(group.id)}
        >
          <ChevronIcon direction={group.isExpanded ? "down" : "right"} />
        </PanelIconButton>
        <RowMain
          icon={<FolderIcon aria-hidden />}
          name={group.name}
          note={`${members.length} ${members.length === 1 ? "annotation" : "annotations"}`}
          onSelect={() => selectGroup(group.id)}
        />
        <span className={cx(styles.acts, minervaTheme.quietRow)}>
          <PanelIconButton
            variant="row"
            title="Delete annotation group"
            aria-label={`Delete ${group.name}`}
            onClick={() => actions.deleteGroup(group.id)}
          >
            <TrashIcon aria-hidden />
          </PanelIconButton>
          <ChannelVisibilitySwatch
            visible={shown}
            title={shown ? "Hide all" : "Show all"}
            ariaLabel={`${shown ? "Hide" : "Show"} all of ${group.name}`}
            disabled={members.length === 0}
            onClick={() => toggleShown(members.map((s) => s.id))}
          />
        </span>
      </Row>
    );
  };

  const grouped = new Set(shapeGroups.flatMap((g) => g.shapeIds));
  const rows = [
    ...shapeGroups.flatMap((group) => {
      const ids = new Set(group.shapeIds);
      const members = shapes.filter((s) => ids.has(s.id));
      return [
        groupRow(group, members),
        ...(group.isExpanded ? members.map((s) => annotationRow(s, true)) : []),
      ];
    }),
    ...shapes
      .filter((s) => !grouped.has(s.id))
      .map((s) => annotationRow(s, false)),
  ];

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.tools}>{props.tools}</div>
        <div className={styles.listActions}>
          <PanelIconButton
            title="Add annotation group"
            onClick={() => actions.createGroup()}
          >
            <FolderIcon />
          </PanelIconButton>
          <PanelIconButton
            title="New annotation color"
            // A second click closes it.
            onClick={(e) =>
              setPicker(
                picker
                  ? null
                  : {
                      anchor: { current: e.currentTarget },
                      rgba: useAppStore.getState().globalColor,
                    },
              )
            }
          >
            <AnnotationColorIcon />
          </PanelIconButton>
          <PanelIconButton
            title="Copy annotations"
            disabled={copyIds.length === 0}
            onClick={() => void copy()}
          >
            <CopyAnnotationsIcon />
          </PanelIconButton>
          <PanelIconButton
            title="Paste annotations"
            onClick={() => void paste()}
          >
            <PasteAnnotationsIcon />
          </PanelIconButton>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className={panel.emptyMessage}>No annotations yet.</div>
      ) : (
        <DragDrop
          onDrop={(dragged, over) => {
            if (over) moveToGroup(String(dragged.id), String(over.id));
          }}
        >
          <ul className={styles.list}>{rows}</ul>
        </DragDrop>
      )}

      {picker ? (
        <ColorPickerPopover
          anchor={picker.anchor}
          color={{ r: picker.rgba[0], g: picker.rgba[1], b: picker.rgba[2] }}
          onClose={() => setPicker(null)}
          // The picker has no alpha: the color keeps its own.
          onChange={({ r, g, b }) =>
            actions.setGlobalColor([r, g, b, picker.rgba[3]])
          }
        />
      ) : null}
    </>
  );
}

/**
 * A row's icon, then its name over its note. A click on any of them selects
 * the row (by keyboard, its name's button). The name is cut with "…" and
 * shows whole on hover or focus (TruncatedName); with `onRenamed`, its
 * pencil or F2 renames it there.
 */
function RowMain(props: {
  icon: React.ReactNode;
  name: string;
  note?: string;
  onSelect: (e: React.MouseEvent) => void;
  onRenamed?: (name: string) => void;
}) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: by keyboard, its name's button selects.
    <div
      className={styles.main}
      onClick={(e) => {
        // Its name, pencil and rename box handle their own.
        if (
          e.target instanceof Element &&
          e.target.closest("button, input, label")
        )
          return;
        props.onSelect(e);
      }}
    >
      {props.icon}
      <span className={styles.lines}>
        <TruncatedName
          name={props.name}
          className={styles.name}
          onRenamed={props.onRenamed}
        >
          {(text, id) => (
            <button
              type="button"
              id={id}
              className={cx(minervaTheme.focusRing, styles.select)}
              onClick={props.onSelect}
            >
              {text}
            </button>
          )}
        </TruncatedName>
        {props.note ? <span className={styles.note}>{props.note}</span> : null}
      </span>
    </div>
  );
}

/**
 * A row of the list. An annotation's drags by its "⋮⋮" grip; an annotation
 * group's takes the drop. A flashed (`pulse`) row scrolls into view.
 */
function Row(props: {
  id: string;
  /** Read out while dragged or dropped on (`DragDrop`). */
  name: string;
  draggable?: boolean;
  pulse: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { id, draggable, pulse } = props;
  const data = { name: props.name };
  const drag = useDraggable({ id, data, disabled: !draggable });
  const drop = useDroppable({ id, data, disabled: draggable });
  const node = draggable ? drag.node : drop.node;
  React.useEffect(() => {
    if (pulse) node.current?.scrollIntoView({ block: "nearest" });
  }, [pulse, node]);
  return (
    <li
      ref={draggable ? drag.setNodeRef : drop.setNodeRef}
      className={cx(
        styles.row,
        props.className,
        pulse && styles.pulse,
        drag.isDragging && draggingClass,
        drop.isOver && styles.dropTarget,
      )}
      style={{ transform: CSS.Translate.toString(drag.transform) }}
    >
      {draggable ? (
        <span
          ref={drag.setActivatorNodeRef}
          className={cx(dragHandleClass, styles.grip)}
          title="Move to annotation group"
          aria-hidden
          {...drag.listeners}
        >
          ⋮⋮
        </span>
      ) : null}
      {props.children}
    </li>
  );
}
