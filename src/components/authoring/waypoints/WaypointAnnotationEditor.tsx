import type * as React from "react";
import { LayersPanel } from "@/components/authoring/LayersPanel";
import { ToolSubmenu } from "@/components/authoring/ToolSubmenu";
import ArrowIcon from "@/components/shared/icons/arrow-tool.svg?react";
import BrushIcon from "@/components/shared/icons/brush.svg?react";
import EllipseIcon from "@/components/shared/icons/ellipse.svg?react";
import LineIcon from "@/components/shared/icons/line.svg?react";
import LinesIcon from "@/components/shared/icons/lines.svg?react";
import MagicWandIcon from "@/components/shared/icons/magic-wand.svg?react";
import MoveIcon from "@/components/shared/icons/move.svg?react";
import PointIcon from "@/components/shared/icons/point.svg?react";
import PolygonIcon from "@/components/shared/icons/polygon.svg?react";
import PolylineIcon from "@/components/shared/icons/polyline.svg?react";
import RectangleIcon from "@/components/shared/icons/rectangle.svg?react";
import ShapesIcon from "@/components/shared/icons/shapes.svg?react";
import TextIcon from "@/components/shared/icons/text.svg?react";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { useAppStore } from "@/lib/stores/appStore";
import { DrawingOverlay } from "./DrawingOverlay";

type Icon = React.FC<React.SVGProps<SVGSVGElement>>;

/** The tools after the Shapes and Lines menus, a button each. */
const singleTools: [string, string, Icon][] = [
  ["brush", "Brush", BrushIcon],
  ["text", "Text", TextIcon],
  ["point", "Point", PointIcon],
  ["magic_wand", "Magic wand", MagicWandIcon],
];

/** A waypoint's annotations: the drawing tools over their list, and what's being drawn. */
export function WaypointAnnotationEditor() {
  const activeTool = useAppStore((s) => s.activeTool);
  const handleToolChange = useAppStore((s) => s.handleToolChange);
  const tool = ([id, title, ToolIcon]: [string, string, Icon]) => (
    <PanelIconButton
      key={id}
      active={activeTool === id}
      title={title}
      onClick={() => handleToolChange(id)}
    >
      <ToolIcon />
    </PanelIconButton>
  );
  const menu = { activeTool, onToolChange: handleToolChange };
  return (
    <>
      <LayersPanel
        tools={
          <>
            {tool(["move", "Move", MoveIcon])}
            <ToolSubmenu
              {...menu}
              items={[
                {
                  id: "rectangle",
                  icon: <RectangleIcon />,
                  title: "Rectangle",
                },
                { id: "ellipse", icon: <EllipseIcon />, title: "Ellipse" },
                { id: "lasso", icon: <PolygonIcon />, title: "Lasso" },
              ]}
              parentIcon={<ShapesIcon />}
              parentTitle="Shapes"
            />
            <ToolSubmenu
              {...menu}
              items={[
                { id: "arrow", icon: <ArrowIcon />, title: "Arrow" },
                { id: "line", icon: <LineIcon />, title: "Line" },
                { id: "polyline", icon: <PolylineIcon />, title: "Polyline" },
              ]}
              parentIcon={<LinesIcon />}
              parentTitle="Lines"
            />
            {singleTools.map(tool)}
          </>
        }
      />
      <DrawingOverlay />
    </>
  );
}
