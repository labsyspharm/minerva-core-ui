import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import {
  FeatureCsvAttachDialog,
  FeatureCsvColumnPick,
  pickFeatureCsv,
} from "@/components/shared/channel/FeatureTable";
import { cx } from "@/components/shared/cx";
import { Dialog } from "@/components/shared/Dialog";
import MoveIcon from "@/components/shared/icons/move.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import { MoreMenu } from "@/components/shared/MoreMenu";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  PanelActionButton,
  PanelIconButton,
} from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import {
  completeFeatureTableIngest,
  ingestFeatureCsvFile,
  peekFeatureCsv,
} from "@/lib/featureTable";
import { isMaskChannel } from "@/lib/imaging/channelKind";
import { detectUrlImageFormat } from "@/lib/imaging/detectImageUrl";
import {
  isDicomWebSeriesUrl,
  normalizeDicomWebSeriesUrl,
} from "@/lib/imaging/dicom.js";
import {
  ensureFileHandlePermission,
  fileHandleFromDataTransferItem,
  findFile,
} from "@/lib/imaging/filesystem";
import {
  dragHasFiles,
  type ImportFileKind,
  importFileKind,
} from "@/lib/imaging/importFileKind";
import {
  isRelativeOmeTiffUrl,
  jpegSourceNeedsLocalRoot,
} from "@/lib/imaging/loadJpegFromDocument";
import {
  markerNamesByChannelIndex,
  peekMarkerCsv,
} from "@/lib/imaging/markerCsv";
import type {
  OmeImageImportRole,
  OmeImportResult,
} from "@/lib/imaging/omeImport";
import type { OmeImageSource } from "@/lib/imaging/omeImportPipeline";
import {
  detectOmeTiffBrightfield,
  detectOmeTiffMask,
  detectOmeTiffRgbLayout,
} from "@/lib/imaging/omeTiff";
import { urlFileName } from "@/lib/imaging/sourceUrl";
import {
  applyOmeRoisFromAnnotationXmlString,
  applyRoisFromGeoJsonString,
} from "@/lib/shapes/applyOmeRoisToDocument";
import { useAppStore } from "@/lib/stores/appStore";
import type { Image } from "@/lib/stores/documentStore";
import {
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { uniqueImageDisplayLabels } from "@/lib/stores/storeUtils";
import styles from "./Upload.module.css";

export type { OmeImportResult };

export type OmeImportRequest = {
  /** Intensity stack vs label / segmentation file. */
  role: OmeImageImportRole;
  append: boolean;
  rgbDisplay?: boolean;
  source:
    | { kind: "local"; path: string; handles: Handle.File[] }
    | { kind: "url"; url: string };
  /** Fluorescence import: 0-based channel index → marker name. */
  channelNames?: ReadonlyMap<number, string>;
};

/**
 * Hooks for the author Images tab. Each image is a grid line: its name
 * (its pencil renames), `renderImageHeaderExtra`'s cells, then Arrange,
 * "⋯" (Replace image), Delete and `renderImageHeaderEnd` (quiet at rest);
 * `renderImageBody` goes under it.
 */
export type UploadSlots = {
  /** Under each image's line (its channels). */
  renderImageBody?: (image: Image) => ReactNode;
  /** Cells on each image's line, before Arrange, "⋯" and Delete. */
  renderImageHeaderExtra?: (image: Image) => ReactNode;
  /** Last on each image's line, after Delete (its eye). */
  renderImageHeaderEnd?: (image: Image) => ReactNode;
  /** Above the scrolling body, outside it (the channel groups). */
  dockAfter?: ReactNode;
  /**
   * Inside the scrolling body, above the images; `addImage` opens the add
   * fly-out under the element it's given (e.g. a header "+").
   */
  bodyBefore?: (addImage: (anchor: HTMLElement) => void) => ReactNode;
  /**
   * `dockAfter` and the body each take the height their content needs, up to
   * half, each scrolling on its own. A folded one (`false`) keeps only its
   * header (the body then leaves the images out) and the other may take all
   * the room.
   */
  split?: { dock: boolean; body: boolean };
  /** Picking channels for a group: each image's rename, actions and end are off. */
  picking?: boolean;
  /** On the scrolling body (e.g. a frame while picking). */
  bodyClassName?: string;
};

type UploadProps = UploadSlots & {
  onAllow: (kinds: readonly ImportFileKind[]) => Promise<Handle.File[]>;
  /**
   * Drop / Browse route by extension. Images open the import dialog. With this
   * (Library), `.json` stories are accepted; without it (a story), `.xml` OME
   * and `.geojson` ROIs attach to the story and `.csv` feature tables to a mask.
   */
  onImportStory?: (file: File) => void | Promise<void>;
  /** Bumps after a successful image import; clears pending add state. */
  importRevision?: number;
  onImportOme?: (
    req: OmeImportRequest,
  ) => Promise<OmeImportResult | undefined> | OmeImportResult | undefined;
  onImportDicomWeb?: (req: {
    url: string;
  }) => Promise<OmeImportResult | undefined> | OmeImportResult | undefined;
  /** Local handles present but Chrome revoked access after reload. */
  needsFileAccess?: boolean;
  onRequestFileAccess?: () => void | Promise<void>;
  /**
   * Local `source` exists but the handle was never persisted (Firefox) or was
   * cleared — user must pick the file again.
   */
  missingHandleKeys?: string[];
  /** Images with an open loader; a relative TIFF among them needs no locating. */
  loadedImageIds?: ReadonlySet<string>;
  /** File or http(s) URL chosen for an image that still needs its file. Keeps the image id. */
  onLocateImage?: (
    imageId: string,
    source: OmeImageSource,
  ) => void | Promise<void>;
  /** JPEG-pyramid story needs its export directory re-selected. */
  needsStoryRootReconnect?: boolean;
  onReconnectStoryRoot?: () => void | Promise<void>;
  /** Remove a document image (and its loaders / group rows). */
  onRemoveImage?: (imageId: string) => void | Promise<void>;
  /**
   * Replace pixels for an image with a new OME-TIFF file or URL. Keeps channel
   * ids so groups and waypoints stay linked; assigns a new image id.
   */
  onReplaceImage?: (
    imageId: string,
    source: OmeImageSource,
  ) => void | Promise<void>;
  row?: boolean;
  disabled?: boolean;
};

type PendingLocal = {
  kind: "local";
  handles: Handle.File[];
  label: string;
};
type PendingUrl = { kind: "url"; url: string };
type PendingSource = PendingLocal | PendingUrl;

type OverlayFormat = "ome-tiff" | "dicomweb";

const FORMAT_OPTIONS: { format: OverlayFormat; label: string }[] = [
  { format: "ome-tiff", label: "OME-TIFF" },
  { format: "dicomweb", label: "DICOMweb" },
];

function FormatChip({
  label,
  selected,
  suggested,
  muted,
  onClick,
}: {
  label: string;
  selected: boolean;
  suggested?: boolean;
  muted?: boolean;
  onClick: () => void;
}) {
  return (
    <PanelActionButton
      aria-pressed={selected}
      className={cx(
        selected && styles.typeChipActive,
        suggested && styles.typeChipSuggested,
        muted && styles.typeChipMuted,
      )}
      onClick={onClick}
    >
      {label}
    </PanelActionButton>
  );
}

function sourceFileReference(im: Image): string | null {
  const src = im.source;
  if (src?.kind === "url" || src?.kind === "jpeg") {
    const leaf = urlFileName(src.url);
    if (leaf && leaf !== ".") return leaf;
  }
  const base = im.basename.trim();
  return base || null;
}

/** A file or URL whose name clearly says it's a mask. */
function looksLikeMask(pathOrName: string): boolean {
  const leaf = (pathOrName.split(/[\\/]/).pop() ?? pathOrName).toLowerCase();
  return /(?:^|[^a-z0-9])(?:masks?|labels?|labelmap|segmentation|segs?)(?:[^a-z0-9]|$)/.test(
    leaf,
  );
}

function inferFormat(pending: PendingSource): OverlayFormat {
  if (pending.kind === "local") return "ome-tiff";
  return isDicomWebSeriesUrl(pending.url) ? "dicomweb" : "ome-tiff";
}

function pendingLabel(pending: PendingSource): string {
  if (pending.kind === "local") return pending.label;
  return pending.url;
}

/**
 * The fly-out under the control that opened it: add an image (a header "+"),
 * or a file or URL for one image (locate its missing file, or replace it).
 */
type Popup = { anchor: RefObject<HTMLElement | null> } & (
  | { mode: "add" }
  | { mode: "locate" | "replace"; imageId: string }
);

const Upload = (props: UploadProps) => {
  const {
    onAllow,
    onImportStory,
    importRevision = 0,
    onImportOme,
    onImportDicomWeb,
    needsFileAccess = false,
    onRequestFileAccess,
    missingHandleKeys = [],
    loadedImageIds,
    onLocateImage,
    needsStoryRootReconnect = false,
    onReconnectStoryRoot,
    onRemoveImage,
    onReplaceImage,
    row = false,
    disabled = false,
    renderImageBody,
    renderImageHeaderExtra,
    renderImageHeaderEnd,
    dockAfter,
    bodyBefore,
    split = { dock: true, body: true },
    picking = false,
    bodyClassName,
  } = props;

  const images = useDocumentStore((s) => s.images);
  // Once there are images, the inline strip gives way to the add fly-out.
  const [popup, setPopup] = useState<Popup | null>(null);
  // Locating or replacing: the image a file or URL goes to.
  const pointTarget = popup && popup.mode !== "add" ? popup : null;
  // Its image deleted, it has nowhere to go.
  if (pointTarget && !images.some((im) => im.id === pointTarget.imageId)) {
    setPopup(null);
  }
  // It and the inline strip share one draft; each starts empty.
  const openPopup = (next: Popup | null) => {
    setPopup(next);
    setUrlDraft("");
    setImportError(null);
  };
  // Its control again closes it.
  const togglePopup = (next: Popup) => {
    const same =
      popup?.mode === next.mode && popup.anchor.current === next.anchor.current;
    openPopup(same ? null : next);
  };

  // A cleared name goes back to the file's.
  const renameImage = (imageId: string, name: string) => {
    const doc = useDocumentStore.getState();
    doc.setImages(
      doc.images.map((im) =>
        im.id === imageId ? { ...im, label: name || undefined } : im,
      ),
    );
  };

  const arrangeImageId = useAppStore((s) => s.arrangeImageId);
  const setArrangeImageId = useAppStore((s) => s.setArrangeImageId);

  const [urlDraft, setUrlDraft] = useState("");
  const [pending, setPending] = useState<PendingSource | null>(null);
  const [overlayRole, setOverlayRole] =
    useState<OmeImageImportRole>("intensity");
  const [overlayFormat, setOverlayFormat] = useState<OverlayFormat>("ome-tiff");
  const [detectedRole, setDetectedRole] =
    useState<OmeImageImportRole>("intensity");
  const [detectedFormat, setDetectedFormat] =
    useState<OverlayFormat>("ome-tiff");
  const [overlayRgbDisplay, setOverlayRgbDisplay] = useState(false);
  /** null = not asking / still detecting; boolean = suggested Brightfield chip. */
  const [detectedRgbDisplay, setDetectedRgbDisplay] = useState<boolean | null>(
    null,
  );
  const [detecting, setDetecting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [stripErrorAt, setStripErrorAt] = useState<"drop" | "url">("drop");
  const [importBusy, setImportBusy] = useState(false);
  const [featureCsvFile, setFeatureCsvFile] = useState<File | null>(null);
  const [featureCsvCols, setFeatureCsvCols] = useState<{
    headers: string[];
    id: string;
    name: string;
  } | null>(null);
  const clearFeatureCsv = useCallback(() => {
    setFeatureCsvFile(null);
    setFeatureCsvCols(null);
  }, []);
  useEffect(() => {
    if (!featureCsvFile) return;
    let cancel = false;
    setFeatureCsvCols(null);
    const peek =
      overlayRole === "segmentation" ? peekFeatureCsv : peekMarkerCsv;
    void peek(featureCsvFile).then((cols) => {
      if (cancel) return;
      if (!cols) {
        setFeatureCsvCols(null);
        return;
      }
      const id = "id" in cols && typeof cols.id === "string" ? cols.id : "";
      setFeatureCsvCols({
        headers: cols.headers,
        id,
        name: cols.name,
      });
    });
    return () => {
      cancel = true;
    };
  }, [featureCsvFile, overlayRole]);
  const [csvDrop, setCsvDrop] = useState<{
    file: File;
    masks: { id: string; name?: string }[];
  } | null>(null);
  /** Brief success line in the drop zone (annotations / feature table). */
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);
  const [dragging, setDragging] = useState(false);
  const acceptDroppedFilesRef = useRef<(dt: DataTransfer) => Promise<void>>(
    async () => {},
  );
  const localPickInFlightRef = useRef(false);

  useEffect(() => {
    let depth = 0;
    let hideTimer = 0;
    const end = () => {
      window.clearTimeout(hideTimer);
      depth = 0;
      setDragging(false);
    };
    const onDragEnter = (e: DragEvent) => {
      if (!dragHasFiles(e) || disabled) return;
      e.preventDefault();
      depth += 1;
      setDragging(true);
    };
    const onDragLeave = (e: DragEvent) => {
      if (!dragHasFiles(e) || disabled) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const onDragOver = (e: DragEvent) => {
      if (!dragHasFiles(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = disabled ? "none" : "copy";
      }
      if (disabled) return;
      // A drag that began before mount (another tab) never sent us dragenter.
      depth = Math.max(depth, 1);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(end, 1000);
      setDragging(true);
    };
    const onDrop = (e: DragEvent) => {
      if (!dragHasFiles(e)) return;
      e.preventDefault();
      e.stopPropagation();
      end();
      if (disabled || !e.dataTransfer) return;
      void acceptDroppedFilesRef.current(e.dataTransfer);
    };
    window.addEventListener("dragenter", onDragEnter, true);
    window.addEventListener("dragleave", onDragLeave, true);
    window.addEventListener("dragover", onDragOver, true);
    window.addEventListener("drop", onDrop, true);
    window.addEventListener("dragend", end, true);
    return () => {
      end();
      window.removeEventListener("dragenter", onDragEnter, true);
      window.removeEventListener("dragleave", onDragLeave, true);
      window.removeEventListener("dragover", onDragOver, true);
      window.removeEventListener("drop", onDrop, true);
      window.removeEventListener("dragend", end, true);
    };
  }, [disabled]);
  const prevImportRev = useRef(importRevision);
  const formatDetectAbortRef = useRef<AbortController | null>(null);
  const formatChosenByUserRef = useRef(false);
  const roleChosenByUserRef = useRef(false);
  const rgbDisplayChosenByUserRef = useRef(false);

  const dicomAllowed =
    pending?.kind === "url" && overlayRole !== "segmentation";
  const urlReady = /^https?:\/\/.+/.test(urlDraft.trim());

  const abortFormatDetect = useCallback(() => {
    formatDetectAbortRef.current?.abort();
    formatDetectAbortRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      abortFormatDetect();
    };
  }, [abortFormatDetect]);

  useEffect(() => {
    if (prevImportRev.current === importRevision) return;
    // OME save bumps revision before a paired CSV ingest finishes. Stay on
    // the overlay until runImport clears importBusy.
    if (importBusy) return;
    prevImportRev.current = importRevision;
    if (importError) return;
    abortFormatDetect();
    setPending(null);
    setImportError(null);
    setUrlDraft("");
    clearFeatureCsv();
  }, [
    abortFormatDetect,
    importBusy,
    importError,
    importRevision,
    clearFeatureCsv,
  ]);

  const openPending = useCallback(
    (next: PendingSource) => {
      abortFormatDetect();
      formatChosenByUserRef.current = false;
      roleChosenByUserRef.current = false;
      rgbDisplayChosenByUserRef.current = false;
      const role: OmeImageImportRole = looksLikeMask(pendingLabel(next))
        ? "segmentation"
        : "intensity";
      const format = role === "segmentation" ? "ome-tiff" : inferFormat(next);
      // The import dialog takes over from the add fly-out.
      setPopup(null);
      setPending(next);
      setOverlayRole(role);
      setOverlayFormat(format);
      setDetectedRole(role);
      setDetectedFormat(format);
      setOverlayRgbDisplay(false);
      setDetectedRgbDisplay(null);
      setDetecting(false);
      setImportError(null);
      clearFeatureCsv();

      const ac = new AbortController();
      formatDetectAbortRef.current = ac;
      void (async () => {
        try {
          let detectedFormat = format;
          if (next.kind === "url") {
            detectedFormat = await detectUrlImageFormat(next.url, ac.signal);
            if (ac.signal.aborted) return;
            setDetectedFormat(detectedFormat);
            if (!formatChosenByUserRef.current) {
              setOverlayFormat(detectedFormat);
            }
          }
          if (detectedFormat !== "ome-tiff") return;

          const source =
            next.kind === "local" ? await next.handles[0].getFile() : next.url;
          if (ac.signal.aborted) return;
          setDetecting(true);

          // 3-channel OME: skip mask detect; suggest Brightfield vs Fluorescence.
          // Packed RGB (one channel, SamplesPerPixel=3) is interleaved H&E.
          // Only three separate planes are ambiguous.
          const rgbLayout = await detectOmeTiffRgbLayout(source, ac.signal);
          if (ac.signal.aborted) return;

          if (rgbLayout) {
            setDetectedRole("intensity");
            if (!roleChosenByUserRef.current) {
              setOverlayRole("intensity");
            }
            if (rgbLayout === "packed") {
              setDetectedRgbDisplay(true);
              if (!rgbDisplayChosenByUserRef.current) {
                setOverlayRgbDisplay(true);
              }
              return;
            }
            setDetectedRgbDisplay(false);
            try {
              const isBrightfield = await detectOmeTiffBrightfield(
                source,
                ac.signal,
              );
              if (ac.signal.aborted) return;
              setDetectedRgbDisplay(isBrightfield);
              if (!rgbDisplayChosenByUserRef.current) {
                setOverlayRgbDisplay(isBrightfield);
              }
            } catch (error) {
              if (!ac.signal.aborted) {
                console.warn("[minerva] brightfield suggestion failed", error);
              }
            }
            return;
          }

          setDetectedRgbDisplay(null);
          const result = await detectOmeTiffMask(source, ac.signal);
          if (ac.signal.aborted) return;

          if (
            !roleChosenByUserRef.current &&
            (result.score != null || result.label === "rgb")
          ) {
            const detected =
              result.label === "mask" ? "segmentation" : "intensity";
            setDetectedRole(detected);
            setOverlayRole(detected);
          }
        } catch (error) {
          if (!ac.signal.aborted) {
            console.warn("[minerva] import detection failed", error);
          }
        } finally {
          if (!ac.signal.aborted) setDetecting(false);
          if (formatDetectAbortRef.current === ac) {
            formatDetectAbortRef.current = null;
          }
        }
      })();
    },
    [abortFormatDetect, clearFeatureCsv],
  );

  const clearPending = useCallback(() => {
    abortFormatDetect();
    setPending(null);
    setImportError(null);
    clearFeatureCsv();
  }, [abortFormatDetect, clearFeatureCsv]);

  const applyPointedSource = useCallback(
    async (source: OmeImageSource): Promise<boolean> => {
      if (!pointTarget) return false;
      setPopup(null);
      const apply =
        pointTarget.mode === "replace" ? onReplaceImage : onLocateImage;
      await apply?.(pointTarget.imageId, source);
      return true;
    },
    [pointTarget, onReplaceImage, onLocateImage],
  );

  const acceptedKinds: ImportFileKind[] = pointTarget
    ? ["image"]
    : onImportStory
      ? ["image", "story"]
      : ["image", "annotations", "featureTable"];

  const failDrop = (message: string) => {
    setStripErrorAt("drop");
    setImportError(message);
  };

  const importOtherFile = async (kind: ImportFileKind, file: File) => {
    if (kind === "story") {
      await onImportStory?.(file);
    } else if (kind === "annotations") {
      const text = await file.text();
      // XML never starts with `{` or `[`; GeoJSON always does.
      const r = /^\s*[{[]/.test(text)
        ? applyRoisFromGeoJsonString(text, file.name)
        : applyOmeRoisFromAnnotationXmlString(text);
      if (r.success === false) failDrop(r.error);
      else {
        const n = r.shapeCount;
        setNotice(`Imported ${n} annotation${n === 1 ? "" : "s"}.`);
        // Show them: the Story tab opens the waypoint they were added to.
        useAppStore.getState().setEditWaypointOnOpen(r.waypointId);
      }
    } else {
      const doc = useDocumentStore.getState();
      const hasTable = new Set(doc.featureTables.map((t) => t.sourceChannelId));
      const masks = flattenImageChannelsInDocumentOrder(doc.images).filter(
        isMaskChannel,
      );
      const free = masks.flatMap(({ id, name }) =>
        id && !hasTable.has(id) ? [{ id, name }] : [],
      );
      if (free.length > 0) setCsvDrop({ file, masks: free });
      else
        failDrop(
          masks.length > 0
            ? "Every mask already has a feature table."
            : "Add a segmentation mask before attaching a feature table.",
        );
    }
  };

  const acceptLocalHandle = async (handle: Handle.File) => {
    setImportError(null);
    setNotice(null);
    const kind = importFileKind(handle.name);
    if (!acceptedKinds.includes(kind)) {
      failDrop(
        pointTarget
          ? "Choose an image file."
          : onImportStory
            ? "Open a story to add this file."
            : "Import story files from the library.",
      );
      return;
    }
    if (!(await ensureFileHandlePermission(handle))) {
      failDrop("Allow file access to read this file.");
      return;
    }
    if (!(await findFile({ handle }))) {
      failDrop("Couldn't read the selected file.");
      return;
    }
    if (kind !== "image") {
      try {
        await importOtherFile(kind, await handle.getFile());
      } catch (e: unknown) {
        failDrop(
          e instanceof Error ? e.message : "Couldn't read the selected file.",
        );
      }
      return;
    }
    if (await applyPointedSource({ kind: "local", handle })) return;
    openPending({
      kind: "local",
      handles: [handle],
      label: handle.name || "image.ome.tif",
    });
  };

  const browseLocal = async () => {
    if (disabled || localPickInFlightRef.current) return;
    localPickInFlightRef.current = true;
    setImportError(null);
    try {
      const [handle] = await onAllow(acceptedKinds);
      if (handle) await acceptLocalHandle(handle);
    } finally {
      localPickInFlightRef.current = false;
    }
  };

  const acceptUrlDraft = useCallback(() => {
    if (disabled) return;
    if (!urlReady) {
      setStripErrorAt("url");
      setImportError("Enter a valid http(s) URL.");
      return;
    }
    const url = urlDraft.trim();
    if (pointTarget) {
      setUrlDraft("");
      void applyPointedSource({ kind: "url", url });
      return;
    }
    openPending({ kind: "url", url });
  }, [
    applyPointedSource,
    disabled,
    openPending,
    pointTarget,
    urlDraft,
    urlReady,
  ]);

  acceptDroppedFilesRef.current = async (dt) => {
    if (disabled) return;
    const items = [...dt.items].filter((i) => i.kind === "file");
    if (items.length === 0) {
      failDrop("Drop a file to add it.");
      return;
    }
    const handle = await fileHandleFromDataTransferItem(items[0]);
    if (!handle) {
      failDrop("Couldn't read the dropped file.");
      return;
    }
    await acceptLocalHandle(handle);
  };

  const runImport = async () => {
    if (!pending || importBusy) return;
    setImportBusy(true);
    setImportError(null);
    try {
      const role = overlayRole;
      const format =
        !dicomAllowed && overlayFormat === "dicomweb"
          ? "ome-tiff"
          : overlayFormat;

      if (format === "dicomweb") {
        if (pending.kind !== "url") {
          setImportError("DICOMweb needs a series URL.");
          return;
        }
        if (!isDicomWebSeriesUrl(pending.url)) {
          setImportError(
            "DICOMweb URL must include a /studies/{id}/series/{id} path.",
          );
          return;
        }
        if (!onImportDicomWeb) {
          setImportError("DICOMweb import is unavailable.");
          return;
        }
        const seriesUrl = normalizeDicomWebSeriesUrl(pending.url);
        const result = await onImportDicomWeb({ url: seriesUrl });
        if (result && result.ok === false) setImportError(result.error);
        return;
      }

      if (!onImportOme) {
        setImportError("Image import is unavailable.");
        return;
      }
      const rgbDisplay =
        role === "intensity" &&
        (detectedRgbDisplay != null || rgbDisplayChosenByUserRef.current)
          ? overlayRgbDisplay
          : undefined;
      const attachCsv = role === "segmentation" ? featureCsvFile : null;
      const attachMarkers =
        role === "intensity" && !overlayRgbDisplay ? featureCsvFile : null;
      let channelNames: Map<number, string> | undefined;
      if (attachMarkers) {
        const parsed = markerNamesByChannelIndex(
          await attachMarkers.text(),
          featureCsvCols?.name ? { name: featureCsvCols.name } : null,
        );
        if (parsed.ok === false) {
          setImportError(parsed.error);
          return;
        }
        channelNames = parsed.names;
      }
      const beforeMaskIds = attachCsv
        ? new Set(
            flattenImageChannelsInDocumentOrder(
              useDocumentStore.getState().images,
            )
              .filter(isMaskChannel)
              .map((c) => c.id),
          )
        : null;
      // Start CSV extract immediately so Chrome doesn't revoke the File during OME import.
      const csvJob = attachCsv
        ? ingestFeatureCsvFile(
            attachCsv,
            featureCsvCols
              ? { id: featureCsvCols.id, name: featureCsvCols.name }
              : undefined,
          )
        : null;
      const result = await onImportOme({
        role,
        append: images.length > 0,
        rgbDisplay,
        channelNames,
        source:
          pending.kind === "local"
            ? {
                kind: "local",
                path: pending.label,
                handles: pending.handles,
              }
            : { kind: "url", url: pending.url },
      });
      if (result && result.ok === false) {
        setImportError(result.error);
        return;
      }
      const sourceChannelId = beforeMaskIds
        ? flattenImageChannelsInDocumentOrder(
            useDocumentStore.getState().images,
          ).find((c) => isMaskChannel(c) && !beforeMaskIds.has(c.id))?.id
        : undefined;
      if (result?.ok && csvJob && sourceChannelId) {
        const attached = await completeFeatureTableIngest(
          sourceChannelId,
          csvJob,
        );
        if (attached.ok === false) setImportError(attached.error);
      }
    } finally {
      setImportBusy(false);
    }
  };

  // As the viewer and legend name them ("X (2)" for a second "X").
  const imageLabels = uniqueImageDisplayLabels(images);
  const renderImageRow = (im: Image) => {
    const title = imageLabels.get(im.id) ?? "Image";
    const localKey =
      im.source?.kind === "local" ? im.source.handleKey : undefined;
    const needsReselect =
      !!localKey && missingHandleKeys.includes(localKey) && !!onLocateImage;
    const unloaded = !loadedImageIds?.has(im.id);
    const relativeUnloaded =
      im.source?.kind === "url" &&
      isRelativeOmeTiffUrl(im.source.url) &&
      unloaded;
    // Files that may only need permission again (after a reload) ask for it
    // first; a relative TIFF still unloaded after that is located. An open
    // image needs nothing, whatever other files are waiting on.
    const needsPermission =
      needsFileAccess &&
      !!onRequestFileAccess &&
      (im.source?.kind === "local"
        ? !needsReselect && unloaded
        : relativeUnloaded);
    const needsLocateFile =
      !!onLocateImage && relativeUnloaded && !needsPermission;
    const needsStoryDir =
      needsStoryRootReconnect &&
      !!onReconnectStoryRoot &&
      im.source?.kind === "jpeg" &&
      jpegSourceNeedsLocalRoot(im.source.url);
    const showAccessRow =
      needsReselect || needsLocateFile || needsPermission || needsStoryDir;
    const fileReference = showAccessRow ? sourceFileReference(im) : null;

    const pointing = pointTarget?.imageId === im.id ? pointTarget.mode : null;
    const removeImage = () => {
      if (
        !window.confirm(
          `Delete “${title}”? Its channels are also removed from any channel groups.`,
        )
      )
        return;
      void onRemoveImage?.(im.id);
    };
    const deleteButton = (className?: string) =>
      onRemoveImage ? (
        <PanelIconButton
          variant="row"
          className={className}
          title="Delete image"
          aria-label={`Delete ${title}`}
          onClick={removeImage}
        >
          <TrashIcon aria-hidden />
        </PanelIconButton>
      ) : null;
    return (
      <article key={im.id} className={styles.imageRow}>
        {/* A file to allow or locate shows only that and Delete: its
            channels, arranging and replacing wait until it opens. */}
        {showAccessRow ? (
          <div className={styles.fileAccessRow}>
            {fileReference ? (
              <div className={styles.fileAccessName} title={fileReference}>
                {fileReference}
              </div>
            ) : null}
            <PanelActionButton
              className={styles.fileAccessAction}
              active={pointing === "locate"}
              aria-pressed={
                needsReselect || needsLocateFile
                  ? pointing === "locate"
                  : undefined
              }
              onClick={(e) => {
                if (needsStoryDir) void onReconnectStoryRoot?.();
                else if (needsReselect || needsLocateFile) {
                  togglePopup({
                    mode: "locate",
                    imageId: im.id,
                    anchor: { current: e.currentTarget },
                  });
                } else void onRequestFileAccess?.();
              }}
            >
              {needsStoryDir
                ? "Choose story folder"
                : needsReselect || needsLocateFile
                  ? "Locate file"
                  : "Allow file access"}
            </PanelActionButton>
            {deleteButton(styles.fileAccessAction)}
          </div>
        ) : (
          <>
            <TruncatedName
              name={title}
              className={styles.imageName}
              onRenamed={
                picking ? undefined : (name) => renameImage(im.id, name)
              }
            >
              {/* Focusable, so the keyboard shows it whole and F2 renames;
                  a click renames, as the waypoint detail's title does. */}
              {picking
                ? undefined
                : (text, id, rename) => (
                    <button
                      type="button"
                      id={id}
                      className={cx(
                        minervaTheme.focusRing,
                        minervaTheme.bare,
                        styles.imageNameButton,
                      )}
                      onClick={rename}
                    >
                      {text}
                    </button>
                  )}
            </TruncatedName>
            {renderImageHeaderExtra?.(im)}
            {picking ? null : (
              <div className={cx(styles.imageActions, minervaTheme.quietRow)}>
                <PanelIconButton
                  variant="row"
                  title="Arrange"
                  aria-label={`Arrange ${title}`}
                  aria-pressed={arrangeImageId === im.id}
                  active={arrangeImageId === im.id}
                  onClick={() =>
                    setArrangeImageId(arrangeImageId === im.id ? null : im.id)
                  }
                >
                  <MoveIcon aria-hidden />
                </PanelIconButton>
                {onReplaceImage &&
                im.source?.kind !== "jpeg" &&
                im.source?.kind !== "dicomWeb" ? (
                  <MoreMenu
                    name={title}
                    items={[
                      {
                        label: "Replace image",
                        // Its fly-out opens under the "⋯".
                        onSelect: (anchor) =>
                          openPopup({
                            mode: "replace",
                            imageId: im.id,
                            anchor,
                          }),
                      },
                    ]}
                  />
                ) : null}
                {deleteButton()}
                {renderImageHeaderEnd?.(im)}
              </div>
            )}
            {renderImageBody?.(im)}
          </>
        )}
      </article>
    );
  };

  const imageRows = images.map(renderImageRow);

  const stripError = importError && !pending ? importError : null;
  const dropError = stripErrorAt === "drop" ? stripError : null;
  const urlError = stripErrorAt === "url" ? stripError : null;
  // Stacked in the fly-out; a row inline (no images yet, or the library).
  const renderAddStrip = (inPopup: boolean) => (
    <div className={cx(styles.addStrip, !inPopup && styles.addStripRow)}>
      <button
        type="button"
        className={cx(minervaTheme.focusRing, styles.dropZone)}
        disabled={disabled}
        aria-invalid={dropError ? true : undefined}
        onClick={() => void browseLocal()}
      >
        <span
          className={cx(styles.dropZoneTitle, dropError && styles.importError)}
          role={dropError ? "alert" : notice ? "status" : undefined}
        >
          {dropError ??
            (pointTarget
              ? "Drop or browse image file"
              : (notice ?? "Drop or browse file"))}
        </span>
      </button>
      <div className={styles.orDivider}>
        <span>or</span>
      </div>
      <div className={styles.urlRow}>
        <div className={styles.urlField}>
          <input
            type="url"
            className={cx(minervaTheme.input, styles.urlInput)}
            placeholder="Image URL"
            aria-label="Image URL"
            aria-invalid={urlError ? true : undefined}
            value={urlDraft}
            disabled={disabled}
            onChange={(e) => {
              setUrlDraft(e.target.value);
              setImportError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                acceptUrlDraft();
              }
            }}
          />
          {urlDraft.trim() ? (
            <PanelActionButton
              className={styles.urlAdd}
              disabled={disabled || !urlReady}
              onClick={acceptUrlDraft}
            >
              Add
            </PanelActionButton>
          ) : null}
        </div>
        {urlError ? (
          <div className={styles.importError} role="alert">
            {urlError}
          </div>
        ) : null}
      </div>
    </div>
  );

  const importDisabled = importBusy || detecting || disabled;
  let overlayBusyLabel = "Importing…";
  if (detecting) overlayBusyLabel = "Detecting…";
  else if (featureCsvFile && overlayRole === "segmentation") {
    overlayBusyLabel = "Loading feature table…";
  }

  const addStrip = renderAddStrip(false);

  return (
    <>
      {dragging
        ? createPortal(
            <output className={styles.windowDrop}>
              {pointTarget ? "Drop image file" : "Drop file"}
            </output>,
            document.body,
          )
        : null}
      {popup ? (
        <AnchoredPopover
          role="dialog"
          aria-label={
            !pointTarget
              ? "Add image"
              : pointTarget.mode === "locate"
                ? "Locate image file or URL"
                : "Replace image with a file or URL"
          }
          anchor={popup.anchor}
          className={styles.popup}
          onClose={() => setPopup(null)}
        >
          {renderAddStrip(true)}
        </AnchoredPopover>
      ) : null}
      {row ? (
        addStrip
      ) : (
        <div className={panel.authorPanel}>
          <div className={styles.splitArea}>
            {dockAfter != null ? (
              <div
                className={cx(
                  styles.splitTop,
                  split.dock ? styles.splitGrow : styles.splitFixed,
                )}
              >
                {dockAfter}
              </div>
            ) : null}
            <div
              className={cx(
                panel.authorPanelBody,
                panel.thinScrollbar,
                split.body ? styles.splitGrow : styles.splitFixed,
                bodyClassName,
              )}
            >
              {bodyBefore?.((el) =>
                togglePopup({ mode: "add", anchor: { current: el } }),
              )}
              {split.body ? imageRows : null}
              {/* With no images yet, inline; after that, the header's "+". */}
              {imageRows.length === 0 ? (
                <div className={styles.addDock}>{addStrip}</div>
              ) : null}
            </div>
          </div>
        </div>
      )}
      {pending ? (
        <Dialog
          title={pendingLabel(pending)}
          error={importError}
          busy={importBusy || detecting}
          busyLabel={overlayBusyLabel}
          disabled={importDisabled}
          onCancel={clearPending}
          cancelDisabled={importBusy || disabled}
          actions={[
            {
              label: "Import",
              primary: true,
              disabled: importDisabled,
              onClick: () => void runImport(),
            },
          ]}
        >
          <div className={styles.typeRow}>
            <span className={styles.fieldLabel}>Image type</span>
            <FormatChip
              label="Fluorescence"
              selected={overlayRole === "intensity" && !overlayRgbDisplay}
              suggested={overlayRole === "intensity" && !overlayRgbDisplay}
              muted={detectedRgbDisplay === true}
              onClick={() => {
                roleChosenByUserRef.current = true;
                rgbDisplayChosenByUserRef.current = true;
                setOverlayRole("intensity");
                setOverlayRgbDisplay(false);
              }}
            />
            {detectedRgbDisplay != null ? (
              <FormatChip
                label="Brightfield"
                selected={overlayRole === "intensity" && overlayRgbDisplay}
                suggested={overlayRole === "intensity" && overlayRgbDisplay}
                muted={
                  detectedRole !== "intensity" || detectedRgbDisplay !== true
                }
                onClick={() => {
                  roleChosenByUserRef.current = true;
                  rgbDisplayChosenByUserRef.current = true;
                  setOverlayRole("intensity");
                  setOverlayRgbDisplay(true);
                }}
              />
            ) : null}
            <FormatChip
              label="Segmentation mask"
              selected={overlayRole === "segmentation"}
              suggested={overlayRole === "segmentation"}
              onClick={() => {
                roleChosenByUserRef.current = true;
                setOverlayRole("segmentation");
                formatChosenByUserRef.current = true;
                setOverlayFormat("ome-tiff");
              }}
            />
          </div>
          {dicomAllowed ? (
            <div className={styles.typeSection}>
              <div className={styles.typeRow}>
                <span className={styles.fieldLabel}>Format</span>
                {FORMAT_OPTIONS.map(({ format, label }) => (
                  <FormatChip
                    key={format}
                    label={label}
                    selected={overlayFormat === format}
                    suggested={detectedFormat === format}
                    muted={detectedFormat !== format}
                    onClick={() => {
                      formatChosenByUserRef.current = true;
                      setOverlayFormat(format);
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}
          {overlayRole === "segmentation" ||
          (overlayRole === "intensity" && !overlayRgbDisplay) ? (
            <div className={styles.typeRow}>
              <span className={styles.fieldLabel}>
                {overlayRole === "segmentation" ? "Feature table" : "Markers"}
              </span>
              <PanelActionButton
                onClick={() => {
                  void (async () => {
                    const file = await pickFeatureCsv(
                      overlayRole === "segmentation"
                        ? "Feature table CSV"
                        : "Markers CSV",
                    );
                    if (!file) return;
                    setFeatureCsvFile(file);
                  })();
                }}
              >
                {featureCsvFile ? featureCsvFile.name : "Optional CSV"}
              </PanelActionButton>
            </div>
          ) : null}
          {featureCsvCols &&
          overlayRole === "segmentation" &&
          featureCsvCols.id ? (
            <FeatureCsvColumnPick
              headers={featureCsvCols.headers}
              id={featureCsvCols.id}
              name={featureCsvCols.name}
              onId={(id) => setFeatureCsvCols({ ...featureCsvCols, id })}
              onName={(name) => setFeatureCsvCols({ ...featureCsvCols, name })}
            />
          ) : null}
          {featureCsvCols &&
          overlayRole === "intensity" &&
          !overlayRgbDisplay &&
          featureCsvCols.name ? (
            <FeatureCsvColumnPick
              headers={featureCsvCols.headers}
              name={featureCsvCols.name}
              onName={(name) => setFeatureCsvCols({ ...featureCsvCols, name })}
            />
          ) : null}
        </Dialog>
      ) : null}
      {csvDrop ? (
        <FeatureCsvAttachDialog
          file={csvDrop.file}
          masks={csvDrop.masks}
          onClose={() => setCsvDrop(null)}
          onAttached={() => setNotice("Attached feature table.")}
        />
      ) : null}
    </>
  );
};

export { Upload };
