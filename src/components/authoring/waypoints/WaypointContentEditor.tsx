import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import { useAppStore } from "@/lib/stores/appStore";
import type { Waypoint } from "@/lib/stores/documentStore";
import "./WaypointContentEditor.global.css";

/**
 * A waypoint's markdown, as tall as its text: the waypoint detail scrolls,
 * not the editor. Its toolbar's mode (edit, live, preview) is the editor's
 * own; `preview` only sets the first.
 */
export function WaypointContentEditor(props: {
  story: Waypoint;
  storyIndex: number;
}) {
  const updateStory = useAppStore((state) => state.updateStory);
  return (
    <div data-color-mode="dark" className="waypointMarkdownEditorDetail">
      <MDEditor
        value={props.story.content ?? ""}
        onChange={(value) =>
          updateStory(props.storyIndex, { Content: value ?? "" })
        }
        preview="edit"
        height="auto"
        minHeight={0}
        visibleDragbar={false}
        enableScroll={false}
      />
    </div>
  );
}
