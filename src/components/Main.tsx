import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ImagesTab } from "@/components/authoring/imagesTab/ImagesTab";
import { StoryTitleBar } from "@/components/authoring/StoryTitleBar";
import {
  ConsumePendingLibraryImport,
  hasPendingLibraryImport,
  MinervaLibraryPage,
} from "@/components/library/MinervaLibraryPage";
import { PlaybackModeView } from "@/components/playback/PlaybackModeView";
import { ChannelEditingProvider } from "@/components/shared/channel/ChannelEditing";
import { Dialog } from "@/components/shared/Dialog";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import type {
  OmeImportRequest,
  OmeImportResult,
} from "@/components/shared/Upload";
import { Upload } from "@/components/shared/Upload";
import { ImageViewer } from "@/components/shared/viewer/ImageViewer";
import type { ConfigSourceDistribution } from "@/lib/authoring/config";
import { extractChannels } from "@/lib/authoring/config";
import {
  detachRemovedFeatureTables,
  hydrateFeatureTables,
} from "@/lib/featureTable";
import {
  applyVisibilityTransition,
  buildCompositedIntensityLayers,
  diffChannelIds,
  diffGroupRowIds,
  type VisibilityTransition,
} from "@/lib/imaging/channelCompositor";
import { isGmmEligible, isImageChannel } from "@/lib/imaging/channelKind";
import {
  JPEG_OME_TIFF_CONTRAST_IMAGE_SOURCE,
  JPEG_OME_TIFF_IMAGE_SOURCE,
  jpegTransferFromImageSource,
} from "@/lib/imaging/cubeRootEncoding";
import {
  loadDicomWeb,
  normalizeDicomWebSeriesUrl,
  parseDicomWeb,
} from "@/lib/imaging/dicom.js";
import type { DicomIndex, DicomLoader } from "@/lib/imaging/dicomIndex";
import {
  fileInDirectory,
  hasAuthorShellSupport,
  hasDirectoryPickerAccess,
  loadOmeLoaderForRole,
} from "@/lib/imaging/filesystem";
import { channelFloatRange } from "@/lib/imaging/floatRange";
import {
  clearGmmScheduler,
  ensureGmm,
  isGroupRowAwaitingFit,
  reconcileGmm,
} from "@/lib/imaging/gmmScheduler";
import {
  clearOmeHistogramCache,
  ensureOmeHistogramDistributions,
  mergeHistogramsIntoSourceChannelsByChannelId,
} from "@/lib/imaging/histogramLazy";
import { hydrateDocumentLoaders } from "@/lib/imaging/hydrateDocumentLoaders";
import {
  duplicateImportError,
  findDuplicateImportTarget,
} from "@/lib/imaging/importSourceMatch";
import type {
  JpegLoaderEntry,
  LoaderEntry,
  OmeLoaderEntry,
} from "@/lib/imaging/loaderEntries";
import {
  isRelativeOmeTiffUrl,
  jpegLoaderEntriesFromImages,
} from "@/lib/imaging/loadJpegFromDocument";
import { sharedOmeDecodePool } from "@/lib/imaging/omeDecodePool";
import {
  applyPaletteToFlatImportImages,
  buildOmeImportSlice,
  finalizeAppendedIntensityGroups,
  type OmeImageSource,
  replaceOmeImageInDocument,
} from "@/lib/imaging/omeImportPipeline";
import { getOmeTiffImageDescriptionOmeXml } from "@/lib/imaging/omeTiff";
import {
  applySharedImportPaletteToChannelGroups,
  ensureInitPalette,
  reconcileUngroupedStackPalette,
  resetInitPalette,
  warmupPsudoPalette,
} from "@/lib/imaging/psudoPalette";
import { useViewerLayers } from "@/lib/imaging/viewerLayers";
import { effectiveWorldFrame } from "@/lib/imaging/worldFrame";
import { bootstrapStoryPersistence } from "@/lib/persistence/bootstrap";
import { getFileHandle, putFileHandle } from "@/lib/persistence/fileHandles";
import {
  locatedFileStorageKey,
  persistLocalImageHandle,
} from "@/lib/persistence/imageHandles";
import {
  isBlankOrUntitledStoryTitle,
  saveStoryDocument,
  UNTITLED_STORY,
} from "@/lib/persistence/storyPersistence";
import { useStoryAutoSave } from "@/lib/persistence/useAutoSave";
import { useImageFileHandle } from "@/lib/persistence/useImageFileHandle";
import { applyOmeRoisFromLoaderToWaypoint } from "@/lib/shapes/applyOmeRoisToDocument";
import { useAppStore } from "@/lib/stores/appStore";
import type { Image } from "@/lib/stores/documentSchema";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import {
  documentShapes,
  documentSourceChannels,
  documentWaypoints,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { syncAppStoreChannelMirrorsFromDocument } from "@/lib/stores/documentUndo";
import {
  applyLoaderPixelSizeToImage,
  applySourceChannelsToImages,
  firstImageNameForStoryTitle,
  removeImageFromDocument,
  setImageBasename,
  setImageContentRole,
  setImageSource,
  waypointsToConfigWaypoints,
} from "@/lib/stores/storeUtils";
import {
  getStoryRootHandle,
  isStoryRootHandleUsable,
  listExistingPyramidFolders,
  reconnectStoryRootFromPicker,
  setStoryRootHandle,
  storyNeedsLocalJpegRoot,
  storyRootHandleKey,
  storyRootNeedsPermission,
  tileFetcherForDirectory,
} from "@/lib/storyExport/importStoryFolder";
import {
  canExportWithRemoteUrls,
  LINKED_EXPORT_NEEDS_URLS,
  type StoryExportMode,
} from "@/lib/storyExport/storyBundle";
import { ensureDefaultWaypoint } from "@/lib/waypoints/ensureDefaultWaypoint";
import {
  applyWaypointSeedAction,
  planWaypointConfigSeedTick,
  type WaypointSeedMirror,
} from "@/lib/waypoints/seedWaypointConfig";
import {
  rootRouteApi,
  StoryIdUrlSync,
  useUrlStoryId,
} from "@/router/appRouter";
import styles from "./Main.module.css";

/** When the story title is still blank/untitled, name it after the first image. */
function maybeDefaultStoryTitleFromFirstImage(): void {
  const doc = useDocumentStore.getState();
  if (!isBlankOrUntitledStoryTitle(doc.metadata.title)) return;
  const name = firstImageNameForStoryTitle(doc.images);
  if (!name) return;
  doc.setMetadata({ title: name });
}

/** Shared post-import document side effects after images land in the store. */
function afterImageImportDocumentEffects(): void {
  maybeDefaultStoryTitleFromFirstImage();
  ensureDefaultWaypoint();
}

function reconcileLoaderEntries<T extends { sourceImageId: string }>(
  current: T[],
  expectedIds: ReadonlySet<string>,
  incoming: T[] = [],
): T[] {
  const incomingIds = new Set(incoming.map((entry) => entry.sourceImageId));
  const next = [
    ...current.filter(
      (entry) =>
        expectedIds.has(entry.sourceImageId) &&
        !incomingIds.has(entry.sourceImageId),
    ),
    ...incoming,
  ];
  return next.length === current.length &&
    next.every((entry, index) => entry === current[index])
    ? current
    : next;
}

const StoryPersistenceRoot = ({ children }: { children: React.ReactNode }) => {
  const [ready, setReady] = useState(false);
  // Only the story the page loaded on; later URLs are StoryIdUrlSync's.
  const [initialStoryId] = useState(useUrlStoryId());
  useEffect(() => {
    void bootstrapStoryPersistence(initialStoryId).then(() => setReady(true));
  }, [initialStoryId]);
  if (!ready) {
    return <div className={styles.retrieving}>Loading stories…</div>;
  }
  return (
    <>
      <StoryIdUrlSync />
      {children}
    </>
  );
};

/** Rebuild Viv / DICOM loaders from persisted image rows (after Dexie load / refresh). */
async function hydrateLoadersFromImages(
  images: Image[],
  requestPermission = false,
): Promise<
  Awaited<ReturnType<typeof hydrateDocumentLoaders>> & {
    missingStoryRoot: boolean;
  }
> {
  const storyId = useDocumentStore.getState().activeStoryId;
  const rootOpts = { requestPermission, mode: "read" as const };
  const storedRoot = await getStoryRootHandle(storyId, rootOpts);
  const root =
    storedRoot && (await isStoryRootHandleUsable(storedRoot))
      ? storedRoot
      : undefined;
  const missingStoryRoot = storyNeedsLocalJpegRoot(images) && !root;
  // Asked once, and only when a relative TIFF needs the folder.
  let rootDenied: Promise<boolean> | undefined;
  const result = await hydrateDocumentLoaders(images, {
    channelGroups: useDocumentStore.getState().channelGroups,
    pool: sharedOmeDecodePool(),
    requestPermission,
    includeLocal: true,
    imageSource: useDocumentStore.getState().metadata.imageSource,
    // A relative TIFF: the file the user located for this path, else the
    // story folder's copy.
    resolveRelativeFile: async (im) => {
      if (im.source?.kind !== "url") return undefined;
      const url = im.source.url;
      const key = locatedFileStorageKey(storyId, im.id, url);
      const located = await getFileHandle(key);
      if (located?.kind === "file") {
        return { handle: located as Handle.File, key };
      }
      if (!storyId) return undefined;
      const rootKey = storyRootHandleKey(storyId);
      if (root) {
        const handle = await fileInDirectory(root, url);
        return handle ? { handle, key: rootKey } : undefined;
      }
      // After a reload the folder needs permission again: ask, not "Locate file".
      rootDenied ??= storyRootNeedsPermission(storyId);
      return (await rootDenied) ? { key: rootKey } : undefined;
    },
    ...(root
      ? {
          fetchTile: tileFetcherForDirectory(root),
          existingPyramidFolders: await listExistingPyramidFolders(root),
        }
      : {}),
  });
  return { ...result, missingStoryRoot };
}

function clearOmeDerivedCaches(): void {
  clearOmeHistogramCache();
  clearGmmScheduler();
  resetInitPalette();
}

function visibleGmmIds(images: Image[]): Set<string> {
  const channels = flattenImageChannelsInDocumentOrder(images);
  const { channelGroups } = useDocumentStore.getState();
  const app = useAppStore.getState();
  const visibility = applyVisibilityTransition(
    channels,
    channelGroups,
    app.channelVisibilities,
    app.channelGroupRowVisibilities,
    Object.keys(app.channelVisibilities).length === 0
      ? { kind: "fresh" }
      : { kind: "sync" },
  );
  const layers = buildCompositedIntensityLayers({
    onLoader: channels.filter(isImageChannel),
    activeGroup:
      channelGroups.length === 0
        ? undefined
        : channelGroups.find((g) => g.id === app.activeChannelGroupId),
    channelGroups,
    stackVisibilities: visibility.channelVisibilities,
    groupRowVisibilities: visibility.channelGroupRowVisibilities,
    requireColor: false,
  });
  // Rows loaded with the story draw with their saved limits: no fit needed.
  return new Set(
    layers
      .filter(
        (l) =>
          isGmmEligible(l.sc, channels) &&
          (l.gc == null || isGroupRowAwaitingFit(l.gc.id)),
      )
      .map((l) => l.sc.id),
  );
}

const APP_TAB_TITLE_PREFIX = "Minerva";

async function pickExportFolder(): Promise<FileSystemDirectoryHandle | null> {
  try {
    return await showDirectoryPicker({ mode: "readwrite" });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return null;
    throw e;
  }
}

const Content = () => {
  useStoryAutoSave();
  const navigate = rootRouteApi.useNavigate();
  // A new entry, like a link: Back returns to this story. StoryIdUrlSync
  // saves and closes it, as it does for Back.
  const returnToLibrary = React.useCallback(() => {
    navigate({ search: {} } as never);
  }, [navigate]);
  const storyTitleForTab = useDocumentStore((s) => s.metadata.title ?? "");
  React.useEffect(() => {
    const label = storyTitleForTab.trim() || UNTITLED_STORY;
    document.title = `${APP_TAB_TITLE_PREFIX} | ${label}`;
  }, [storyTitleForTab]);
  const viewerImageLayersLoaded = useAppStore((s) => s.viewerImageLayersLoaded);
  const prevImageLayersLoadedRef = React.useRef(false);
  React.useEffect(() => {
    const wasLoaded = prevImageLayersLoadedRef.current;
    prevImageLayersLoadedRef.current = viewerImageLayersLoaded;
    if (wasLoaded || !viewerImageLayersLoaded) return;
    let cancelled = false;
    let id2: number | undefined;
    const id1 = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => {
        if (cancelled) return;
        const s = useAppStore.getState();
        if (!s.viewerImageLayersLoaded) return;
        const t = s.captureSquareViewportThumbnail();
        if (!t) return;
        const doc = useDocumentStore.getState();
        const idx = s.activeStoryIndex;
        if (idx === null || idx < 0 || idx >= doc.waypoints.length) return;
        const wp = doc.waypoints[idx];
        if (wp?.thumbnail && wp.thumbnail.length > 0) return;
        s.updateStory(idx, { ThumbnailDataUrl: t });
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id1);
      if (id2 !== undefined) cancelAnimationFrame(id2);
    };
  }, [viewerImageLayersLoaded]);
  const activeStoryId = useDocumentStore((s) => s.activeStoryId);
  const featureTableHydrateKey = useDocumentStore((s) =>
    s.featureTables.map((c) => `${c.id}:${c.digest}`).join("|"),
  );
  const prevStoryIdRef = React.useRef(activeStoryId);
  // Digest key retriggers ingest without depending on featureTables identity (color edits).
  // biome-ignore lint/correctness/useExhaustiveDependencies: featureTableHydrateKey
  React.useEffect(() => {
    const storyChanged = prevStoryIdRef.current !== activeStoryId;
    prevStoryIdRef.current = activeStoryId;
    void hydrateFeatureTables(
      useDocumentStore.getState().featureTables,
      storyChanged,
    );
  }, [activeStoryId, featureTableHydrateKey]);
  const [jpegLoaderEntries, setJpegLoaderEntries] = useState<JpegLoaderEntry[]>(
    [],
  );
  const [omeLoaderEntries, setOmeLoaderEntries] = useState<OmeLoaderEntry[]>(
    [],
  );
  const [dicomIndexList, setDicomIndexList] = useState([] as DicomIndex[]);
  const [deniedHandleKeys, setDeniedHandleKeys] = useState<string[]>([]);
  const [missingHandleKeys, setMissingHandleKeys] = useState<string[]>([]);
  const [missingStoryRoot, setMissingStoryRoot] = useState(false);
  /** Skip auto-hydrate while import sets loaders (avoids racing publishChannelState). */
  const skipLoaderHydrateRef = React.useRef(false);
  const setActiveChannelGroup = useAppStore((s) => s.setActiveChannelGroup);
  const setChannelVisibilities = useAppStore((s) => s.setChannelVisibilities);
  const setChannelGroupRowVisibilities = useAppStore(
    (s) => s.setChannelGroupRowVisibilities,
  );
  const activeChannelGroupId = useAppStore((s) => s.activeChannelGroupId);
  const channelVisibilities = useAppStore((s) => s.channelVisibilities);
  const channelGroupRowVisibilities = useAppStore(
    (s) => s.channelGroupRowVisibilities,
  );
  const setChannelGroups = useDocumentStore((s) => s.setChannelGroups);
  const setImages = useDocumentStore((s) => s.setImages);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const images = useDocumentStore((s) => s.images);
  const gmmChannelKey = useMemo(
    () =>
      flattenImageChannelsInDocumentOrder(images)
        .map((sc) => `${sc.id}:${sc.imageId}:${sc.index}`)
        .join("|"),
    [images],
  );
  const prevGmmShownRef = React.useRef<Set<string> | null>(null);
  React.useEffect(() => {
    if (!activeStoryId) {
      clearGmmScheduler();
      resetInitPalette();
      prevGmmShownRef.current = null;
      return;
    }
    return () => {
      clearGmmScheduler();
      resetInitPalette();
      prevGmmShownRef.current = null;
    };
  }, [activeStoryId]);
  React.useEffect(() => {
    if (!activeStoryId) return;
    void gmmChannelKey;
    const liveImages = useDocumentStore.getState().images;
    const shown = visibleGmmIds(liveImages);
    const loaderEntries: LoaderEntry[] = [].concat(
      omeLoaderEntries,
      dicomIndexList,
    );
    reconcileGmm({
      loaderEntries,
      channels: flattenImageChannelsInDocumentOrder(liveImages),
      visibleChannelIds: shown,
    });
    prevGmmShownRef.current = shown;
    void ensureInitPalette(activeStoryId);
  }, [activeStoryId, omeLoaderEntries, gmmChannelKey, dicomIndexList]);
  React.useEffect(() => {
    if (!activeStoryId) return;
    void channelGroups;
    void channelVisibilities;
    void channelGroupRowVisibilities;
    void activeChannelGroupId;
    const liveImages = useDocumentStore.getState().images;
    const shown = visibleGmmIds(liveImages);
    reconcileGmm({
      loaderEntries: omeLoaderEntries,
      channels: flattenImageChannelsInDocumentOrder(liveImages),
      visibleChannelIds: shown,
    });
    const prev = prevGmmShownRef.current;
    prevGmmShownRef.current = shown;
    if (prev === null) return;
    const newly = [...shown].filter((id) => !prev.has(id));
    if (newly.length > 0) void ensureGmm(newly);
  }, [
    activeStoryId,
    omeLoaderEntries,
    channelGroups,
    channelVisibilities,
    channelGroupRowVisibilities,
    activeChannelGroupId,
  ]);
  React.useEffect(() => {
    if (!activeStoryId) return;
    reconcileUngroupedStackPalette(channelVisibilities);
  }, [activeStoryId, channelVisibilities]);
  const sourceChannels = useMemo(
    () => flattenImageChannelsInDocumentOrder(images),
    [images],
  );
  /** Stories/Shapes seed + migration mirror only — channels live in documentStore. */
  const [waypointMirror, setWaypointMirror] = useState<WaypointSeedMirror>(
    () => ({
      Shapes: [],
      Stories: [],
    }),
  );

  // UI State (from Index)
  const [ioState, setIoState] = useState("IDLE");
  const [exportMode, setExportMode] =
    useState<StoryExportMode>("jpeg-ome-tiff");
  const [viewerRemountKey, setViewerRemountKey] = useState(0);
  const [directory_handle, setDirectoryHandle] = useState(
    null as Handle.Dir | null,
  );
  const [exportFolderPrompt, setExportFolderPrompt] = useState<{
    mode: StoryExportMode;
    root: FileSystemDirectoryHandle;
  } | null>(null);
  /** Remote OME-TIFFs can be linked as is, or saved as a local OME-TIFF copy. */
  const [exportSourcePrompt, setExportSourcePrompt] = useState(false);
  const [presenting, setPresenting] = useState(false);

  const beginExportToFolder = async (
    mode: StoryExportMode,
    dirHandle: FileSystemDirectoryHandle,
  ) => {
    const storyId = useDocumentStore.getState().activeStoryId;
    if (storyId) {
      try {
        await setStoryRootHandle(storyId, dirHandle);
      } catch (e) {
        console.warn("[minerva] could not persist story root after export", e);
      }
    }
    setExportMode(mode);
    setDirectoryHandle(dirHandle);
    setIoState("EXPORTING");
  };

  const startExport = async (mode: StoryExportMode = "jpeg-ome-tiff") => {
    if (!hasDirectoryPickerAccess()) {
      window.alert(
        "This browser can't export to a folder. Try Chrome or Edge.",
      );
      return;
    }
    const doc = useDocumentStore.getState();
    if (mode === "remote-url" && !canExportWithRemoteUrls(doc.images)) {
      window.alert(LINKED_EXPORT_NEEDS_URLS);
      return;
    }
    if (mode === "jpeg-ome-tiff") {
      if (omeLoaderEntries.length === 0 && dicomIndexList.length === 0) {
        window.alert(
          "Couldn't export images. Load the original OME-TIFF or DICOM images first.",
        );
        return;
      }
    }
    const storyId = doc.activeStoryId;
    const storedRoot =
      (mode === "jpeg-pyramid" || mode === "jpeg-ome-tiff") && storyId
        ? await getStoryRootHandle(storyId, {
            requestPermission: true,
            mode: "readwrite",
          })
        : undefined;
    const existingRoot =
      storedRoot && (await isStoryRootHandleUsable(storedRoot))
        ? storedRoot
        : undefined;
    if (existingRoot) {
      setExportFolderPrompt({ mode, root: existingRoot });
      return;
    }
    const dirHandle = await pickExportFolder();
    if (!dirHandle) return;
    await beginExportToFolder(mode, dirHandle);
  };
  const stopExport = () => {
    setIoState("IDLE");
    const modeAtStop = exportMode;
    const directoryAtStop = directory_handle;
    const activeGroupIdAtStop = useAppStore.getState().activeChannelGroupId;
    void (async () => {
      if (modeAtStop === "jpeg-pyramid") {
        try {
          const doc = useDocumentStore.getState();
          const storedRoot =
            directoryAtStop ??
            (doc.activeStoryId
              ? await getStoryRootHandle(doc.activeStoryId, {
                  requestPermission: true,
                  mode: "read",
                })
              : undefined);
          const root =
            storedRoot && (await isStoryRootHandleUsable(storedRoot))
              ? storedRoot
              : undefined;
          if (root && doc.images.some((im) => im.source?.kind === "jpeg")) {
            const entries = await jpegLoaderEntriesFromImages({
              images: doc.images,
              channelGroups: doc.channelGroups,
              documentUrl: window.location.href,
              activeGroupId: activeGroupIdAtStop,
              fetchTile: tileFetcherForDirectory(root),
              existingPyramidFolders: await listExistingPyramidFolders(root),
              transfer: jpegTransferFromImageSource(doc.metadata.imageSource),
            });
            if (entries.length > 0) setJpegLoaderEntries(entries);
          }
        } catch (e) {
          console.warn("[minerva] post-export jpeg refresh failed", e);
        }
      }
      const doc = useDocumentStore.getState();
      if (
        modeAtStop === "jpeg-ome-tiff" &&
        doc.images.some(
          (im) =>
            im.source?.kind === "url" && isRelativeOmeTiffUrl(im.source.url),
        )
      ) {
        // The document now names the exported files (planar H&E became one
        // packed channel). Reopen loaders from the story folder to match.
        try {
          applyHydratedLoaders(await hydrateLoadersFromImages(doc.images));
          syncAppStoreChannelMirrorsFromDocument();
        } catch (e) {
          console.warn("[minerva] post-export loader refresh failed", e);
        }
      }
      setViewerRemountKey((k) => k + 1);
    })();
  };

  /** After reload, app store resets while channel groups persist — select first group and sync lists/visibilities. */
  useEffect(() => {
    if (channelGroups.length === 0 || sourceChannels.length === 0) return;
    const app = useAppStore.getState();
    const active = app.activeChannelGroupId;
    if (active != null && channelGroups.some((g) => g.id === active)) return;
    // The author chose no group (Images tab): leave it so.
    if (active == null && app.channelGroupCleared) return;
    setActiveChannelGroup(channelGroups[0].id);
  }, [channelGroups, sourceChannels, setActiveChannelGroup]);

  /** Stories/Shapes only — do not mirror channels into React config. */
  const setItems = React.useCallback((patch: Partial<WaypointSeedMirror>) => {
    setWaypointMirror((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  const publishChannelState = useCallback(
    (
      nextImages: Image[],
      nextChannelGroups: ChannelGroup[],
      opts: {
        resetActiveGroup: boolean;
        transition: VisibilityTransition;
      },
    ) => {
      const flat = flattenImageChannelsInDocumentOrder(nextImages);
      setImages(nextImages);
      setChannelGroups(nextChannelGroups);
      if (nextChannelGroups.length === 0) {
        useAppStore.setState({ activeChannelGroupId: null });
      } else if (opts.resetActiveGroup) {
        setActiveChannelGroup(nextChannelGroups[0].id);
      }
      const app = useAppStore.getState();
      const visibilities = applyVisibilityTransition(
        flat,
        nextChannelGroups,
        app.channelVisibilities,
        app.channelGroupRowVisibilities,
        opts.transition,
        app.activeChannelGroupId,
      );
      setChannelVisibilities(visibilities.channelVisibilities);
      setChannelGroupRowVisibilities(visibilities.channelGroupRowVisibilities);
    },
    [
      setImages,
      setChannelGroups,
      setChannelVisibilities,
      setChannelGroupRowVisibilities,
      setActiveChannelGroup,
    ],
  );

  const clearRemovedImageState = useCallback((removed: Image[]) => {
    if (removed.length === 0) return;
    useAppStore.getState().clearChannelRendering();
    const keys = removed.flatMap((im) =>
      im.source?.kind === "local" ? [im.source.handleKey] : [],
    );
    const drop = new Set(keys);
    setMissingHandleKeys((prev) => prev.filter((key) => !drop.has(key)));
    setDeniedHandleKeys((prev) => prev.filter((key) => !drop.has(key)));
  }, []);

  // Keep a stable reference for store subscriptions.
  const setItemsRef = React.useRef(setItems);
  useEffect(() => {
    setItemsRef.current = setItems;
  }, [setItems]);

  const onRemoveImage = useCallback(
    (imageId: string) => {
      const doc = useDocumentStore.getState();
      const removed = doc.images.find((im) => im.id === imageId);
      if (!removed) return;

      const result = removeImageFromDocument(
        doc.images,
        doc.channelGroups,
        imageId,
        doc.featureTables,
      );
      if (result.images.length === doc.images.length) return;
      clearRemovedImageState([removed]);

      clearOmeDerivedCaches();
      setOmeLoaderEntries((prev) =>
        prev.filter((e) => e.sourceImageId !== imageId),
      );
      setJpegLoaderEntries((prev) =>
        prev.filter((e) => e.sourceImageId !== imageId),
      );
      setDicomIndexList((prev) =>
        prev.filter((d) => d.sourceImageId !== imageId),
      );

      const activeId = useAppStore.getState().activeChannelGroupId;
      const activeStillExists = result.channelGroups.some(
        (g) => g.id === activeId,
      );
      publishChannelState(result.images, result.channelGroups, {
        resetActiveGroup: !activeStillExists,
        transition: { kind: "remove" },
      });
      detachRemovedFeatureTables(doc.featureTables, result.featureTables);
      setViewerRemountKey((k) => k + 1);
    },
    [clearRemovedImageState, publishChannelState],
  );

  /** Bumps on each OME-TIFF-URL load so a stale loader cannot commit after a newer URL starts. */
  const omeTiffUrlLoadGenerationRef = React.useRef(0);
  const [importRevision, setImportRevision] = useState(0);
  const [isLoadingImage, setIsLoadingImage] = useState(() =>
    hasPendingLibraryImport(),
  );
  /**
   * Only the latest `beginImageLoading` epoch may clear the overlay. Prevents a
   * finished hydrate from hiding loading for a newer import.
   */
  const imageLoadEpochRef = React.useRef(0);

  const beginImageLoading = React.useCallback(() => {
    const epoch = ++imageLoadEpochRef.current;
    setIsLoadingImage(true);
    return epoch;
  }, []);

  const endImageLoading = React.useCallback((epoch: number) => {
    if (epoch === imageLoadEpochRef.current) {
      setIsLoadingImage(false);
    }
  }, []);

  /** Force-clear (cancel / demo already loaded) and invalidate in-flight owners. */
  const clearImageLoading = React.useCallback(() => {
    imageLoadEpochRef.current += 1;
    setIsLoadingImage(false);
  }, []);

  /**
   * Runs `load` under the loading overlay. A failure other than a cancelled
   * picker is logged and, given `failure`, alerted (as the error's own
   * message when it has one).
   */
  const withImageLoading = React.useCallback(
    async (load: () => Promise<void>, failure?: string) => {
      const loadEpoch = beginImageLoading();
      try {
        await load();
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        console.error("[minerva] image load failed", e);
        if (failure) window.alert(e instanceof Error ? e.message : failure);
      } finally {
        endImageLoading(loadEpoch);
      }
    },
    [beginImageLoading, endImageLoading],
  );

  /**
   * Swap an image's pixel source for a new OME-TIFF file or URL. New image id,
   * same channel ids (by index) so groups and waypoints keep their links.
   */
  const onReplaceImage = useCallback(
    (imageId: string, source: OmeImageSource) =>
      withImageLoading(async () => {
        const doc = useDocumentStore.getState();
        const replacedImage = doc.images.find((im) => im.id === imageId);
        if (!replacedImage) return;
        const duplicate = await findDuplicateImportTarget(
          doc.images,
          source.kind === "local" ? source : { ...source, dicomWeb: false },
          { excludeImageId: imageId },
        );
        if (duplicate) {
          window.alert(duplicateImportError(duplicate));
          return;
        }

        clearOmeDerivedCaches();
        const prep = await replaceOmeImageInDocument({
          images: doc.images,
          imageId,
          source,
          pool: sharedOmeDecodePool(),
        });
        if (prep.ok === false) {
          if (prep.error) window.alert(prep.error);
          return;
        }

        const storyId = useDocumentStore.getState().activeStoryId;
        const nextImagesPersisted =
          source.kind === "local"
            ? await persistLocalImageHandle({
                storyId,
                imageId: prep.newImageId,
                handle: source.handle,
                images: prep.nextImages,
              })
            : setImageSource(prep.nextImages, prep.newImageId, source);

        const loaderEntry = {
          loader: prep.loader,
          sourceImageId: prep.newImageId,
        };

        clearRemovedImageState([replacedImage]);
        skipLoaderHydrateRef.current = true;
        setOmeLoaderEntries((prev) => [
          ...prev.filter((e) => e.sourceImageId !== prep.oldImageId),
          loaderEntry,
        ]);
        setJpegLoaderEntries((prev) =>
          prev.filter((e) => e.sourceImageId !== prep.oldImageId),
        );
        setDicomIndexList((prev) =>
          prev.filter((d) => d.sourceImageId !== prep.oldImageId),
        );
        setDeniedHandleKeys([]);
        if (prep.oldLocalHandleKey) {
          setMissingHandleKeys((prev) =>
            prev.filter((k) => k !== prep.oldLocalHandleKey),
          );
        }

        publishChannelState(nextImagesPersisted, doc.channelGroups, {
          resetActiveGroup: false,
          transition: { kind: "sync" },
        });
        setViewerRemountKey((k) => k + 1);
        setImportRevision((r) => r + 1);
      }, "Couldn't replace image."),
    [clearRemovedImageState, publishChannelState, withImageLoading],
  );

  const setShowSquareViewportOverlay = useAppStore(
    (state) => state.setShowSquareViewportOverlay,
  );
  const viewerViewportSize = useAppStore((state) => state.viewerViewportSize);
  const docImageWidth = useDocumentStore(
    (state) => state.images[0]?.sizeX ?? 0,
  );
  const docImageHeight = useDocumentStore(
    (state) => state.images[0]?.sizeY ?? 0,
  );
  const viewerWorldFrame = useAppStore((s) => s.viewerWorldFrame);
  const frame = effectiveWorldFrame(
    viewerWorldFrame,
    docImageWidth,
    docImageHeight,
  );
  const imageWidth = frame.pixelWidth;
  const imageHeight = frame.pixelHeight;

  useEffect(() => {
    const enabledFromConfig =
      localStorage.getItem("square_viewport_overlay") === "1";
    if (enabledFromConfig) {
      setShowSquareViewportOverlay(true);
    }
  }, [setShowSquareViewportOverlay]);

  const onStartOmeTiff = async (
    in_f: string,
    handles: Handle.File[],
    role: OmeImportRequest["role"] = "intensity",
    rgbDisplay?: boolean,
    channelNames?: ReadonlyMap<number, string>,
  ) => {
    if (handles.length === 0) return;
    clearOmeDerivedCaches();
    setDicomIndexList([]);
    let nextImages: Image[] = [];
    const entries: OmeLoaderEntry[] = [];

    for (let i = 0; i < handles.length; i++) {
      const handle = handles[i];
      const loader = await loadOmeLoaderForRole(role, {
        kind: "local",
        handle,
        pool: sharedOmeDecodePool(),
        rgbDisplay,
      });
      const sourceImageId = crypto.randomUUID();
      const basename = i === 0 ? in_f : handle.name;
      const slice = buildOmeImportSlice({
        loader,
        role,
        basename,
        sourceImageId,
        existingImages: nextImages,
        rgbDisplay,
        channelNames,
      });
      nextImages = slice.nextImages;
      entries.push({ loader, sourceImageId });
    }

    const storyId = useDocumentStore.getState().activeStoryId;
    for (let i = 0; i < entries.length; i++) {
      const { sourceImageId } = entries[i];
      nextImages = await persistLocalImageHandle({
        storyId,
        imageId: sourceImageId,
        handle: handles[i],
        images: nextImages,
      });
    }

    // Fresh local replace: flat channels + shared palette; user creates groups in the panel.
    const ChannelGroups: ChannelGroup[] = [];
    if (role !== "segmentation") {
      nextImages = await applyPaletteToFlatImportImages(nextImages);
    }
    skipLoaderHydrateRef.current = true;
    setOmeLoaderEntries(entries);
    setDeniedHandleKeys([]);
    setMissingHandleKeys([]);
    publishChannelState(nextImages, ChannelGroups, {
      resetActiveGroup: true,
      transition: { kind: "fresh" },
    });
    afterImageImportDocumentEffects();
    // Mask OME-XML is often not well-formed (copied metadata); skip ROI scrape.
    if (role !== "segmentation") {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const handle = handles[i];
        if (!entry || !handle) continue;
        const { loader, sourceImageId } = entry;
        const file = await handle.getFile();
        const omeXml = await getOmeTiffImageDescriptionOmeXml(file);
        applyOmeRoisFromLoaderToWaypoint(loader, sourceImageId, omeXml);
      }
    }
  };

  /** Add another local OME-TIFF without replacing the primary image stack. */
  const onAppendLocalOmeTiff = async (
    in_f: string,
    handles: Handle.File[],
    role: OmeImportRequest["role"],
    rgbDisplay?: boolean,
    channelNames?: ReadonlyMap<number, string>,
  ): Promise<OmeImportResult> => {
    if (handles.length === 0) {
      return { ok: false, error: "Choose a mask file first." };
    }
    clearOmeDerivedCaches();
    const doc = useDocumentStore.getState();
    const flatBefore = flattenImageChannelsInDocumentOrder(doc.images);
    const mergedGroups = [...doc.channelGroups];
    let nextImages = [...doc.images];
    const newEntries: OmeLoaderEntry[] = [];
    const newIntensityGroups: ChannelGroup[] = [];

    for (let i = 0; i < handles.length; i++) {
      const handle = handles[i];
      const basename = i === 0 ? in_f : handle.name;

      const loader = await loadOmeLoaderForRole(role, {
        kind: "local",
        handle,
        pool: sharedOmeDecodePool(),
        rgbDisplay,
      });
      const sourceImageId = crypto.randomUUID();
      const slice = buildOmeImportSlice({
        loader,
        role,
        basename,
        sourceImageId,
        existingImages: nextImages,
        rgbDisplay,
        channelNames,
      });
      nextImages = slice.nextImages;
      newEntries.push({ loader, sourceImageId });

      const storyId = useDocumentStore.getState().activeStoryId;
      nextImages = await persistLocalImageHandle({
        storyId,
        imageId: sourceImageId,
        handle,
        images: nextImages,
      });

      if (role !== "segmentation") {
        if (slice.extractedGroups.length > 0) {
          newIntensityGroups.push(...slice.extractedGroups);
        } else {
          nextImages = await applyPaletteToFlatImportImages(nextImages);
        }
      }
    }

    const liveEntries = newEntries.filter((entry) =>
      nextImages.some((im) => im.id === entry.sourceImageId),
    );
    const ChannelGroups = await finalizeAppendedIntensityGroups({
      mergedGroups,
      newIntensityGroups: role === "intensity" ? newIntensityGroups : [],
      nextImages,
    });
    const flatAfter = flattenImageChannelsInDocumentOrder(nextImages);
    const newChannelIds = diffChannelIds(flatBefore, flatAfter);
    const newGroupRowIds = diffGroupRowIds(doc.channelGroups, ChannelGroups);
    const visibilityTransition: VisibilityTransition =
      role === "segmentation"
        ? { kind: "appendMask", newChannelIds }
        : { kind: "appendIntensity", newChannelIds, newGroupRowIds };
    skipLoaderHydrateRef.current = true;
    setOmeLoaderEntries((prev) => [...prev, ...liveEntries]);
    const activeId = useAppStore.getState().activeChannelGroupId;
    publishChannelState(nextImages, ChannelGroups, {
      resetActiveGroup: !ChannelGroups.some((g) => g.id === activeId),
      transition: visibilityTransition,
    });
    maybeDefaultStoryTitleFromFirstImage();
    if (role !== "segmentation") {
      for (let i = 0; i < newEntries.length; i++) {
        const entry = newEntries[i];
        const handle = handles[i];
        if (
          !entry ||
          !handle ||
          !nextImages.some((im) => im.id === entry.sourceImageId)
        ) {
          continue;
        }
        const file = await handle.getFile();
        const omeXml = await getOmeTiffImageDescriptionOmeXml(file);
        applyOmeRoisFromLoaderToWaypoint(
          entry.loader,
          entry.sourceImageId,
          omeXml,
        );
      }
    }
    return { ok: true };
  };

  const onStartOmeTiffUrl = async (
    url: string,
    role: OmeImportRequest["role"] = "intensity",
    rgbDisplay?: boolean,
    channelNames?: ReadonlyMap<number, string>,
  ) => {
    omeTiffUrlLoadGenerationRef.current += 1;
    const loadGeneration = omeTiffUrlLoadGenerationRef.current;
    const storyIdAtStart = useDocumentStore.getState().activeStoryId;
    const superseded = () =>
      loadGeneration !== omeTiffUrlLoadGenerationRef.current ||
      useDocumentStore.getState().activeStoryId !== storyIdAtStart;
    clearOmeDerivedCaches();
    setDicomIndexList([]);
    const loader = await loadOmeLoaderForRole(role, {
      kind: "url",
      url,
      pool: sharedOmeDecodePool(),
      rgbDisplay,
    });
    if (superseded()) return;
    const sourceImageId = crypto.randomUUID();
    const basename = url.split("/").pop() || "remote.ome.tif";
    const slice = buildOmeImportSlice({
      loader,
      role,
      basename,
      sourceImageId,
      existingImages: [],
      rgbDisplay,
      channelNames,
    });
    let nextImages = slice.nextImages;
    let ChannelGroups: ChannelGroup[];
    if (role === "segmentation") {
      ChannelGroups = [];
    } else if (slice.extractedGroups.length > 0) {
      ChannelGroups = await applySharedImportPaletteToChannelGroups(
        slice.extractedGroups,
        slice.sourceChannels,
      );
    } else {
      nextImages = await applyPaletteToFlatImportImages(nextImages);
      ChannelGroups = [];
    }
    nextImages = setImageSource(nextImages, sourceImageId, {
      kind: "url",
      url,
    });
    if (superseded()) return;
    skipLoaderHydrateRef.current = true;
    setOmeLoaderEntries([{ loader, sourceImageId }]);
    setDeniedHandleKeys([]);
    publishChannelState(nextImages, ChannelGroups, {
      resetActiveGroup: true,
      transition: { kind: "fresh" },
    });
    afterImageImportDocumentEffects();
    if (role !== "segmentation") {
      const omeXml = await getOmeTiffImageDescriptionOmeXml(url);
      if (superseded()) return;
      applyOmeRoisFromLoaderToWaypoint(loader, sourceImageId, omeXml);
    }
  };

  const onAppendOmeTiffUrl = async (
    url: string,
    role: OmeImportRequest["role"],
    rgbDisplay?: boolean,
    channelNames?: ReadonlyMap<number, string>,
  ): Promise<OmeImportResult> => {
    omeTiffUrlLoadGenerationRef.current += 1;
    const loadGeneration = omeTiffUrlLoadGenerationRef.current;
    clearOmeDerivedCaches();
    const loader = await loadOmeLoaderForRole(role, {
      kind: "url",
      url,
      pool: sharedOmeDecodePool(),
      rgbDisplay,
    });
    if (loadGeneration !== omeTiffUrlLoadGenerationRef.current) {
      return { ok: false, error: "A newer import replaced this one." };
    }
    const basename = url.split("/").pop() || "remote.ome.tif";
    const doc = useDocumentStore.getState();
    const flatBefore = flattenImageChannelsInDocumentOrder(doc.images);
    const mergedGroups = doc.channelGroups;
    let nextImages = doc.images;
    const sourceImageId = crypto.randomUUID();
    const slice = buildOmeImportSlice({
      loader,
      role,
      basename,
      sourceImageId,
      existingImages: nextImages,
      rgbDisplay,
      channelNames,
    });
    nextImages = slice.nextImages;
    nextImages = setImageSource(nextImages, sourceImageId, {
      kind: "url",
      url,
    });
    if (role !== "segmentation" && slice.extractedGroups.length === 0) {
      nextImages = await applyPaletteToFlatImportImages(nextImages);
    }
    const ChannelGroups = await finalizeAppendedIntensityGroups({
      mergedGroups,
      newIntensityGroups: role !== "segmentation" ? slice.extractedGroups : [],
      nextImages,
    });
    const flatAfter = flattenImageChannelsInDocumentOrder(nextImages);
    const newChannelIds = diffChannelIds(flatBefore, flatAfter);
    const newGroupRowIds = diffGroupRowIds(doc.channelGroups, ChannelGroups);
    const visibilityTransition: VisibilityTransition =
      role === "segmentation"
        ? { kind: "appendMask", newChannelIds }
        : { kind: "appendIntensity", newChannelIds, newGroupRowIds };
    if (loadGeneration !== omeTiffUrlLoadGenerationRef.current) {
      return { ok: false, error: "A newer import replaced this one." };
    }
    skipLoaderHydrateRef.current = true;
    setOmeLoaderEntries((prev) => [...prev, { loader, sourceImageId }]);
    const activeId = useAppStore.getState().activeChannelGroupId;
    publishChannelState(nextImages, ChannelGroups, {
      resetActiveGroup: !ChannelGroups.some((g) => g.id === activeId),
      transition: visibilityTransition,
    });
    maybeDefaultStoryTitleFromFirstImage();
    if (role !== "segmentation") {
      const omeXml = await getOmeTiffImageDescriptionOmeXml(url);
      if (loadGeneration !== omeTiffUrlLoadGenerationRef.current) {
        return {
          ok: false,
          error: "A newer import replaced this one.",
        };
      }
      applyOmeRoisFromLoaderToWaypoint(loader, sourceImageId, omeXml);
    }
    return { ok: true };
  };

  const onStartOmeTiffRef = React.useRef(onStartOmeTiff);
  onStartOmeTiffRef.current = onStartOmeTiff;

  /**
   * Loader state from a hydrate. With `expectedIds` (the document's image
   * ids), its loaders join the ones already open for those images instead of
   * replacing every list.
   */
  const applyHydratedLoaders = React.useCallback(
    (
      result: Awaited<ReturnType<typeof hydrateLoadersFromImages>>,
      expectedIds?: ReadonlySet<string>,
    ) => {
      const merge = <T extends { sourceImageId: string }>(
        prev: T[],
        incoming: T[],
      ) =>
        expectedIds
          ? reconcileLoaderEntries(prev, expectedIds, incoming)
          : incoming;
      setJpegLoaderEntries((prev) => merge(prev, result.jpegLoaderEntries));
      setOmeLoaderEntries((prev) => merge(prev, result.omeLoaderEntries));
      setDicomIndexList((prev) => merge(prev, result.dicomIndexList));
      setDeniedHandleKeys(result.deniedHandleKeys);
      setMissingHandleKeys(result.missingHandleKeys);
      setMissingStoryRoot(result.missingStoryRoot);
      if (result.loaderErrors.length > 0) {
        window.alert(result.loaderErrors.join("\n"));
      }
    },
    [],
  );

  const reconnectStoryRoot = React.useCallback(async () => {
    const storyId = useDocumentStore.getState().activeStoryId;
    if (!storyId) return;
    await withImageLoading(async () => {
      await reconnectStoryRootFromPicker(storyId);
      const result = await hydrateLoadersFromImages(
        useDocumentStore.getState().images,
        true,
      );
      applyHydratedLoaders(result);
      if (result.jpegLoaderEntries.length > 0) {
        syncAppStoreChannelMirrorsFromDocument();
        setImportRevision((revision) => revision + 1);
      }
    }, "Couldn't open story folder.");
  }, [applyHydratedLoaders, withImageLoading]);

  /** Chrome needs a click to re-grant File System Access after refresh. */
  const requestLoaderFileAccess = React.useCallback(
    () =>
      withImageLoading(async () => {
        const result = await hydrateLoadersFromImages(
          useDocumentStore.getState().images,
          true,
        );
        applyHydratedLoaders(result);
        if (
          result.omeLoaderEntries.length +
            result.jpegLoaderEntries.length +
            result.dicomIndexList.length >
          0
        ) {
          syncAppStoreChannelMirrorsFromDocument();
          setImportRevision((r) => r + 1);
        }
      }),
    [applyHydratedLoaders, withImageLoading],
  );

  /**
   * Point an image that still needs its file at one, keeping the image id: a
   * file chosen again (no persistable handle, or a relative TIFF to locate),
   * which reopens loaders the way a refresh does, or an http(s) URL, which
   * opens only this image.
   */
  const locateImage = React.useCallback(
    (imageId: string, source: OmeImageSource) =>
      withImageLoading(async () => {
        const doc = useDocumentStore.getState();
        const im = doc.images.find((i) => i.id === imageId);
        if (!im?.source) return;
        if (source.kind === "url") {
          if (im.source.kind === "jpeg" || im.source.kind === "dicomWeb") {
            return;
          }
          const duplicate = await findDuplicateImportTarget(
            doc.images,
            { ...source, dicomWeb: false },
            { excludeImageId: imageId },
          );
          if (duplicate) {
            window.alert(duplicateImportError(duplicate));
            return;
          }
          // Same image id, different pixels: drop histograms and palettes of the old ones.
          clearOmeDerivedCaches();
          // Only this image's loader changes; the others stay open, unprompted.
          const result = await hydrateLoadersFromImages(
            setImageSource([im], imageId, source),
          );
          // A URL that does not open leaves the document as it was.
          if (result.omeLoaderEntries.length === 0) {
            window.alert(
              result.loaderErrors.join("\n") || "Couldn't load image from URL.",
            );
            return;
          }
          // Edits made while the URL opened stay; only this source changes.
          const current = useDocumentStore.getState();
          if (!current.images.some((i) => i.id === imageId)) return;
          skipLoaderHydrateRef.current = true;
          current.setImages(setImageSource(current.images, imageId, source));
          setOmeLoaderEntries((prev) => [
            ...prev.filter((e) => e.sourceImageId !== imageId),
            ...result.omeLoaderEntries,
          ]);
          if (im.source.kind === "local") {
            const oldKey = im.source.handleKey;
            setMissingHandleKeys((prev) => prev.filter((k) => k !== oldKey));
            setDeniedHandleKeys((prev) => prev.filter((k) => k !== oldKey));
          }
          syncAppStoreChannelMirrorsFromDocument();
          setImportRevision((r) => r + 1);
          return;
        }

        if (im.source.kind === "local") {
          await putFileHandle(im.source.handleKey, source.handle);
        } else if (
          im.source.kind === "url" &&
          isRelativeOmeTiffUrl(im.source.url)
        ) {
          // Keep the relative path in the document; hydrate reads this file for it.
          await putFileHandle(
            locatedFileStorageKey(doc.activeStoryId, imageId, im.source.url),
            source.handle,
          );
        } else {
          return;
        }
        // Reopen as a refresh does: the click also grants the other files.
        const result = await hydrateLoadersFromImages(doc.images, true);
        applyHydratedLoaders(result);
        if (result.omeLoaderEntries.some((e) => e.sourceImageId === imageId)) {
          syncAppStoreChannelMirrorsFromDocument();
          setImportRevision((r) => r + 1);
        }
      }, "Couldn't load image."),
    [applyHydratedLoaders, withImageLoading],
  );

  /** The story's saved image file, reopened on mount (see useImageFileHandle). */
  const onRestoredOmeHandle = React.useCallback(
    async (restored: Handle.File) => {
      useAppStore.getState().clearOverlayLayers();
      const doc = useDocumentStore.getState();
      if (doc.images.some((im) => im.source)) {
        // Its permission was already granted.
        await withImageLoading(async () => {
          applyHydratedLoaders(await hydrateLoadersFromImages(doc.images));
          syncAppStoreChannelMirrorsFromDocument();
          setImportRevision((r) => r + 1);
        });
        return;
      }
      const file = await restored.getFile();
      await onStartOmeTiffRef.current(file.name, [restored]);
      setImportRevision((r) => r + 1);
    },
    [applyHydratedLoaders, withImageLoading],
  );

  // Dicom Web derived state
  const onStartDicomWeb = async (imagePropList: [string, string][]) => {
    clearOmeDerivedCaches();
    const indexList = await Promise.all(
      imagePropList.map(async ([series, modalityFallback]) => {
        const {
          pyramids,
          displayName,
          modality: dicomModality,
        } = await loadDicomWeb(series);
        const label = displayName || modalityFallback;
        const modality = dicomModality || label;
        const loader = parseDicomWeb({
          pyramids,
          series,
          little_endian: true,
        }) as DicomLoader;
        return {
          series,
          pyramids,
          modality,
          displayName: label,
          loader,
          sourceImageId: crypto.randomUUID(),
        };
      }),
    );
    let registry = { SourceChannels: [], ChannelGroups: [] as ChannelGroup[] };
    for (const { loader, modality, sourceImageId } of indexList) {
      const { SourceChannels: sc, ChannelGroups: gr } = extractChannels(
        loader,
        modality,
        sourceImageId,
      );
      // Skip eager histograms (one WADO frame per channel); paint with defaults.
      registry = {
        SourceChannels: [...registry.SourceChannels, ...sc],
        ChannelGroups: [...registry.ChannelGroups, ...gr],
      };
    }
    const { SourceChannels } = registry;
    const ChannelGroups = await applySharedImportPaletteToChannelGroups(
      registry.ChannelGroups,
      SourceChannels,
    );
    const doc = useDocumentStore.getState();
    // Drop prior same-series rows (and legacy modality-as-id rows) on re-import.
    const importSeriesRoots = new Set(
      indexList.map((d) => normalizeDicomWebSeriesUrl(d.series)),
    );
    const legacyModalityIds = new Set(indexList.map((d) => d.modality));
    let nextDocImages = [...doc.images];
    let nextChannelGroups = [...doc.channelGroups];
    let nextFeatureTables = [...doc.featureTables];
    const removedImages: Image[] = [];
    for (const im of doc.images) {
      const sameSeries =
        im.source?.kind === "dicomWeb" &&
        importSeriesRoots.has(normalizeDicomWebSeriesUrl(im.source.series));
      // Pre-UUID imports keyed the document image id by modality / Method.
      const legacyId = legacyModalityIds.has(im.id);
      if (!sameSeries && !legacyId) continue;
      removedImages.push(im);
      const removed = removeImageFromDocument(
        nextDocImages,
        nextChannelGroups,
        im.id,
        nextFeatureTables,
      );
      nextDocImages = removed.images;
      nextChannelGroups = removed.channelGroups;
      nextFeatureTables = removed.featureTables;
    }
    const channelsBefore = flattenImageChannelsInDocumentOrder(nextDocImages);
    nextDocImages = applySourceChannelsToImages(nextDocImages, SourceChannels);
    for (const {
      series,
      modality,
      displayName,
      loader,
      sourceImageId,
    } of indexList) {
      nextDocImages = setImageSource(nextDocImages, sourceImageId, {
        kind: "dicomWeb",
        series,
        modality,
      });
      nextDocImages = applyLoaderPixelSizeToImage(
        nextDocImages,
        sourceImageId,
        loader,
      );
      nextDocImages = setImageBasename(
        nextDocImages,
        sourceImageId,
        displayName,
      );
      nextDocImages = setImageContentRole(
        nextDocImages,
        sourceImageId,
        "intensity",
      );
    }
    const mergedChannelGroups = [...nextChannelGroups, ...ChannelGroups];
    const isFresh = channelsBefore.length === 0;
    const transition: VisibilityTransition = isFresh
      ? { kind: "fresh" }
      : {
          kind: "appendIntensity",
          newChannelIds: diffChannelIds(
            channelsBefore,
            flattenImageChannelsInDocumentOrder(nextDocImages),
          ),
          newGroupRowIds: diffGroupRowIds(
            nextChannelGroups,
            mergedChannelGroups,
          ),
        };
    clearRemovedImageState(removedImages);
    const removedIds = new Set(removedImages.map((im) => im.id));
    setOmeLoaderEntries((prev) =>
      prev.filter((entry) => !removedIds.has(entry.sourceImageId)),
    );
    setJpegLoaderEntries((prev) =>
      prev.filter((entry) => !removedIds.has(entry.sourceImageId)),
    );
    setDicomIndexList((prev) => [
      ...prev.filter((entry) => !removedIds.has(entry.sourceImageId)),
      ...indexList,
    ]);
    const activeId = useAppStore.getState().activeChannelGroupId;
    publishChannelState(nextDocImages, mergedChannelGroups, {
      resetActiveGroup:
        isFresh || !mergedChannelGroups.some((g) => g.id === activeId),
      transition,
    });
    detachRemovedFeatureTables(doc.featureTables, nextFeatureTables);
    afterImageImportDocumentEffects();
  };

  const loaderHydrationGenRef = React.useRef(0);
  useEffect(() => {
    const expectedIds = new Set(images.map((im) => im.id));
    const loadedIds = new Set(
      [...jpegLoaderEntries, ...omeLoaderEntries, ...dicomIndexList]
        .filter((entry) => expectedIds.has(entry.sourceImageId))
        .map((entry) => entry.sourceImageId),
    );
    const missingImages = images.filter(
      (im) => im.source && !loadedIds.has(im.id),
    );
    if (missingImages.length === 0) {
      setJpegLoaderEntries((prev) => reconcileLoaderEntries(prev, expectedIds));
      setOmeLoaderEntries((prev) => reconcileLoaderEntries(prev, expectedIds));
      setDicomIndexList((prev) => reconcileLoaderEntries(prev, expectedIds));
      skipLoaderHydrateRef.current = false;
      return;
    }
    if (skipLoaderHydrateRef.current) return;
    const gen = ++loaderHydrationGenRef.current;
    let cancelled = false;
    void withImageLoading(async () => {
      const result = await hydrateLoadersFromImages(missingImages, true);
      if (
        cancelled ||
        gen !== loaderHydrationGenRef.current ||
        skipLoaderHydrateRef.current
      ) {
        return;
      }
      applyHydratedLoaders(result, expectedIds);
    });
    return () => {
      cancelled = true;
    };
  }, [
    images,
    jpegLoaderEntries,
    omeLoaderEntries,
    dicomIndexList,
    applyHydratedLoaders,
    withImageLoading,
  ]);

  const noLoader =
    jpegLoaderEntries.length === 0 &&
    omeLoaderEntries.length === 0 &&
    dicomIndexList.length === 0;

  const onEnsureChannelHistograms = React.useCallback(
    async (channelIds: string[]) => {
      const loaderEntries = [...omeLoaderEntries, ...dicomIndexList];
      if (loaderEntries.length === 0 || channelIds.length === 0) return;
      const doc = useDocumentStore.getState();
      const prevCh = documentSourceChannels(doc);
      const loaderByImageId = new Map(
        loaderEntries.map((e) => [e.sourceImageId, e.loader] as const),
      );

      type Pair = { imageId: string; index: number; channelId: string };
      const pairs: Pair[] = [];
      for (const cid of channelIds) {
        const sc = prevCh.find((c) => c.id === cid);
        if (!sc) continue;
        if (!loaderByImageId.has(sc.imageId)) continue;
        pairs.push({
          imageId: sc.imageId,
          index: sc.index,
          channelId: sc.id,
        });
      }
      if (pairs.length === 0) return;

      const byImage = new Map<string, Pair[]>();
      for (const p of pairs) {
        const list = byImage.get(p.imageId) ?? [];
        list.push(p);
        byImage.set(p.imageId, list);
      }

      const byChannelId = new Map<string, ConfigSourceDistribution>();
      for (const [imageId, plist] of byImage) {
        const loader = loaderByImageId.get(imageId);
        if (!loader) continue;
        const uniqueIdx = [...new Set(plist.map((p) => p.index))];
        const ranges = new Map<number, { min: number; max: number }>();
        for (const p of plist) {
          const ch = prevCh.find((c) => c.id === p.channelId);
          const span = ch ? channelFloatRange(ch) : null;
          if (span) ranges.set(p.index, span);
        }
        const map = await ensureOmeHistogramDistributions(
          loader,
          imageId,
          uniqueIdx,
          ranges,
        );
        for (const p of plist) {
          const dist = map.get(p.index);
          if (dist) byChannelId.set(p.channelId, dist);
        }
      }

      if (byChannelId.size === 0) return;
      const docNow = useDocumentStore.getState();
      const prevChNow = documentSourceChannels(docNow);
      const next = mergeHistogramsIntoSourceChannelsByChannelId(
        prevChNow,
        byChannelId,
      );
      if (next === prevChNow) return;
      docNow.setImages(applySourceChannelsToImages(docNow.images, next));
    },
    [omeLoaderEntries, dicomIndexList],
  );

  const storyImageSource = useDocumentStore((s) => s.metadata.imageSource);
  // Contrast-baked JPEG OME-TIFF matches jpeg-pyramid: display-only, not re-windowed.
  const contrastEditable =
    storyImageSource !== JPEG_OME_TIFF_CONTRAST_IMAGE_SOURCE &&
    (omeLoaderEntries.length > 0 ||
      dicomIndexList.length > 0 ||
      jpegTransferFromImageSource(storyImageSource) === "cube-root");
  const channelEditing = useMemo(
    () => ({
      contrastEditable,
      ensureChannelHistograms: onEnsureChannelHistograms,
    }),
    [contrastEditable, onEnsureChannelHistograms],
  );

  const mainProps = {
    directory_handle,
    ioState,
    exportMode,
    // The images are already cube-root JPEG OME-TIFF; rewrite only the story files.
    canUpdateStoryOnly:
      exportMode === "jpeg-ome-tiff" &&
      storyImageSource === JPEG_OME_TIFF_IMAGE_SOURCE,
    presenting,
    stopExport,
  };

  // Story preview shows export colors for ungrouped channels on the same Deck.
  const {
    images: viewerImages,
    loaderList,
    mainSettingsList,
    imageLayers,
  } = useViewerLayers(
    {
      dicomIndexList,
      omeLoaderEntries,
      jpegLoaderEntries,
      setJpegLoaderEntries,
    },
    { paintExportColors: presenting, remountKey: viewerRemountKey },
  );

  const activeStoryIndex = useAppStore((s) => s.activeStoryIndex);
  const setActiveStory = useAppStore((s) => s.setActiveStory);
  const setStories = useAppStore((s) => s.setStories);
  const _waypoints = useDocumentStore((s) => s.waypoints);

  // Document waypoint lifecycle: the mirror seeds migration; documentStore
  // is authoritative after migration. Logic lives in seedWaypointConfig.
  useEffect(() => {
    if (!viewerViewportSize?.width || !viewerViewportSize?.height) return;
    const action = planWaypointConfigSeedTick({
      mirror: waypointMirror,
      viewportWidth: viewerViewportSize.width,
      viewportHeight: viewerViewportSize.height,
      imageWidth,
      imageHeight,
    });
    applyWaypointSeedAction(action, {
      setStories,
      setMirror: setItems,
    });
  }, [
    waypointMirror,
    viewerViewportSize,
    imageWidth,
    imageHeight,
    setStories,
    setItems,
  ]);

  // Keep the Stories/Shapes mirror warm for Strict Mode / legacy-marker checks.
  useEffect(() => {
    const unsub = useDocumentStore.subscribe((state, prevState) => {
      const waypointsChanged = state.waypoints !== prevState.waypoints;
      const shapesChanged = state.shapes !== prevState.shapes;
      if (!waypointsChanged && !shapesChanged) return;
      setItemsRef.current({
        ...(waypointsChanged
          ? {
              Stories: waypointsToConfigWaypoints(
                documentWaypoints(state),
                useAppStore.getState().waypointAuthoring,
              ),
            }
          : {}),
        ...(shapesChanged ? { Shapes: documentShapes(state) } : {}),
      });
    });
    return () => unsub();
  }, []);

  // Initialize / clamp active waypoint index for the open document
  useEffect(() => {
    const hasWaypoints = _waypoints.length;
    if (
      hasWaypoints &&
      (activeStoryIndex === null || activeStoryIndex >= _waypoints.length)
    ) {
      setActiveStory(0);
    }
  }, [_waypoints, activeStoryIndex, setActiveStory]);

  const enterPlaybackPreview = React.useCallback(() => {
    const state = useAppStore.getState();
    if (
      documentWaypoints(useDocumentStore.getState()).length > 0 &&
      state.activeStoryIndex === null
    ) {
      state.setActiveStory(0);
    }
    React.startTransition(() => {
      setPresenting(true);
    });
  }, []);

  const exitPlaybackPreview = React.useCallback(() => {
    React.startTransition(() => {
      setPresenting(false);
    });
  }, []);

  const onAllow = useImageFileHandle(
    activeStoryId ? `story:${activeStoryId}:img-1` : undefined,
    onRestoredOmeHandle,
  );

  const importOme = async (req: OmeImportRequest): Promise<OmeImportResult> => {
    try {
      if (req.append) {
        const doc = useDocumentStore.getState();
        if (req.source.kind === "local") {
          for (const handle of req.source.handles) {
            const duplicate = await findDuplicateImportTarget(doc.images, {
              kind: "local",
              handle,
            });
            if (duplicate) {
              return {
                ok: false,
                error: duplicateImportError(duplicate),
              };
            }
          }
        } else {
          const duplicate = await findDuplicateImportTarget(doc.images, {
            kind: "url",
            url: req.source.url,
            dicomWeb: false,
          });
          if (duplicate) {
            return { ok: false, error: duplicateImportError(duplicate) };
          }
        }
      }
      if (req.source.kind === "local") {
        if (req.append) {
          const result = await onAppendLocalOmeTiff(
            req.source.path,
            req.source.handles,
            req.role,
            req.rgbDisplay,
            req.channelNames,
          );
          if (!result.ok) return result;
        } else {
          await onStartOmeTiff(
            req.source.path,
            req.source.handles,
            req.role,
            req.rgbDisplay,
            req.channelNames,
          );
        }
      } else if (req.append) {
        const result = await onAppendOmeTiffUrl(
          req.source.url,
          req.role,
          req.rgbDisplay,
          req.channelNames,
        );
        if (!result.ok) return result;
      } else {
        await onStartOmeTiffUrl(
          req.source.url,
          req.role,
          req.rgbDisplay,
          req.channelNames,
        );
      }
      const storyId = useDocumentStore.getState().activeStoryId;
      if (storyId) {
        await saveStoryDocument(
          storyId,
          useDocumentStore.getState().toDocumentData(),
        );
      }
      setImportRevision((r) => r + 1);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : "Couldn't load the image file.",
      };
    }
  };

  const importDicomWeb = async (req: {
    url: string;
  }): Promise<OmeImportResult> => {
    try {
      const series = normalizeDicomWebSeriesUrl(req.url);
      const duplicate = await findDuplicateImportTarget(
        useDocumentStore.getState().images,
        { kind: "url", url: series, dicomWeb: true },
      );
      if (duplicate) {
        return { ok: false, error: duplicateImportError(duplicate) };
      }
      await onStartDicomWeb([[series, ""]]);
      const storyId = useDocumentStore.getState().activeStoryId;
      if (storyId) {
        await saveStoryDocument(
          storyId,
          useDocumentStore.getState().toDocumentData(),
        );
      }
      setImportRevision((r) => r + 1);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error:
          e instanceof Error ? e.message : "Couldn't load the DICOMweb series.",
      };
    }
  };

  const uploadProps = {
    onAllow,
    importRevision,
    onImportOme: importOme,
    onImportDicomWeb: importDicomWeb,
    needsFileAccess: deniedHandleKeys.length > 0,
    onRequestFileAccess: requestLoaderFileAccess,
    missingHandleKeys,
    loadedImageIds: new Set(
      [...omeLoaderEntries, ...jpegLoaderEntries, ...dicomIndexList].map(
        (entry) => entry.sourceImageId,
      ),
    ),
    onLocateImage: locateImage,
    needsStoryRootReconnect: missingStoryRoot,
    onReconnectStoryRoot: reconnectStoryRoot,
    onRemoveImage,
    onReplaceImage,
  };
  const routerProps = {
    ...mainProps,
    noLoader,
    dicomIndexList,
    omeLoaderEntries,
    exitPlaybackPreview,
    viewerImages,
  };
  const imagesPanel = (
    <ChannelEditingProvider value={channelEditing}>
      <ImagesTab
        renderUpload={(slots) => <Upload {...uploadProps} {...slots} />}
      />
    </ChannelEditingProvider>
  );
  const viewer = (
    <div className={styles.viewerHost}>
      {noLoader ? null : (
        <ImageViewer
          key={viewerRemountKey}
          loaderList={loaderList}
          mainSettingsList={mainSettingsList}
          imageLayers={imageLayers}
          omeLoaderEntries={omeLoaderEntries}
          canArrange={!presenting}
        />
      )}
      {isLoadingImage ? (
        <output className={styles.importLoadingOverlay} aria-busy="true">
          <div className={minervaTheme.spinner} />
          <span>Loading…</span>
        </output>
      ) : null}
    </div>
  );
  const imager = (
    <div className={styles.full}>
      <PlaybackModeView
        {...routerProps}
        viewer={viewer}
        imagesPanel={imagesPanel}
      />
    </div>
  );

  return (
    <div className={styles.wrapper}>
      <ConsumePendingLibraryImport
        importOme={importOme}
        importDicomWeb={importDicomWeb}
        onSettled={clearImageLoading}
      />
      {!presenting ? (
        <StoryTitleBar
          onReturnToLibrary={returnToLibrary}
          onExport={() => {
            if (!canExportWithRemoteUrls(images)) {
              void startExport("jpeg-ome-tiff");
            } else if (
              omeLoaderEntries.length > 0 ||
              dicomIndexList.length > 0
            ) {
              setExportSourcePrompt(true);
            } else {
              void startExport("remote-url");
            }
          }}
          onEnterPlaybackPreview={enterPlaybackPreview}
          playbackPreviewDisabled={_waypoints.length === 0}
        />
      ) : null}
      {imager}
      {exportSourcePrompt ? (
        <Dialog
          title="Export story"
          onCancel={() => setExportSourcePrompt(false)}
          actions={[
            {
              label: "Save a copy",
              onClick: () => {
                setExportSourcePrompt(false);
                void startExport("jpeg-ome-tiff");
              },
            },
            {
              label: "Link remote images",
              primary: true,
              onClick: () => {
                setExportSourcePrompt(false);
                void startExport("remote-url");
              },
            },
          ]}
        >
          The images are read from remote URLs. Link to them, or save a
          compressed OME-TIFF copy in the story folder?
        </Dialog>
      ) : exportFolderPrompt ? (
        <Dialog
          title="Export story"
          onCancel={() => setExportFolderPrompt(null)}
          actions={[
            {
              label: "Choose different folder",
              onClick: () => {
                const { mode } = exportFolderPrompt;
                setExportFolderPrompt(null);
                void (async () => {
                  const dirHandle = await pickExportFolder();
                  if (!dirHandle) return;
                  await beginExportToFolder(mode, dirHandle);
                })();
              },
            },
            {
              label: "Update folder",
              primary: true,
              onClick: () => {
                const { mode, root } = exportFolderPrompt;
                setExportFolderPrompt(null);
                void beginExportToFolder(mode, root);
              },
            },
          ]}
        >
          Update the existing folder “{exportFolderPrompt.root.name}”, or pick a
          different one?
        </Dialog>
      ) : null}
    </div>
  );
};

const LibraryOrAuthor = () => {
  const storyId = useUrlStoryId();
  if (!storyId) {
    return <MinervaLibraryPage />;
  }
  return <Content />;
};

const Main = () => {
  /** Remove HTML shell splash whenever Main mounts (library / author shell). */
  React.useEffect(() => {
    document.getElementById("global-loader")?.remove();
  }, []);

  /** Preload psudo worker pool WASM once (avoids cold-start on first Optimize). */
  React.useEffect(() => {
    void warmupPsudoPalette().catch((e) => {
      if (import.meta.env.DEV) {
        console.warn("[psudo] warmup failed", e);
      }
    });
  }, []);

  if (hasAuthorShellSupport()) {
    return (
      <StoryPersistenceRoot>
        <LibraryOrAuthor />
      </StoryPersistenceRoot>
    );
  }
  return (
    <div>
      <p>
        Minerva needs a secure context (HTTPS or localhost). Serve this app over
        HTTPS and reload.
      </p>
    </div>
  );
};

export { Main };
