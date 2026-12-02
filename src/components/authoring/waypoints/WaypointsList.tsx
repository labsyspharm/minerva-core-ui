import type { Active, Over } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import { useShallow } from "zustand/react/shallow";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { WaypointClassViews } from "@/components/shared/channel/FeatureTable";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import {
  DragDrop,
  draggingClass,
  dragHandleClass,
} from "@/components/shared/DragDrop";
import OverwriteViewIcon from "@/components/shared/icons/overwrite-view.svg?react";
import PlusIcon from "@/components/shared/icons/plus.svg?react";
import AnnotationsIcon from "@/components/shared/icons/shapes.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { CompactHeader } from "@/components/shared/panel/CompactHeader";
import {
  PanelActionButton,
  PanelIconButton,
} from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import type { ConfigWaypoint } from "@/lib/authoring/config";
import {
  effectiveWorldFrame,
  viewStateToPixels,
} from "@/lib/imaging/worldFrame";
import { useAppStore } from "@/lib/stores/appStore";
import type {
  Channel,
  ChannelGroup,
  Waypoint,
} from "@/lib/stores/documentStore";
import {
  documentWaypoints,
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { waypointToConfigWaypoint } from "@/lib/stores/storeUtils";
import {
  getViewerBoundsFromSnapshot,
  getViewerViewportSnapshotFromStore,
  orthographicZoomToNumber,
} from "@/lib/viewer/viewerViewport";
import { WAYPOINT_THUMBNAIL_PIXEL_SIZE } from "@/lib/waypoints/waypointThumbnail";
import { WaypointAnnotationEditor } from "./WaypointAnnotationEditor";
import { WaypointContentEditor } from "./WaypointContentEditor";
import styles from "./WaypointsList.module.css";

const countWaypointAnnotations = (story: Waypoint) =>
  story.shapeIds?.length ?? 0;

const annotationCountLabel = (count: number) =>
  `${count} ${count === 1 ? "annotation" : "annotations"}`;

/** A waypoint row, led by the "⋮⋮" grip that reorders it. */
function SortableRow(props: {
  id: string;
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const sortable = useSortable({
    id: props.id,
    // Read out while dragged or dropped on (`DragDrop`).
    data: { name: props.label },
  });
  return (
    <li
      ref={sortable.setNodeRef}
      className={cx(props.className, sortable.isDragging && draggingClass)}
      style={{
        transform: CSS.Translate.toString(sortable.transform),
        transition: sortable.transition,
      }}
    >
      <button
        type="button"
        ref={sortable.setActivatorNodeRef}
        className={dragHandleClass}
        title="Reorder"
        {...sortable.attributes}
        {...sortable.listeners}
        aria-label={`Reorder ${props.label}`}
      >
        ⋮⋮
      </button>
      {props.children}
    </li>
  );
}

/** A box in the waypoint detail: its header folds it away. */
function DetailSection(props: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <div className={cx(styles.detailCollapsible, minervaTheme.surface)}>
      <button
        type="button"
        className={cx(minervaTheme.focusRing, styles.detailCollapsibleHeader)}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ChevronIcon className={styles.detailCollapsibleChevron} />
        <span className={styles.detailCollapsibleTitle}>
          {props.title}
          {props.count === undefined ? null : (
            <>
              {" "}
              <span className={styles.detailCollapsibleCount}>
                ({props.count})
              </span>
            </>
          )}
        </span>
      </button>
      {open ? props.children : null}
    </div>
  );
}

/**
 * The waypoint's channel group, picked from a list under its button; each
 * shows a group's name over its channels.
 */
function ChannelGroupPicker(props: {
  groups: ChannelGroup[];
  selected: ChannelGroup;
  sourceChannels: Channel[];
  onPick: (groupId: string) => void;
}) {
  const id = React.useId();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const label = (group: ChannelGroup) => (
    <span className={styles.groupLabel}>
      {group.name}
      <span className={styles.groupChannels}>
        {group.channels
          .map(
            (gc) => findSourceChannel(props.sourceChannels, gc.channelId)?.name,
          )
          .filter(Boolean)
          .join(", ") || "—"}
      </span>
    </span>
  );
  return (
    <div className={cx(minervaTheme.surface, styles.groupField)}>
      <label className={styles.groupFieldLabel} htmlFor={id}>
        Channel group
      </label>
      <button
        ref={trigger}
        type="button"
        id={id}
        className={cx(minervaTheme.input, styles.groupTrigger)}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label(props.selected)}
        <ChevronIcon
          direction={open ? "up" : "down"}
          className={styles.groupChevron}
        />
      </button>
      {open ? (
        <AnchoredPopover
          anchor={trigger}
          role="listbox"
          aria-label="Channel groups"
          className={cx(
            minervaTheme.menuFixed,
            panel.thinScrollbar,
            styles.groupMenu,
          )}
          // As wide as its button: long channel lists wrap.
          style={{ width: trigger.current?.offsetWidth }}
          onClose={() => setOpen(false)}
        >
          {props.groups.map((group) => {
            const selected = group.id === props.selected.id;
            return (
              <button
                key={group.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={cx(
                  minervaTheme.menuItem,
                  selected && minervaTheme.selectLeft,
                )}
                onClick={() => {
                  setOpen(false);
                  props.onPick(group.id);
                }}
              >
                {label(group)}
              </button>
            );
          })}
        </AnchoredPopover>
      ) : null}
    </div>
  );
}

const WaypointsList = () => {
  const waypoints = useDocumentStore((s) => s.waypoints);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const images = useDocumentStore((s) => s.images);
  const featureTables = useDocumentStore((s) => s.featureTables);
  const sourceChannels = React.useMemo(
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
  // Only what this list uses, so other app-store changes don't re-render it.
  const {
    activeStoryIndex,
    setActiveStory,
    showOnlyChannelGroup,
    addStory,
    updateStory,
    reorderStories,
    persistImportedShapesToStory,
    setTargetWaypointCamera,
    captureSquareViewportThumbnail,
    removeStory,
    setShowSquareViewportOverlay,
    setAuthoringWaypointEditorOpen,
    setAuthoringWaypointShapesIndex,
    setOpenWaypointId,
    handleToolChange,
    editWaypointOnOpen,
    setEditWaypointOnOpen,
  } = useAppStore(
    useShallow((s) => ({
      activeStoryIndex: s.activeStoryIndex,
      setActiveStory: s.setActiveStory,
      showOnlyChannelGroup: s.showOnlyChannelGroup,
      addStory: s.addStory,
      updateStory: s.updateStory,
      reorderStories: s.reorderStories,
      persistImportedShapesToStory: s.persistImportedShapesToStory,
      setTargetWaypointCamera: s.setTargetWaypointCamera,
      captureSquareViewportThumbnail: s.captureSquareViewportThumbnail,
      removeStory: s.removeStory,
      setShowSquareViewportOverlay: s.setShowSquareViewportOverlay,
      setAuthoringWaypointEditorOpen: s.setAuthoringWaypointEditorOpen,
      setAuthoringWaypointShapesIndex: s.setAuthoringWaypointShapesIndex,
      setOpenWaypointId: s.setOpenWaypointId,
      handleToolChange: s.handleToolChange,
      editWaypointOnOpen: s.editWaypointOnOpen,
      setEditWaypointOnOpen: s.setEditWaypointOnOpen,
    })),
  );

  const previousDetailStoryIdRef = React.useRef<string | null>(null);

  // Detail view state (master-detail).
  const [detailStoryId, setDetailStoryId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setAuthoringWaypointEditorOpen(detailStoryId != null);
    return () => setAuthoringWaypointEditorOpen(false);
  }, [detailStoryId, setAuthoringWaypointEditorOpen]);

  // No cleanup: the open waypoint is remembered while another tab is showing, so the
  // canvas keeps it (see useWaypointCanvasShapes) and imports target it.
  React.useEffect(() => {
    setOpenWaypointId(detailStoryId);
  }, [detailStoryId, setOpenWaypointId]);

  React.useEffect(() => {
    const prev = previousDetailStoryIdRef.current;
    if (prev != null && detailStoryId == null) {
      handleToolChange("move");
    }
    previousDetailStoryIdRef.current = detailStoryId;
  }, [detailStoryId, handleToolChange]);

  const pendingThumbnailCaptureTimeoutRef = React.useRef<number | null>(null);
  const overlayFlashTimeoutRef = React.useRef<number | null>(null);

  const detailStoryIndex = detailStoryId
    ? waypoints.findIndex((s) => s.id === detailStoryId)
    : -1;
  const detailStory =
    detailStoryIndex >= 0 ? waypoints[detailStoryIndex] : null;

  // Scope canvas shape persist to the waypoint open in detail — even if the
  // Annotations accordion is collapsed (drawing tools may still be active).
  React.useEffect(() => {
    if (detailStoryId == null || detailStoryIndex < 0) {
      setAuthoringWaypointShapesIndex(null);
      return;
    }
    setAuthoringWaypointShapesIndex(detailStoryIndex);
    return () => setAuthoringWaypointShapesIndex(null);
  }, [detailStoryId, detailStoryIndex, setAuthoringWaypointShapesIndex]);

  // A class edit changes the picture, so retake a thumbnail that is already
  // set. The capture rides on the edit's undo step instead of adding one.
  const shownWaypoint =
    activeStoryIndex == null ? undefined : waypoints[activeStoryIndex];
  const activeWaypointId = shownWaypoint?.id;
  // No list and an empty one draw the same (a row read before parsing has none).
  const activeClassViews = shownWaypoint?.classViews?.length
    ? shownWaypoint.classViews
    : undefined;
  const lastClassViewsRef = React.useRef({
    id: activeWaypointId,
    classViews: activeClassViews,
  });
  React.useEffect(() => {
    const last = lastClassViewsRef.current;
    lastClassViewsRef.current = {
      id: activeWaypointId,
      classViews: activeClassViews,
    };
    if (activeStoryIndex == null || activeWaypointId == null) return;
    // Only a class edit on the same waypoint alters the picture. Undo, redo
    // and a reload hand back equal lists under a new identity.
    if (
      last.id !== activeWaypointId ||
      JSON.stringify(last.classViews) === JSON.stringify(activeClassViews)
    ) {
      return;
    }
    const index = activeStoryIndex;
    const timeout = window.setTimeout(() => {
      const st = useAppStore.getState();
      if (st.activeStoryIndex !== index || !st.viewerImageLayersLoaded) return;
      if (!useDocumentStore.getState().waypoints[index]?.thumbnail) return;
      const thumbnail = st.captureSquareViewportThumbnail();
      if (!thumbnail) return;
      const history = useDocumentStore.temporal.getState();
      history.pause();
      try {
        st.updateStory(index, { ThumbnailDataUrl: thumbnail });
      } finally {
        history.resume();
      }
    }, 600);
    return () => window.clearTimeout(timeout);
  }, [activeStoryIndex, activeWaypointId, activeClassViews]);

  React.useEffect(() => {
    return () => {
      if (pendingThumbnailCaptureTimeoutRef.current !== null) {
        window.clearTimeout(pendingThumbnailCaptureTimeoutRef.current);
      }
      if (overlayFlashTimeoutRef.current !== null) {
        window.clearTimeout(overlayFlashTimeoutRef.current);
        // Unmounting mid-flash (e.g. a tab switch) would leave the square up.
        useAppStore.getState().setShowSquareViewportOverlay(false);
      }
    };
  }, []);

  const flashSquareOverlay = (durationMs = 3000) => {
    setShowSquareViewportOverlay(true);
    if (overlayFlashTimeoutRef.current !== null) {
      window.clearTimeout(overlayFlashTimeoutRef.current);
    }
    overlayFlashTimeoutRef.current = window.setTimeout(() => {
      setShowSquareViewportOverlay(false);
      overlayFlashTimeoutRef.current = null;
    }, durationMs);
  };

  const saveCurrentViewToStory = (index: number, source: string): boolean => {
    const snap = getViewerViewportSnapshotFromStore();
    const bounds = snap ? getViewerBoundsFromSnapshot(snap) : null;
    const zoom = snap ? orthographicZoomToNumber(snap.viewState.zoom) : null;
    const target = snap?.viewState.target;
    const viewStateCanon =
      snap &&
      zoom !== null &&
      Array.isArray(target) &&
      target.length >= 3 &&
      typeof target[0] === "number" &&
      typeof target[1] === "number" &&
      typeof target[2] === "number"
        ? {
            zoom,
            target: [target[0], target[1], target[2]] as [
              number,
              number,
              number,
            ],
          }
        : null;

    if (!bounds || !viewStateCanon) {
      const st = useAppStore.getState();
      const doc = useDocumentStore.getState();
      const im = doc.images[0];
      const f = effectiveWorldFrame(
        st.viewerWorldFrame,
        im?.sizeX ?? 0,
        im?.sizeY ?? 0,
      );
      console.warn(
        "[Minerva] waypoint view not saved: no bounds from viewer (camera/size not ready). " +
          "Try pan/zoom once or reload.",
        {
          source,
          index,
          viewerViewState: st.viewerViewState,
          viewerViewportSize: st.viewerViewportSize,
          viewerWorldFrame: st.viewerWorldFrame,
          imageWidth: f.worldWidth,
          imageHeight: f.worldHeight,
        },
      );
      return false;
    }
    const loaded = useAppStore.getState().viewerImageLayersLoaded;
    const thumbnail = loaded ? captureSquareViewportThumbnail() : null;
    const vsPixels = viewStateToPixels(viewStateCanon, frame);
    const boundsPixels = {
      x0: bounds.x0 / frame.umPerPixelX,
      x1: bounds.x1 / frame.umPerPixelX,
      y0: bounds.y0 / frame.umPerPixelY,
      y1: bounds.y1 / frame.umPerPixelY,
    };

    updateStory(index, {
      Bounds: boundsPixels,
      ViewState: vsPixels,
      Pan: undefined,
      Zoom: undefined,
      ...(thumbnail ? { ThumbnailDataUrl: thumbnail } : {}),
    });
    if (!loaded) {
      saveThumbnailOnlyToStory(index, 0);
    }
    return true;
  };

  const saveThumbnailOnlyToStory = (index: number, attempt = 0) => {
    if (attempt > 100) return;
    const doc = useDocumentStore.getState();
    if (index < 0 || index >= doc.waypoints.length) return;
    const store = useAppStore.getState();
    if (!store.viewerImageLayersLoaded) {
      window.setTimeout(
        () => saveThumbnailOnlyToStory(index, attempt + 1),
        200,
      );
      return;
    }
    const thumbnail = captureSquareViewportThumbnail();
    if (!thumbnail) return;
    updateStory(index, { ThumbnailDataUrl: thumbnail });
  };

  const applyStoryChannelGroup = React.useCallback(
    (story: Waypoint | undefined) => {
      if (!story || channelGroups.length === 0) return;
      const foundGroup =
        (story.groupId &&
          channelGroups.find((group) => group.id === story.groupId)) ||
        channelGroups[0];
      if (foundGroup) showOnlyChannelGroup(foundGroup.id);
    },
    [channelGroups, showOnlyChannelGroup],
  );

  /** Retake the thumbnail once the camera settles (unless set, or `overwriteView`). */
  const scheduleThumbnailCaptureForStory = (
    index: number,
    overwriteView = false,
    delayMs = 1100,
  ) => {
    if (pendingThumbnailCaptureTimeoutRef.current !== null) {
      window.clearTimeout(pendingThumbnailCaptureTimeoutRef.current);
      pendingThumbnailCaptureTimeoutRef.current = null;
    }
    pendingThumbnailCaptureTimeoutRef.current = window.setTimeout(() => {
      pendingThumbnailCaptureTimeoutRef.current = null;
      const state = useAppStore.getState();
      if (state.activeStoryIndex !== index) {
        return;
      }
      const story = documentWaypoints(useDocumentStore.getState())[index];
      if (!story) return;
      if (!overwriteView && story.thumbnail) return;
      saveThumbnailOnlyToStory(index);
    }, delayMs);
  };

  const showStoryIndex = React.useCallback(
    (index: number) => {
      const priorActive = useAppStore.getState().activeStoryIndex;
      if (
        priorActive !== null &&
        priorActive !== index &&
        pendingThumbnailCaptureTimeoutRef.current !== null
      ) {
        window.clearTimeout(pendingThumbnailCaptureTimeoutRef.current);
        pendingThumbnailCaptureTimeoutRef.current = null;
      }

      setActiveStory(index);

      const storyForNav = documentWaypoints(useDocumentStore.getState())[index];
      applyStoryChannelGroup(storyForNav);
      if (storyForNav && imageWidth > 0 && imageHeight > 0) {
        const auth = useAppStore
          .getState()
          .waypointAuthoring.get(storyForNav.id);
        setTargetWaypointCamera(waypointToConfigWaypoint(storyForNav, auth));
      }
      return storyForNav;
    },
    [
      applyStoryChannelGroup,
      imageHeight,
      imageWidth,
      setActiveStory,
      setTargetWaypointCamera,
    ],
  );

  const activateStoryIndex = (
    index: number,
    shouldCaptureThumbnail = false,
  ) => {
    const storyForNav = showStoryIndex(index);
    // Only grab the preview image after the camera settles — never rewrite
    // Bounds/ViewState on row select (use save-view control on the row to persist camera).
    if (shouldCaptureThumbnail && !storyForNav?.thumbnail) {
      scheduleThumbnailCaptureForStory(index);
    }
  };

  const openDetailForStoryId = React.useCallback(
    (storyId: string) => {
      const index = waypoints.findIndex((s) => s.id === storyId);
      if (index === -1) return;
      showStoryIndex(index);
      setDetailStoryId(storyId);
    },
    [showStoryIndex, waypoints],
  );

  // From the player's "Edit this story" or an annotation import: once the
  // story and its image are loaded, open that waypoint (the camera needs the image).
  React.useEffect(() => {
    if (!editWaypointOnOpen || imageWidth <= 0 || imageHeight <= 0) return;
    if (!waypoints.some((s) => s.id === editWaypointOnOpen)) return;
    setEditWaypointOnOpen(null);
    openDetailForStoryId(editWaypointOnOpen);
  }, [
    editWaypointOnOpen,
    imageHeight,
    imageWidth,
    openDetailForStoryId,
    setEditWaypointOnOpen,
    waypoints,
  ]);

  const handleOverwriteView = (index: number) => {
    const saved = saveCurrentViewToStory(index, "handleOverwriteView");
    if (!saved) return;
    const app = useAppStore.getState();
    const openIndex = waypoints.findIndex((w) => w.id === app.openWaypointId);
    const canvasIndex = openIndex >= 0 ? openIndex : (activeStoryIndex ?? 0);
    setActiveStory(index);
    flashSquareOverlay();
    scheduleThumbnailCaptureForStory(index, true, 150);
    // The canvas still shows `canvasIndex` until the effect runs. Persisting
    // any other row would copy those shapes onto it.
    if (canvasIndex === index) {
      persistImportedShapesToStory(index);
    }
  };

  const handleAddWaypoint = () => {
    const storyIndex = waypoints.length;
    const app = useAppStore.getState();
    const currentGroup =
      channelGroups.find((group) => group.id === app.activeChannelGroupId) ||
      channelGroups[0];
    const activeWaypoint =
      app.activeStoryIndex == null
        ? undefined
        : waypoints[app.activeStoryIndex];
    const newWaypoint: ConfigWaypoint = {
      id: crypto.randomUUID(),
      State: { Expanded: true },
      Name: `Waypoint ${storyIndex + 1}`,
      Content: "",
      groupId: currentGroup?.id,
      shapeIds: [],
      classViews: structuredClone(activeWaypoint?.classViews ?? []),
    };

    addStory(newWaypoint);
    // Capture the live camera immediately so jumps between this and other
    // waypoints have a distinct Bounds/ViewState (not the shared full-image default).
    saveCurrentViewToStory(storyIndex, "handleAddWaypoint");
    activateStoryIndex(storyIndex, true);
    setDetailStoryId(newWaypoint.id);
  };

  const handleReorder = (dragged: Active, over: Over | null) => {
    if (!over) return;
    const indexOf = (id: unknown) => waypoints.findIndex((s) => s.id === id);
    const fromIndex = indexOf(dragged.id);
    const toIndex = indexOf(over.id);
    // Gone between pickup and drop (undo): splice treats -1 as the last row.
    if (fromIndex === -1 || toIndex === -1) return;
    reorderStories(fromIndex, toIndex);
  };

  // TruncatedName hands over a trimmed, changed name; an empty one keeps the old.
  const renameWaypoint = (index: number, name: string) => {
    if (name) updateStory(index, { Name: name });
  };

  const renderList = () => (
    <DragDrop sortable={waypoints.map((s) => s.id)} onDrop={handleReorder}>
      <CompactHeader
        actions={
          <PanelIconButton
            onClick={handleAddWaypoint}
            title="Add waypoint"
            aria-label="Add waypoint"
          >
            <PlusIcon aria-hidden />
          </PanelIconButton>
        }
      />
      {waypoints.length === 0 ? (
        <div className={panel.emptyMessage}>No waypoints yet.</div>
      ) : (
        <ul
          className={cx(
            styles.rows,
            panel.authorPanelBody,
            panel.thinScrollbar,
          )}
        >
          {waypoints.map((story, index) => {
            const annotationCount = countWaypointAnnotations(story);
            return (
              <SortableRow
                key={story.id}
                id={story.id}
                label={story.title}
                className={cx(
                  styles.compactRow,
                  minervaTheme.quietRow,
                  activeStoryIndex === index && minervaTheme.selectLeft,
                )}
              >
                <PanelIconButton
                  variant="row"
                  className={styles.rowOpenDetailButton}
                  title="Edit waypoint"
                  aria-label={`Edit ${story.title}`}
                  onClick={() => openDetailForStoryId(story.id)}
                >
                  <ChevronIcon direction="right" />
                </PanelIconButton>
                {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: a click selects it (by keyboard, its name's button); a double-click (not in its rename box) opens it, as Edit does. */}
                <div
                  className={styles.rowMain}
                  onClick={(e) => {
                    // Its name, pencil and rename box handle their own.
                    if (
                      e.target instanceof Element &&
                      e.target.closest("button, input, label")
                    )
                      return;
                    activateStoryIndex(index, true);
                  }}
                  onDoubleClick={(e) => {
                    if (e.target instanceof HTMLInputElement) return;
                    openDetailForStoryId(story.id);
                  }}
                >
                  {story.thumbnail ? (
                    <img
                      className={cx(minervaTheme.surface, styles.rowThumbnail)}
                      src={story.thumbnail}
                      width={WAYPOINT_THUMBNAIL_PIXEL_SIZE}
                      height={WAYPOINT_THUMBNAIL_PIXEL_SIZE}
                      alt=""
                      aria-hidden
                    />
                  ) : (
                    <div
                      className={cx(minervaTheme.surface, styles.rowThumbnail)}
                      aria-hidden
                    />
                  )}
                  <div className={styles.rowTextStack}>
                    <div className={styles.rowTitleRow}>
                      <TruncatedName
                        name={story.title}
                        onRenamed={(name) => renameWaypoint(index, name)}
                      >
                        {(text, id) => (
                          <button
                            type="button"
                            id={id}
                            className={cx(
                              minervaTheme.focusRing,
                              minervaTheme.bare,
                              styles.nameButton,
                            )}
                            onClick={() => activateStoryIndex(index, true)}
                          >
                            {text}
                          </button>
                        )}
                      </TruncatedName>
                      <span
                        className={cx(
                          minervaTheme.surface,
                          styles.annotationBadge,
                        )}
                        title={annotationCountLabel(annotationCount)}
                      >
                        <AnnotationsIcon aria-hidden />
                        {annotationCount}
                      </span>
                    </div>
                    <span className={styles.rowContent}>
                      {story.content ?? ""}
                    </span>
                  </div>
                </div>
                <div className={styles.rowActions}>
                  <PanelIconButton
                    variant="row"
                    title="Update viewport"
                    aria-label={`Update viewport of ${story.title}`}
                    onClick={() => handleOverwriteView(index)}
                  >
                    <OverwriteViewIcon aria-hidden />
                  </PanelIconButton>
                  <PanelIconButton
                    variant="row"
                    title="Delete waypoint"
                    aria-label={`Delete ${story.title}`}
                    onClick={() => removeStory(index)}
                  >
                    <TrashIcon aria-hidden />
                  </PanelIconButton>
                </div>
              </SortableRow>
            );
          })}
        </ul>
      )}
    </DragDrop>
  );

  const renderDetail = (story: Waypoint, index: number) => {
    const group =
      channelGroups.find((g) => g.id === story.groupId) ?? channelGroups[0];
    // Classes only for masks in this waypoint's group that have a table.
    const classTables = featureTables.filter((table) =>
      group?.channels.some((gc) => gc.channelId === table.sourceChannelId),
    );
    return (
      <div className={styles.detailView}>
        <div className={styles.detailHeader}>
          <PanelActionButton onClick={() => setDetailStoryId(null)}>
            <ChevronIcon direction="left" />
            Back
          </PanelActionButton>
          <TruncatedName
            name={story.title}
            className={styles.detailTitle}
            onRenamed={(name) => renameWaypoint(index, name)}
          >
            {(text, id, rename) => (
              <button
                type="button"
                id={id}
                className={cx(
                  minervaTheme.focusRing,
                  minervaTheme.bare,
                  styles.nameButton,
                )}
                onClick={rename}
              >
                {text}
              </button>
            )}
          </TruncatedName>
        </div>
        {/* Keyed: another waypoint starts at the top, its sections open. */}
        <div
          key={story.id}
          className={cx(styles.detailBody, panel.thinScrollbar)}
        >
          {group ? (
            <ChannelGroupPicker
              groups={channelGroups}
              selected={group}
              sourceChannels={sourceChannels}
              onPick={(groupId) => {
                updateStory(index, { groupId });
                showOnlyChannelGroup(groupId);
                scheduleThumbnailCaptureForStory(index, true);
              }}
            />
          ) : null}
          <DetailSection title="Markdown">
            <WaypointContentEditor story={story} storyIndex={index} />
          </DetailSection>
          {classTables.length > 0 ? (
            <DetailSection title="Classes" count={classTables.length}>
              <WaypointClassViews
                waypoint={story}
                featureTables={classTables}
              />
            </DetailSection>
          ) : null}
          <DetailSection
            title="Annotations"
            count={countWaypointAnnotations(story)}
          >
            <WaypointAnnotationEditor />
          </DetailSection>
        </div>
      </div>
    );
  };

  return (
    <div className={panel.authorPanel}>
      {detailStory ? renderDetail(detailStory, detailStoryIndex) : renderList()}
    </div>
  );
};

export { WaypointsList };
