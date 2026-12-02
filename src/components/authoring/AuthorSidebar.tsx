import { type ReactNode, useEffect, useState } from "react";
import { WaypointsList } from "@/components/authoring/waypoints/WaypointsList";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  SidebarStripSlot,
  SidebarStripSlotProvider,
} from "@/components/shared/panel/CompactHeader";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { dragHasFiles } from "@/lib/imaging/importFileKind";
import { useAppStore } from "@/lib/stores/appStore";
import { useWaypointCanvasShapes } from "@/lib/waypoints/useWaypointCanvasShapes";
import styles from "./AuthorSidebar.module.css";

const TABS = [
  { id: "images", label: "Images" },
  { id: "story", label: "Story" },
] as const;

type AuthorTab = (typeof TABS)[number]["id"];

function AuthorSidebar(props: { imagesPanel: ReactNode; expanded: boolean }) {
  // From the player's "Edit this story", start where that waypoint is edited.
  const [activeTab, setActiveTab] = useState<AuthorTab>(() =>
    useAppStore.getState().editWaypointOnOpen ? "story" : "images",
  );
  const { expanded } = props;

  // Annotations show on every tab, not only once Story has been opened.
  useWaypointCanvasShapes(activeTab === "story");

  // A waypoint to open (e.g. one annotations were just imported into) is on the Story tab.
  const editWaypointOnOpen = useAppStore((s) => s.editWaypointOnOpen);
  useEffect(() => {
    if (editWaypointOnOpen) setActiveTab("story");
  }, [editWaypointOnOpen]);

  // The Images panel takes file drops; bring it up when one enters the window.
  useEffect(() => {
    if (activeTab === "images") return;
    const onFileDrag = (e: DragEvent) => {
      if (!dragHasFiles(e)) return;
      setActiveTab("images");
    };
    const types = ["dragenter", "dragover", "drop"] as const;
    for (const t of types) window.addEventListener(t, onFileDrag, true);
    return () => {
      for (const t of types) window.removeEventListener(t, onFileDrag, true);
    };
  }, [activeTab]);

  return (
    <SidebarStripSlotProvider>
      <div
        className={cx(
          styles.sidebarHost,
          !expanded && styles.sidebarHostCollapsed,
        )}
      >
        <div className={styles.panelOuter}>
          <div className={cx(styles.tabRow, minervaTheme.strip)}>
            <div
              role="tablist"
              aria-label="Author panels"
              className={minervaTheme.tabList}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === activeTab}
                  className={cx(
                    minervaTheme.tab,
                    tab.id === activeTab && minervaTheme.tabActive,
                  )}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <SidebarStripSlot className={styles.stripActions} />
          </div>
          <div className={styles.panelContent} role="tabpanel">
            {/* Stay mounted on other tabs so a drop there still reaches Upload. */}
            <div className={styles.imagesMount} hidden={activeTab !== "images"}>
              {props.imagesPanel}
            </div>
            {activeTab === "story" ? <WaypointsList /> : null}
          </div>
        </div>
      </div>
    </SidebarStripSlotProvider>
  );
}

export type AuthorViewProps = {
  imagesPanel: ReactNode;
  viewer: ReactNode;
  /** Story preview pane shown instead of the sidebar; the viewer stays mounted. */
  previewNav?: ReactNode;
  /**
   * Keep `previewNav` mounted (playback effects) but show the sidebar.
   * Used when the pane renders nothing, e.g. one waypoint and no content.
   */
  previewNavHidden?: boolean;
};

export function AuthorView(props: AuthorViewProps) {
  const [expanded, setExpanded] = useState(true);
  const hasPreview = props.previewNav != null;
  const previewing = hasPreview && !props.previewNavHidden;

  return (
    <div
      className={cx(
        styles.viewport,
        !expanded && styles.viewportCollapsed,
        previewing && styles.viewportPreview,
      )}
    >
      {hasPreview ? (
        <div
          className={previewing ? styles.previewNav : styles.previewNavParked}
        >
          {props.previewNav}
        </div>
      ) : null}
      {previewing ? null : (
        <>
          <AuthorSidebar imagesPanel={props.imagesPanel} expanded={expanded} />
          <PanelIconButton
            className={cx(
              styles.expandControl,
              expanded && styles.expandControlExpanded,
            )}
            title={expanded ? "Collapse panel" : "Expand panel"}
            aria-label={expanded ? "Collapse panel" : "Expand panel"}
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
          >
            <ChevronIcon direction={expanded ? "left" : "right"} />
          </PanelIconButton>
        </>
      )}
      <div className={styles.viewerRegion}>{props.viewer}</div>
    </div>
  );
}
