import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import TocIcon from "@/components/shared/icons/toc.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { StorySpines } from "@/components/shared/StorySpines";
import { TruncatedName } from "@/components/shared/TruncatedName";
import { rgbToHex } from "@/lib/imaging/sourceChannelStyle";
import { effectiveWorldFrame } from "@/lib/imaging/worldFrame";
import { UNTITLED_STORY } from "@/lib/persistence/storyPersistence";
import { useAppStore } from "@/lib/stores/appStore";
import {
  type ChannelGroup,
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
  type Waypoint,
} from "@/lib/stores/documentStore";
import { waypointToConfigWaypoint } from "@/lib/stores/storeUtils";
import styles from "./Presentation.module.css";

/** A waypoint's channel group, or the first when it has none (or it's gone). */
function waypointGroup(groups: ChannelGroup[], waypoint?: Waypoint) {
  const gid = waypoint?.groupId;
  return (gid && groups.find((g) => g.id === gid)) || groups[0];
}

/** One waypoint and no markdown: the nav has nothing to show. */
export function usePresentationNavHidden() {
  return useDocumentStore(
    (s) => s.waypoints.length === 1 && !(s.waypoints[0]?.content ?? "").trim(),
  );
}

/** Same element whether active or not, so children (the Deck) stay mounted. */
export function PresentationFrame(props: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        styles.frame,
        props.active && styles.presentation,
        props.active && "minerva-seal",
      )}
    >
      {props.children}
    </div>
  );
}

/** Top ribbon; `exitPlaybackPreview` adds the authoring “Back / Story preview” controls. */
export function PresentationRibbon(props: {
  exitPlaybackPreview?: () => void;
}) {
  const documentTitle = useDocumentStore((s) => s.metadata.title ?? "");
  const ribbonDocTitle = documentTitle.trim() || UNTITLED_STORY;
  const flushTitle = !props.exitPlaybackPreview;
  return (
    <div className={cx(minervaTheme.bar, styles.previewRibbon)}>
      {props.exitPlaybackPreview ? (
        <PanelActionButton
          onClick={props.exitPlaybackPreview}
          title="Back to editing"
          aria-label="Back to editing"
        >
          <ChevronIcon direction="left" />
          <span>Back</span>
        </PanelActionButton>
      ) : null}
      <span
        className={cx(
          minervaTheme.title,
          styles.previewRibbonDocumentTitle,
          flushTitle && styles.previewRibbonDocumentTitleFlush,
        )}
      >
        <StorySpines />
        <TruncatedName name={ribbonDocTitle} />
      </span>
      {props.exitPlaybackPreview ? (
        <span className={styles.previewRibbonPreviewBadge}>Story preview</span>
      ) : null}
    </div>
  );
}

/** The previous or next waypoint's button: its chevron after `children`. */
function NavButton(props: {
  dir: "left" | "right";
  disabled?: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={minervaTheme.focusRing}
      title={props.dir === "left" ? "Previous waypoint" : "Next waypoint"}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
      <ChevronIcon direction={props.dir} />
    </button>
  );
}

/**
 * Waypoint nav pane plus playback effects (camera fly, group, shapes). Stays
 * mounted while presenting even when the pane itself is hidden.
 */
