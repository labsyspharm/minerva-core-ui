import "../../index.css";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Main } from "@/components/Main";
import { getStoryRecord } from "@/lib/persistence/storyPersistence";
import { useAppStore } from "@/lib/stores/appStore";
import { useDocumentStore } from "@/lib/stores/documentStore";
import { importStoryFromUrl } from "@/lib/storyExport/importStoryFolder";
import { createAppRouter, parseRootSearch } from "@/router/appRouter";

/** Render the author app in `host` (index.tsx's page, or `mountEditor`). */
export function mountAuthorApp(host: HTMLElement): Root {
  const root = createRoot(host);
  root.render(
    <StrictMode>
      <RouterProvider router={createAppRouter(Main)} />
    </StrictMode>,
  );
  return root;
}

/**
 * Copy the published story into this site's library and name the copy in
 * `?storyid=`, so the editor opens it and a reload keeps editing it.
 */
export async function beginEditing(documentUrl: string): Promise<void> {
  // The copy keeps waypoint ids, so the editor can open the one on screen.
  const { activeStoryIndex } = useAppStore.getState();
  const waypointId =
    activeStoryIndex === null
      ? null
      : (useDocumentStore.getState().waypoints[activeStoryIndex]?.id ?? null);
  const storyId = await importStoryFromUrl(documentUrl);
  useAppStore.getState().resetStoryViewerSession();
  useAppStore.getState().setEditWaypointOnOpen(waypointId);
  const url = new URL(window.location.href);
  url.searchParams.set("storyid", storyId);
  window.history.replaceState(window.history.state, "", url);
}

/** True when `?storyid=` names a story in this site's library (a reload while editing). */
export async function isEditingOnThisPage(): Promise<boolean> {
  const storyId = parseRootSearch(window.location.search).storyid;
  if (!storyId) return false;
  try {
    return !!(await getStoryRecord(storyId));
  } catch {
    return false;
  }
}

/** Mount the author app in `root`, as index.tsx does; it opens `?storyid=`. */
export function mountEditor(root: HTMLElement): Root {
  // Theme rules for the author app are scoped to `#react-output`.
  const host = document.createElement("div");
  host.id = "react-output";
  root.replaceChildren(host);
  return mountAuthorApp(host);
}
