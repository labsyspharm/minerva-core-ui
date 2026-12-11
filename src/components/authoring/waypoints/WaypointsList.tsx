import type { Active, Over } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import { WaypointClassViews } from "@/components/shared/channel/FeatureTable";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { PlusIcon } from "@/components/shared/common/PlusIcon";
import { TrashIcon } from "@/components/shared/common/TrashIcon";
import { cx } from "@/components/shared/cx";
import { DragDrop, draggingClass } from "@/components/shared/DragDrop";
import JumpToViewIcon from "@/components/shared/icons/jump-to-view.svg?react";
import OverwriteViewIcon from "@/components/shared/icons/overwrite-view.svg?react";
import AnnotationsIcon from "@/components/shared/icons/shapes.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { CompactHeader } from "@/components/shared/panel/CompactHeader";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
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
import { getActiveVolumeView } from "@/lib/volume/volumeViewerBridge";
import { WAYPOINT_THUMBNAIL_PIXEL_SIZE } from "@/lib/waypoints/waypointThumbnail";
import { WaypointAnnotationEditor } from "./WaypointAnnotationEditor";
import { WaypointContentEditor } from "./WaypointContentEditor";
import styles from "./WaypointsList.module.css";

export type WaypointsListProps = {
  viewOnly?: boolean;
};

const countWaypointAnnotations = (story: Waypoint) =>
  story.shapeIds?.length ?? 0;

const annotationCountLabel = (count: number) =>
  `${count} ${count === 1 ? "annotation" : "annotations"}`;