export function PresentationNav() {
  const waypoints = useDocumentStore((s) => s.waypoints);
  const shapes = useDocumentStore((s) => s.shapes);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const images = useDocumentStore((s) => s.images);
  const sourceChannels = useMemo(
    () => flattenImageChannelsInDocumentOrder(images),
    [images],
  );
  const docImageWidth = useDocumentStore((s) => s.images[0]?.sizeX ?? 0);
  const docImageHeight = useDocumentStore((s) => s.images[0]?.sizeY ?? 0);
  const viewerWorldFrame = useAppStore((s) => s.viewerWorldFrame);
  const frame = effectiveWorldFrame(
    viewerWorldFrame,
    docImageWidth,
    docImageHeight,
  );
  const imageWidth = frame.pixelWidth;
  const imageHeight = frame.pixelHeight;
  const activeStoryIndex = useAppStore((s) => s.activeStoryIndex);
  const setActiveStory = useAppStore((s) => s.setActiveStory);
  const activeChannelGroupId = useAppStore((s) => s.activeChannelGroupId);
  const showOnlyChannelGroup = useAppStore((s) => s.showOnlyChannelGroup);
  const importWaypointShapes = useAppStore((s) => s.importWaypointShapes);
  const setTargetWaypointCamera = useAppStore((s) => s.setTargetWaypointCamera);

  const previousActiveStoryIndexRef = useRef<number | null>(null);
  /** Story index we last applied the waypoint's channel group for. */
  const groupAppliedForStoryRef = useRef<number | null>(null);
  /** Story index we last flew the camera to (must not re-fire on shapes/groups). */
  const cameraAppliedForStoryRef = useRef<number | null>(null);

  // Fly camera + import shapes only when the active waypoint changes — never when
  // channel groups / shapes churn (that stole zoom and re-tweened the viewport).
  useEffect(() => {
    if (waypoints.length === 0) return;
    if (imageWidth === 0 || imageHeight === 0) return;
    if (activeStoryIndex === null) return;
    if (cameraAppliedForStoryRef.current === activeStoryIndex) return;

    const story = waypoints[activeStoryIndex];
    if (!story) return;

    const idx = activeStoryIndex;
    const prev = previousActiveStoryIndexRef.current;
    if (prev !== null && prev !== idx) {
      useAppStore.getState().persistImportedShapesToStory(prev);
    }
    previousActiveStoryIndexRef.current = idx;
    cameraAppliedForStoryRef.current = idx;
    groupAppliedForStoryRef.current = null;

    importWaypointShapes(story, true, shapes);

    const authoringMap = useAppStore.getState().waypointAuthoring;
    const wp = waypointToConfigWaypoint(story, authoringMap.get(story.id));
    setTargetWaypointCamera(wp);
  }, [
    waypoints,
    activeStoryIndex,
    imageWidth,
    imageHeight,
    shapes,
    importWaypointShapes,
    setTargetWaypointCamera,
  ]);

  // Apply the waypoint's group once per story visit. Do not re-apply when the
  // user creates a "… copy" group while recoloring in the legend.
  useEffect(() => {
    if (activeStoryIndex === null) return;
    if (channelGroups.length === 0) return;
    const story = waypoints[activeStoryIndex];
    if (!story) return;

    if (groupAppliedForStoryRef.current === activeStoryIndex) return;

    const foundGroup = waypointGroup(channelGroups, story);
    if (!foundGroup) return;
    groupAppliedForStoryRef.current = activeStoryIndex;
    showOnlyChannelGroup(foundGroup.id);
  }, [activeStoryIndex, channelGroups, waypoints, showOnlyChannelGroup]);

  useEffect(() => {
    return () => {
      const p = previousActiveStoryIndexRef.current;
      if (p !== null) {
        const doc = useDocumentStore.getState();
        const st = useAppStore.getState();
        const im = doc.images[0];
        const f = effectiveWorldFrame(
          st.viewerWorldFrame,
          im?.sizeX ?? 0,
          im?.sizeY ?? 0,
        );
        if (f.worldWidth > 0 && f.worldHeight > 0) {
          useAppStore.getState().persistImportedShapesToStory(p);
        }
      }
    };
  }, []);

  // Sets the index only: the effects above fly the camera and apply the
  // group (flying from here too would restart the viewer's tween). On the
  // waypoint already shown, no effect runs, so its group comes back here.
  const go = (i: number) => {
    const next = Math.min(waypoints.length - 1, Math.max(0, i));
    if (next !== activeStoryIndex) return setActiveStory(next);
    const group = waypointGroup(channelGroups, waypoints[next]);
    if (group) showOnlyChannelGroup(group.id);
  };
  const index = activeStoryIndex ?? 0;
  const first = index === 0;
  const last = index >= waypoints.length - 1;
  const story = waypoints[index];
  const story_content = story?.content;

  // Scroll waypoint content back to top when changing to a different waypoint.
  const contentPaneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (contentPaneRef.current && activeStoryIndex != null) {
      contentPaneRef.current.scrollTop = 0;
    }
  }, [activeStoryIndex]);

  // Process story content to highlight channel names
  const { processedContent, channelColors } = useMemo(() => {
    const activeGroup = channelGroups.find(
      (g) => g.id === activeChannelGroupId,
    );
    if (!activeGroup || !story_content)
      return {
        processedContent: story_content || "",
        channelColors: new Map(),
      };

    const channels = activeGroup?.channels || [];

    let content = story_content;
    const colors = new Map();

    channels.forEach((channel) => {
      const { name: chName } = findSourceChannel(
        sourceChannels,
        channel.channelId,
      ) || {
        name: "unknown",
      };
      // Escape special regex characters in channel name
      const escapedName = chName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Use word boundaries to match whole words only
      const regex = new RegExp(`\\b${escapedName}\\b`, "g");
      content = content.replace(regex, `**${chName}**`);
      colors.set(chName, `#${rgbToHex(channel.color)}`);
    });

    return { processedContent: content, channelColors: colors };
  }, [story_content, activeChannelGroupId, channelGroups, sourceChannels]);

  const hideNavPane = usePresentationNavHidden();
  if (hideNavPane) return null;

  return (
    <div className={styles.navPane}>
      <div className={styles.toolbar}>
        <button
          type="button"
          className={minervaTheme.focusRing}
          title="Table of contents"
          onClick={() => go(0)}
        >
          <TocIcon aria-hidden />
        </button>
        <NavButton dir="left" disabled={first} onClick={() => go(index - 1)} />
        <div className={styles.count}>
          <div title="Current waypoint">{index + 1}</div>
          <div>{"⁄"}</div>
          <div title="Number of waypoints">{waypoints.length}</div>
        </div>
        <NavButton dir="right" disabled={last} onClick={() => go(index + 1)} />
      </div>
      <div
        ref={contentPaneRef}
        className={cx(styles.contentWrap, panel.thinScrollbar)}
      >
        <h2 className={styles.heading}>
          {story?.title ?? `Waypoint ${index + 1}`}
        </h2>
        <ReactMarkdown
          components={{
            strong: ({ children }) => {
              const text = String(children);
              const color = channelColors.get(text);
              return color ? (
                <span
                  className={styles.channelName}
                  style={{ "--channel-color": color } as CSSProperties}
                >
                  {text}
                </span>
              ) : (
                <strong>{children}</strong>
              );
            },
          }}
        >
          {processedContent}
        </ReactMarkdown>
        {first ? (
          <>
            <h2 className={styles.heading}>Table of contents</h2>
            <ol>
              {waypoints.map((wp, i) => (
                <li key={wp.id}>
                  <button
                    type="button"
                    className={minervaTheme.focusRing}
                    onClick={() => go(i)}
                  >
                    {wp.title}
                  </button>
                </li>
              ))}
            </ol>
          </>
        ) : null}
        <div className={styles.inlineNext}>
          {last ? (
            <p>End</p>
          ) : (
            <NavButton dir="right" onClick={() => go(index + 1)}>
              Next
            </NavButton>
          )}
        </div>
      </div>
    </div>
  );
}
