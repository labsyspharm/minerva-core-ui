import { hsvaToRgba, rgbaToHsva } from "@uiw/react-color";
import * as React from "react";
import { LayersPanel } from "@/components/authoring/LayersPanel";
import { ToolSubmenu } from "@/components/authoring/ToolSubmenu";
import { ColorPickerPopover } from "@/components/shared/ColorPickerPopover";
import ArrowIcon from "@/components/shared/icons/arrow-tool.svg?react";
import BrushIcon from "@/components/shared/icons/brush.svg?react";
import CopyAnnotationsIcon from "@/components/shared/icons/copy-annotations.svg?react";
import EllipseIcon from "@/components/shared/icons/ellipse.svg?react";
import LineIcon from "@/components/shared/icons/line.svg?react";
import LinesIcon from "@/components/shared/icons/lines.svg?react";
import MagicWandIcon from "@/components/shared/icons/magic-wand.svg?react";
import MoveIcon from "@/components/shared/icons/move.svg?react";
import PasteAnnotationsIcon from "@/components/shared/icons/paste-annotations.svg?react";
import PointIcon from "@/components/shared/icons/point.svg?react";
import PolygonIcon from "@/components/shared/icons/polygon.svg?react";
import PolylineIcon from "@/components/shared/icons/polyline.svg?react";
import RectangleIcon from "@/components/shared/icons/rectangle.svg?react";
import ShapesIcon from "@/components/shared/icons/shapes.svg?react";
import TextIcon from "@/components/shared/icons/text.svg?react";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { DrawingOverlay } from "@/components/shared/viewer/layers/DrawingOverlay";
import {
  cloneShapesForPaste,
  readShapesFromSystemClipboard,
  writeShapesToSystemClipboard,
} from "@/lib/shapes/shapeClipboard";
import type { Shape } from "@/lib/shapes/shapeModel";
import { useAppStore } from "@/lib/stores/appStore";
import type { Waypoint } from "@/lib/stores/documentStore";
import styles from "./WaypointAnnotationEditor.module.css";

async function copySelectedWaypointShapes(): Promise<void> {
  const {
    shapes,
    shapeGroups,
    layersPanelSelectedShapeIds,
    layersPanelSelectedGroupId,
    flashLayersPanelSelection,
  } = useAppStore.getState();

  const selectedIds =
    layersPanelSelectedGroupId != null
      ? (shapeGroups.find((g) => g.id === layersPanelSelectedGroupId)
          ?.shapeIds ?? [])
      : layersPanelSelectedShapeIds;

  flashLayersPanelSelection({
    shapeIds: selectedIds,
    groupId: layersPanelSelectedGroupId,
  });

  const selected = new Set(selectedIds);
  if (selected.size === 0) return;
  const toCopy = shapes.filter((s) => selected.has(s.id));
  if (toCopy.length === 0) return;
  try {
    await writeShapesToSystemClipboard(toCopy);
  } catch (e) {
    console.warn("Copy shapes to clipboard failed", e);
  }
}

async function pasteWaypointShapesFromClipboard(): Promise<void> {
  let raw: Awaited<ReturnType<typeof readShapesFromSystemClipboard>>;
  try {
    raw = await readShapesFromSystemClipboard();
  } catch (e) {
    console.warn("Read shapes from clipboard failed", e);
    return;
  }
  if (!raw?.length) return;
  const cloned = cloneShapesForPaste(raw);
  const {
    addShapesBatch,
    flashLayersPanelSelection,
    requestLayersPanelSelection,
  } = useAppStore.getState();

  addShapesBatch(cloned);

  const ids = cloned.map((a) => a.id);
  requestLayersPanelSelection({ shapeIds: ids, groupId: null });
  flashLayersPanelSelection({ shapeIds: ids, groupId: null });
}