/** A waypoint row, led by the handle that reorders it (none when `disabled`). */
function SortableRow(props: {
  id: string;
  label: string;
  disabled: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const sortable = useSortable({
    id: props.id,
    disabled: props.disabled,
    // Read out while dragged or dropped on (`DragDrop`).
    data: { name: props.label },
  });
  return (
    <li
      ref={sortable.setNodeRef}
      className={cx(
        props.className,
        // A column for the handle.
        !props.disabled && styles.compactRowEditable,
        sortable.isDragging && draggingClass,
      )}
      style={{
        transform: CSS.Translate.toString(sortable.transform),
        transition: sortable.transition,
      }}
    >
      {props.disabled ? null : (
        <button
          type="button"
          ref={sortable.setActivatorNodeRef}
          className={styles.dragHandle}
          title="Reorder"
          {...sortable.attributes}
          {...sortable.listeners}
          aria-label={`Reorder ${props.label}`}
        >
          ⋮⋮
        </button>
      )}
      {props.children}
    </li>
  );
}

/** A box in the waypoint detail: its header folds it away. */
function DetailSection(props: {
  title: string;
  count?: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={cx(styles.detailCollapsible, minervaTheme.surface)}>
      <button
        type="button"
        className={cx(minervaTheme.focusRing, styles.detailCollapsibleHeader)}
        aria-expanded={props.open}
        onClick={props.onToggle}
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
      {props.open ? props.children : null}
    </div>
  );
}

function channelNamesForGroup(
  group: ChannelGroup,
  sourceChannels: Channel[],
): string[] {
  return (group.channels ?? [])
    .map((gc) => findSourceChannel(sourceChannels, gc.channelId))
    .filter((sc): sc is Channel => sc != null)
    .map((sc) => sc.name);
}

const WaypointsList = (props: WaypointsListProps) => {
  const { viewOnly } = props;
  const canEdit = !viewOnly;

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
  } = useAppStore();

  const previousDetailStoryIdRef = React.useRef<string | null>(null);

  const detailBodyRef = React.useRef<HTMLDivElement | null>(null);
  const detailTitleFieldId = React.useId();
  const detailGroupFieldId = React.useId();
  const channelGroupDropdownRef = React.useRef<HTMLDivElement | null>(null);

  const [channelGroupMenuOpen, setChannelGroupMenuOpen] = React.useState(false);

  // Detail view state (master-detail).
  const [detailStoryId, setDetailStoryId] = React.useState<string | null>(null);

  // Detail sections folded away (by name); a newly opened waypoint shows all.
  const [folded, setFolded] = React.useState<Record<string, boolean>>({});
  const fold = (name: string) => ({
    open: !folded[name],
    onToggle: () => setFolded((f) => ({ ...f, [name]: !f[name] })),
  });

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

  React.useEffect(() => {
    if (detailStoryId) setFolded({});
    setChannelGroupMenuOpen(false);
  }, [detailStoryId]);

  React.useEffect(() => {
    if (!channelGroupMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = channelGroupDropdownRef.current;
      if (root && !root.contains(event.target as Node)) {
        setChannelGroupMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setChannelGroupMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [channelGroupMenuOpen]);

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
    const volumeView = getActiveVolumeView();
    if (volumeView) {
      updateStory(index, { View3d: volumeView.capture() });
      saveThumbnailOnlyToStory(index);
      return true;
    }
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

  const scheduleThumbnailCaptureForStory = (
    index: number,
    overwriteView = false,
    thumbnailOnly = false,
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
      if (thumbnailOnly) {
        saveThumbnailOnlyToStory(index);
        return;
      }
      saveCurrentViewToStory(index, "scheduleThumbnail.full");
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
      scheduleThumbnailCaptureForStory(index, false, true, 1100);
    }
  };

  const openDetailForStoryId = React.useCallback(
    (storyId: string) => {
      if (!canEdit) return;

      const index = waypoints.findIndex((s) => s.id === storyId);
      if (index === -1) return;

      showStoryIndex(index);
      setDetailStoryId(storyId);

      // Slide-to-top behavior: ensure detail scroll starts at the top.
      requestAnimationFrame(() => {
        detailBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
      });
    },
    [canEdit, showStoryIndex, waypoints],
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

  const handleOverwriteView = (
    index: number,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    event.preventDefault();
    const saved = saveCurrentViewToStory(index, "handleOverwriteView");
    if (!saved) return;
    const app = useAppStore.getState();
    const openIndex = waypoints.findIndex((w) => w.id === app.openWaypointId);
    const canvasIndex = openIndex >= 0 ? openIndex : (activeStoryIndex ?? 0);
    setActiveStory(index);
    flashSquareOverlay();
    scheduleThumbnailCaptureForStory(index, true, true, 150);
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

    requestAnimationFrame(() => {
      detailBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
    });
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

  const listHeader = (
    <CompactHeader
      actions={
        canEdit ? (
          <PanelIconButton
            onClick={handleAddWaypoint}
            title="Add waypoint"
            aria-label="Add waypoint"
          >
            <PlusIcon />
          </PanelIconButton>
        ) : undefined
      }
    />
  );

  const renderList = () => (
    <DragDrop sortable={waypoints.map((s) => s.id)} onDrop={handleReorder}>
      {listHeader}
      {waypoints.length === 0 ? (
        <div className={panel.emptyMessage}>No waypoints yet</div>
      ) : (
        <ul
          className={cx(
            styles.rows,
            panel.authorPanelBody,
            panel.thinScrollbar,
          )}
        >
          {waypoints.map((story, index) => {
            const storyId = story.id;
            const annotationCount = countWaypointAnnotations(story);
            const annotationTitle = annotationCountLabel(annotationCount);
            const isActive = activeStoryIndex === index;

            return (
              <SortableRow
                key={storyId}
                id={storyId}
                label={story.title}
                disabled={!canEdit}
                className={cx(
                  styles.compactRow,
                  isActive && minervaTheme.selectLeft,
                )}
              >
                {canEdit ? (
                  <PanelIconButton
                    variant="row"
                    className={styles.rowOpenDetailButton}
                    title="Edit waypoint"
                    onClick={() => openDetailForStoryId(storyId)}
                  >
                    <ChevronIcon direction="right" />
                  </PanelIconButton>
                ) : (
                  <div className={styles.rowChevronSpacer} aria-hidden />
                )}

                <button
                  type="button"
                  className={`${minervaTheme.focusRing} ${styles.rowMainHit}`}
                  aria-label={`Select ${story.title}`}
                  onClick={() => activateStoryIndex(index, true)}
                  onDoubleClick={() => openDetailForStoryId(storyId)}
                >
                  {story.thumbnail ? (
                    <img
                      className={`${minervaTheme.surface} ${styles.rowThumbnail}`}
                      src={story.thumbnail}
                      width={WAYPOINT_THUMBNAIL_PIXEL_SIZE}
                      height={WAYPOINT_THUMBNAIL_PIXEL_SIZE}
                      alt=""
                      aria-hidden
                    />
                  ) : (
                    <div
                      className={`${minervaTheme.surface} ${styles.rowThumbnail}`}
                      aria-hidden
                    />
                  )}
                  <div className={styles.rowTextStack}>
                    <div className={styles.rowTitleRow}>
                      <span className={styles.rowTitle} title={story.title}>
                        {story.title}
                      </span>
                      <span
                        className={`${minervaTheme.surface} ${styles.annotationBadge}`}
                        title={annotationTitle}
                      >
                        <span className={styles.visuallyHidden}>
                          {annotationTitle}
                        </span>
                        <AnnotationsIcon
                          className={styles.annotationIcon}
                          aria-hidden
                        />
                        <span className={styles.annotationCount} aria-hidden>
                          {annotationCount}
                        </span>
                      </span>
                    </div>
                    <span
                      className={styles.rowContent}
                      title={story.content ?? ""}
                    >
                      {story.content ?? ""}
                    </span>
                  </div>
                </button>
                <div className={styles.rowViewportActions}>
                  <PanelIconButton
                    variant="row"
                    onClick={() => activateStoryIndex(index)}
                  >
                    <JumpToViewIcon width={14} height={14} aria-hidden />
                    <span className={styles.visuallyHidden}>
                      Jump to waypoint view
                    </span>
                  </PanelIconButton>
                  <PanelIconButton
                    variant="row"
                    onClick={(event) => handleOverwriteView(index, event)}
                  >
                    <OverwriteViewIcon width={14} height={14} aria-hidden />
                    <span className={styles.visuallyHidden}>
                      Update viewport
                    </span>
                  </PanelIconButton>
                  {canEdit ? (
                    <PanelIconButton
                      variant="row"
                      title="Delete waypoint"
                      aria-label={`Delete ${story.title}`}
                      onClick={() => removeStory(index)}
                    >
                      <TrashIcon size={14} />
                    </PanelIconButton>
                  ) : null}
                </div>
              </SortableRow>
            );
          })}
        </ul>
      )}
    </DragDrop>
  );

  const renderDetail = () => {
    if (!detailStory) return renderList();

    const detailAnnotationCount = countWaypointAnnotations(detailStory);

    const handleDetailTitleBlur = (
      event: React.FocusEvent<HTMLInputElement>,
    ) => {
      if (!canEdit) return;
      const raw = event.target.value;
      const trimmed = raw.trim();
      if (trimmed === "") {
        updateStory(detailStoryIndex, { Name: "Untitled waypoint" });
      } else if (trimmed !== raw) {
        updateStory(detailStoryIndex, { Name: trimmed });
      }
    };

    let selectedGroupUuid: string | undefined;
    let selectedGroup: ChannelGroup | undefined;
    let selectedChannelsSubtitle = "";
    if (channelGroups.length > 0) {
      selectedGroup =
        channelGroups.find((group) => group.id === detailStory.groupId) ??
        channelGroups[0];
      selectedGroupUuid = selectedGroup.id;
      const selectedChannelNames = channelNamesForGroup(
        selectedGroup,
        sourceChannels,
      );
      selectedChannelsSubtitle = selectedChannelNames.join(", ");
    }
    // Classes only for masks in this waypoint's group that have a table.
    const classTables = featureTables.filter((table) =>
      selectedGroup?.channels.some(
        (gc) => gc.channelId === table.sourceChannelId,
      ),
    );

    const selectChannelGroupByUuid = (nextGroupUuid: string) => {
      const nextGroup = channelGroups.find(
        (group) => group.id === nextGroupUuid,
      );
      if (!nextGroup) return;
      updateStory(detailStoryIndex, { groupId: nextGroup.id });
      showOnlyChannelGroup(nextGroup.id);
      setChannelGroupMenuOpen(false);
      scheduleThumbnailCaptureForStory(detailStoryIndex, true, true, 1100);
    };

    return (
      <div className={styles.detailView}>
        <div className={styles.detailHeader}>
          <button
            type="button"
            className={`${minervaTheme.focusRing} ${styles.backButton}`}
            onClick={() => setDetailStoryId(null)}
          >
            <ChevronIcon direction="left" />
            <span>Back</span>
          </button>
          <div className={styles.detailTitle} title={detailStory.title}>
            {detailStory.title}
          </div>
        </div>

        <div
          className={cx(styles.detailBody, panel.thinScrollbar)}
          ref={detailBodyRef}
        >
          <div className={styles.detailBodyInner}>
            <div
              className={`${minervaTheme.surface} ${styles.detailTitleFieldWrap}`}
            >
              <label
                className={styles.detailTitleLabel}
                htmlFor={detailTitleFieldId}
              >
                Title
              </label>
              <input
                id={detailTitleFieldId}
                className={`${minervaTheme.input} ${styles.detailTitleInput}`}
                type="text"
                value={detailStory.title ?? ""}
                onChange={(e) =>
                  updateStory(detailStoryIndex, { Name: e.target.value })
                }
                onBlur={handleDetailTitleBlur}
                maxLength={200}
                disabled={!canEdit}
                autoComplete="off"
                spellCheck={true}
                placeholder="Waypoint title"
              />
            </div>
            {channelGroups.length > 0 ? (
              <div
                className={`${minervaTheme.surface} ${styles.detailTitleFieldWrap}`}
              >
                <label
                  className={styles.detailTitleLabel}
                  htmlFor={detailGroupFieldId}
                >
                  Channel group
                </label>
                <div
                  className={styles.channelGroupDropdown}
                  ref={channelGroupDropdownRef}
                >
                  <button
                    type="button"
                    id={detailGroupFieldId}
                    className={`${minervaTheme.input} ${minervaTheme.focusRing} ${styles.channelGroupDropdownTrigger}`}
                    aria-haspopup="listbox"
                    aria-expanded={channelGroupMenuOpen}
                    disabled={!canEdit}
                    onClick={() => setChannelGroupMenuOpen((open) => !open)}
                  >
                    <span className={styles.channelGroupDropdownTriggerMain}>
                      <span className={styles.channelGroupDropdownTitle}>
                        {selectedGroup.name}
                      </span>
                      <span className={styles.channelGroupDropdownChannels}>
                        {selectedChannelsSubtitle || "—"}
                      </span>
                    </span>
                    <ChevronIcon
                      direction={channelGroupMenuOpen ? "up" : "down"}
                      className={styles.channelGroupDropdownChevron}
                    />
                  </button>
                  {channelGroupMenuOpen ? (
                    <div
                      className={`${minervaTheme.menu} ${styles.channelGroupDropdownMenu}`}
                      role="listbox"
                      aria-label="Channel groups"
                    >
                      {channelGroups.map((group) => {
                        const names = channelNamesForGroup(
                          group,
                          sourceChannels,
                        );
                        const subtitle = names.join(", ");
                        const isSelected = group.id === selectedGroupUuid;
                        return (
                          <div
                            key={group.id}
                            className={styles.channelGroupDropdownItem}
                          >
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              className={cx(
                                minervaTheme.menuItem,
                                styles.channelGroupDropdownOption,
                                isSelected && minervaTheme.selectLeft,
                              )}
                              onClick={() => selectChannelGroupByUuid(group.id)}
                            >
                              <span
                                className={styles.channelGroupDropdownTitle}
                              >
                                {group.name}
                              </span>
                              <span
                                className={styles.channelGroupDropdownChannels}
                              >
                                {subtitle || "—"}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
            <DetailSection title="Markdown" {...fold("markdown")}>
              <WaypointContentEditor
                key={detailStory.id}
                variant="detail"
                story={detailStory}
                storyIndex={detailStoryIndex}
              />
            </DetailSection>
            {classTables.length > 0 ? (
              <DetailSection
                title="Classes"
                count={classTables.length}
                {...fold("classes")}
              >
                <WaypointClassViews
                  waypoint={detailStory}
                  featureTables={classTables}
                  readOnly={!canEdit}
                />
              </DetailSection>
            ) : null}
            <DetailSection
              title="Annotations"
              count={detailAnnotationCount}
              {...fold("annotations")}
            >
              <WaypointAnnotationEditor
                embeddedInScrollParent
                story={detailStory}
                storyIndex={detailStoryIndex}
              />
            </DetailSection>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={panel.authorPanel}>
      {detailStoryId ? renderDetail() : renderList()}
    </div>
  );
};

export { WaypointsList };
