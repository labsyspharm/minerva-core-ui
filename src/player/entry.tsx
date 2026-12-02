import { createRoot, type Root } from "react-dom/client";
import { createMinervaController, type MinervaHandle } from "@/api/controller";
import { type MinervaStoryProps, MinervaStoryView } from "@/embed/MinervaStory";
import { beginEditing, isEditingOnThisPage, mountEditor } from "./storyEditor";

export type MinervaStoryPlayOptions = Omit<MinervaStoryProps, "document"> & {
  /** URL to document.json (relative or absolute). */
  documentUrl?: string;
  /** Parsed document.json; takes precedence over `documentUrl`. */
  document?: object;
  /** Show an Edit button that switches this page to the author app. */
  editable?: boolean;
  root: HTMLElement;
};

export type MinervaStoryHandle = MinervaHandle & {
  destroy: () => void;
};

/**
 * CDN entry (`bundle/minerva.js`, an ES module).
 *
 * ```js
 * import { play } from "./bundle/minerva.js";
 * const story = play({ documentUrl: "document.json", editable: true, root });
 * await story.whenReady();
 * await story.goToWaypoint(2);
 * ```
 */
export function play(opts: MinervaStoryPlayOptions): MinervaStoryHandle {
  const { root, documentUrl, document, editable, onEdit, ...props } = opts;
  if (!root) throw new Error("play: root element is required");

  const source =
    document ??
    new URL(documentUrl ?? "document.json", window.location.href).href;
  const editableUrl =
    typeof source === "string"
      ? source
      : documentUrl
        ? new URL(documentUrl, window.location.href).href
        : null;

  const controller = createMinervaController();
  let reactRoot: Root | null = null;
  let destroyed = false;

  const showEditor = () => {
    reactRoot?.unmount();
    reactRoot = null;
    controller.dispose();
    reactRoot = mountEditor(root);
  };
  const showPlayer = () => {
    reactRoot = createRoot(root);
    reactRoot.render(
      <MinervaStoryView
        {...props}
        document={source}
        controller={controller}
        onEdit={
          editable && editableUrl
            ? async () => {
                await beginEditing(editableUrl);
                if (!destroyed) showEditor();
              }
            : onEdit
        }
      />,
    );
  };

  if (editable) {
    // A reload while editing reopens the editor on this site's copy.
    void isEditingOnThisPage().then((editing) => {
      if (destroyed) return;
      if (editing) showEditor();
      else showPlayer();
    });
  } else {
    showPlayer();
  }

  return {
    ...controller.handle,
    destroy: () => {
      destroyed = true;
      reactRoot?.unmount();
      reactRoot = null;
      controller.dispose();
      root.replaceChildren();
    },
  };
}