/** Writes rgba into the fields the renderer reads (`style.*`). */
function applyWaypointPickerColor(
  annotationId: string,
  newColor: [number, number, number, number],
) {
  const { shapes, updateShape } = useAppStore.getState();
  const ann = shapes.find((a) => a.id === annotationId);
  if (!ann) return;

  if (ann.type === "polygon" || ann.type === "line") {
    const fillA = ann.style.fillColor[3];
    updateShape(annotationId, {
      style: {
        ...ann.style,
        lineColor: newColor,
        fillColor: [newColor[0], newColor[1], newColor[2], fillA],
      },
    } as Partial<Shape>);
    return;
  }
  if (ann.type === "polyline") {
    updateShape(annotationId, {
      style: {
        ...ann.style,
        lineColor: newColor,
      },
    } as Partial<Shape>);
    return;
  }
  if (ann.type === "point") {
    updateShape(annotationId, {
      style: {
        ...ann.style,
        fillColor: newColor,
        strokeColor: newColor,
      },
    } as Partial<Shape>);
  }
}

// Define available tools (same as overlays)
const TOOLS = {
  MOVE: "move",
  RECTANGLE: "rectangle",
  ELLIPSE: "ellipse",
  LASSO: "lasso",
  ARROW: "arrow",
  LINE: "line",
  POLYLINE: "polyline",
  TEXT: "text",
  POINT: "point",
  MAGIC_WAND: "magic_wand",
  BRUSH: "brush",
} as const;

export interface WaypointAnnotationEditorProps {
  story: Waypoint;
  storyIndex: number;
  /** When true, do not cap height or add inner scroll — parent scrolls */
  embeddedInScrollParent?: boolean;
}

const WaypointAnnotationEditor: React.FC<WaypointAnnotationEditorProps> = ({
  embeddedInScrollParent,
  storyIndex,
}) => {
  const {
    activeTool,
    handleToolChange,
    globalColor,
    setGlobalColor,
    layersPanelSelectedShapeIds,
    handleLayerCreate,
    currentInteraction,
    setAuthoringWaypointShapesIndex,
  } = useAppStore();

  // Master-detail sets authoring from WaypointsList so collapsed
  // Annotations panel does not clear the persist target while drawing.
  React.useEffect(() => {
    if (embeddedInScrollParent) return;
    if (storyIndex < 0) return;
    setAuthoringWaypointShapesIndex(storyIndex);
    return () => setAuthoringWaypointShapesIndex(null);
  }, [embeddedInScrollParent, storyIndex, setAuthoringWaypointShapesIndex]);

  // Where the picker opened from: the picker anchors to a point there.
  const [colorPickerPos, setColorPickerPos] = React.useState<{
    top: number;
    left: number;
    height: number;
  } | null>(null);
  const colorAnchorRef = React.useRef<HTMLSpanElement>(null);
  const [pickerHsva, setPickerHsva] = React.useState(() =>
    rgbaToHsva({ r: 255, g: 255, b: 255, a: 1 }),
  );
  const colorPickerTargetIdRef = React.useRef<string | null>(null);

  const closeColorPicker = React.useCallback(() => {
    colorPickerTargetIdRef.current = null;
    setColorPickerPos(null);
  }, []);

  const handleColorPickerOpen = (anchor: DOMRect) => {
    colorPickerTargetIdRef.current = null;
    setPickerHsva(
      rgbaToHsva({
        r: globalColor[0],
        g: globalColor[1],
        b: globalColor[2],
        a: globalColor[3] / 255,
      }),
    );
    setColorPickerPos({
      top: anchor.top,
      left: anchor.left,
      height: anchor.height,
    });
  };

  const handleOpenAnnotationColorPicker = (
    annotationId: string,
    rgba: [number, number, number, number],
    anchor: DOMRect,
  ) => {
    colorPickerTargetIdRef.current = annotationId;
    setPickerHsva(
      rgbaToHsva({
        r: rgba[0],
        g: rgba[1],
        b: rgba[2],
        a: rgba[3] / 255,
      }),
    );
    setColorPickerPos({
      top: anchor.top,
      left: anchor.left,
      height: anchor.height,
    });
  };

  const waypointClipboardActions = (
    <>
      <PanelIconButton
        disabled={layersPanelSelectedShapeIds.length === 0}
        title="Copy annotations"
        onClick={() => void copySelectedWaypointShapes()}
      >
        <CopyAnnotationsIcon />
      </PanelIconButton>
      <PanelIconButton
        title="Paste annotations"
        onClick={() => void pasteWaypointShapesFromClipboard()}
      >
        <PasteAnnotationsIcon />
      </PanelIconButton>
    </>
  );

  const handleToolChangeLocal = (tool: string) => {
    handleToolChange(tool);
  };

  const drawingToolbar = (
    <>
      <PanelIconButton
        active={activeTool === TOOLS.MOVE}
        title="Move"
        onClick={() => handleToolChangeLocal(TOOLS.MOVE)}
      >
        <MoveIcon />
      </PanelIconButton>

      <ToolSubmenu
        items={[
          {
            id: TOOLS.RECTANGLE,
            icon: <RectangleIcon />,
            title: "Rectangle",
          },
          { id: TOOLS.ELLIPSE, icon: <EllipseIcon />, title: "Ellipse" },
          {
            id: TOOLS.LASSO,
            icon: <PolygonIcon />,
            title: "Lasso",
          },
        ]}
        activeTool={activeTool}
        onToolChange={handleToolChangeLocal}
        parentIcon={<ShapesIcon />}
        parentTitle="Shapes"
      />

      <ToolSubmenu
        items={[
          { id: TOOLS.ARROW, icon: <ArrowIcon />, title: "Arrow" },
          { id: TOOLS.LINE, icon: <LineIcon />, title: "Line" },
          { id: TOOLS.POLYLINE, icon: <PolylineIcon />, title: "Polyline" },
        ]}
        activeTool={activeTool}
        onToolChange={handleToolChangeLocal}
        parentIcon={<LinesIcon />}
        parentTitle="Lines"
      />

      <PanelIconButton
        active={activeTool === TOOLS.BRUSH}
        title="Brush"
        onClick={() => handleToolChangeLocal(TOOLS.BRUSH)}
      >
        <BrushIcon />
      </PanelIconButton>

      <PanelIconButton
        active={activeTool === TOOLS.TEXT}
        title="Text"
        onClick={() => handleToolChangeLocal(TOOLS.TEXT)}
      >
        <TextIcon />
      </PanelIconButton>

      <PanelIconButton
        active={activeTool === TOOLS.POINT}
        title="Point"
        onClick={() => handleToolChangeLocal(TOOLS.POINT)}
      >
        <PointIcon />
      </PanelIconButton>

      <PanelIconButton
        active={activeTool === TOOLS.MAGIC_WAND}
        title="Magic wand"
        onClick={() => handleToolChangeLocal(TOOLS.MAGIC_WAND)}
      >
        <MagicWandIcon />
      </PanelIconButton>
    </>
  );

  return (
    <div
      className={
        embeddedInScrollParent
          ? `${styles.annotationsPanel} ${styles.annotationsPanelEmbedded}`
          : styles.annotationsPanel
      }
    >
      <div className={styles.annotationsPanelContent}>
        <div className={styles.layersContainer}>
          <LayersPanel
            itemListVariant={
              embeddedInScrollParent ? "markdownEditor" : "default"
            }
            toolbarSlot={drawingToolbar}
            waypointClipboardActions={waypointClipboardActions}
            onOpenGlobalColorPicker={handleColorPickerOpen}
            onOpenAnnotationColorPicker={handleOpenAnnotationColorPicker}
          />
        </div>
        {embeddedInScrollParent ? (
          <DrawingOverlay
            onLayerCreate={handleLayerCreate}
            activeTool={activeTool}
            currentInteraction={currentInteraction}
          />
        ) : null}
      </div>

      {colorPickerPos ? (
        <>
          <span
            ref={colorAnchorRef}
            aria-hidden
            style={{
              position: "fixed",
              top: colorPickerPos.top,
              left: colorPickerPos.left,
              height: colorPickerPos.height,
              width: 0,
            }}
          />
          <ColorPickerPopover
            anchor={colorAnchorRef}
            align="start"
            color={hsvaToRgba(pickerHsva)}
            onClose={closeColorPicker}
            onChange={({ r = 0, g = 0, b = 0 }) => {
              setPickerHsva(rgbaToHsva({ r, g, b, a: 1 }));
              const newColor: [number, number, number, number] = [
                Math.round(r),
                Math.round(g),
                Math.round(b),
                255,
              ];
              const targetId = colorPickerTargetIdRef.current;
              if (targetId) {
                applyWaypointPickerColor(targetId, newColor);
              } else {
                setGlobalColor(newColor);
              }
            }}
          />
        </>
      ) : null}
    </div>
  );
};

export { WaypointAnnotationEditor };
