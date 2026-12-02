import * as React from "react";
import { type CSSProperties, useState } from "react";
import { Dialog } from "@/components/shared/Dialog";
import {
  imageSourceFromOmeTiffTransfer,
  type JpegExportTransfer,
} from "@/lib/imaging/cubeRootEncoding";
import type { DicomIndex } from "@/lib/imaging/dicomIndex";
import { exportJpegOmeTiffStory } from "@/lib/imaging/exportJpegOmeTiff";
import type { OmeLoaderEntry } from "@/lib/imaging/loaderEntries";
import { paintUngroupedExportColors } from "@/lib/imaging/psudoPalette";
import { deleteFileHandle } from "@/lib/persistence/fileHandles";
import { locatedFileStorageKey } from "@/lib/persistence/imageHandles";
import { useDocumentStore } from "@/lib/stores/documentStore";
import {
  type StoryExportMode,
  writeStoryBundleSidecars,
} from "@/lib/storyExport/storyBundle";
import styles from "./ImageExporter.module.css";

type Progress = {
  completed: number;
  total: number;
  done: boolean;
};

/** Progress re-renders at most this often; tiles finish far faster. */
const PROGRESS_INTERVAL_MS = 250;

const formatMinutesLeft = (ms: number): string => {
  const mins = Math.round(ms / 60000);
  if (mins < 1) return "<1m left";
  if (mins < 60) return `~${mins}m left`;
  const h = Math.floor(mins / 60);
  const rm = mins % 60;
  return rm > 0 ? `~${h}h ${rm}m left` : `~${h}h left`;
};

/** Recent completions only. Startup and the first tiles are slower than the run. */
const RATE_WINDOW_MS = 60_000;
/** No estimate until this share of the tiles is done. */
const MIN_ESTIMATE_SHARE = 0.01;

type RateSample = { at: number; completed: number };

/** Rate over the window up to `now`, so time since the last tile slows it. */
const estimateRemainingMs = (
  samples: readonly RateSample[],
  total: number,
  now: number,
): number | null => {
  if (samples.length < 2) return null;
  const base = samples[0];
  const tip = samples[samples.length - 1];
  const gained = tip.completed - base.completed;
  if (
    tip.at - base.at < RATE_WINDOW_MS ||
    tip.completed < total * MIN_ESTIMATE_SHARE ||
    gained <= 0 ||
    total <= tip.completed
  )
    return null;
  return ((total - tip.completed) * (now - base.at)) / gained;
};

/** Logs a failed export's `e`; its message (or `fallback`) is what to show. */
const failText = (e: unknown, fallback: string): string => {
  console.error("[minerva] export failed", e);
  return e instanceof Error ? e.message : fallback;
};

export type ImageExporterProps = {
  directory_handle: Handle.Dir;
  stopExport: () => void;
  dicomIndexList: DicomIndex[];
  omeLoaderEntries: OmeLoaderEntry[];
  /** Default: JPEG OME-TIFF. `remote-url` writes sidecars only. */
  exportMode?: StoryExportMode;
  /** Offer "Update story only": rewrite the story files, not the images. */
  canUpdateStoryOnly?: boolean;
};

export const ImageExporter = (props: ImageExporterProps) => {
  const { omeLoaderEntries, dicomIndexList } = props;
  const { directory_handle } = props;
  const [progress, setProgress] = useState<Progress>({
    completed: 0,
    total: 0,
    done: false,
  });
  const rateSamplesRef = React.useRef<RateSample[]>([]);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  /** Masks whose feature table was not loaded, so the export left it out. */
  const [skippedTables, setSkippedTables] = useState<string[]>([]);
  /** Fluorescence is cube-root. Brightfield is contrast, or a byte copy when the source TIFF is already JPEG. */
  const jpegTransfer: JpegExportTransfer = "cube-root";
  const mode: StoryExportMode = props.exportMode ?? "jpeg-ome-tiff";
  const [exportArmed, setExportArmed] = useState(false);
  /** "Update story only" was picked: write the sidecars, not the images. */
  const [storyOnly, setStoryOnly] = useState(false);
  const sidecarsOnly = mode === "remote-url" || storyOnly;
  /** Frozen at Start so post-export store updates cannot re-trigger the job. */
  const armedSnapshotRef = React.useRef<{
    omeLoaderEntries: OmeLoaderEntry[];
    dicomIndexList: DicomIndex[];
  } | null>(null);

  const armExport = () => {
    armedSnapshotRef.current = { omeLoaderEntries, dicomIndexList };
    setExportArmed(true);
  };

  // Sidecars only: linked remote images, or "Update story only".
  React.useEffect(() => {
    if (!sidecarsOnly || exportError) return;
    let cancelled = false;
    setProgress({ completed: 0, total: 1, done: false });
    void (async () => {
      try {
        const doc = useDocumentStore.getState().toDocumentData();
        const written = await writeStoryBundleSidecars(
          directory_handle,
          {
            ...doc,
            images: await paintUngroupedExportColors(
              doc.images,
              doc.channelGroups,
            ),
          },
          { mode },
        );
        if (cancelled) return;
        setSkippedTables(written.skippedFeatureTables);
        setProgress({
          completed: 1,
          total: 1,
          done: true,
        });
      } catch (e) {
        if (!cancelled) setExportError(failText(e, "Couldn't save story."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sidecarsOnly, mode, directory_handle, exportError]);

  React.useEffect(() => {
    if (mode !== "jpeg-ome-tiff" || !exportArmed || exportError) return;

    const snap = armedSnapshotRef.current;
    if (!snap) return;

    let cancelled = false;
    let finishedOk = false;
    const abort = new AbortController();
    const wallStart = performance.now();
    const loaderEntries: OmeLoaderEntry[] =
      snap.omeLoaderEntries.length > 0
        ? snap.omeLoaderEntries
        : snap.dicomIndexList
            .filter((d) => d.sourceImageId)
            .map((d) => ({
              loader: d.loader as OmeLoaderEntry["loader"],
              sourceImageId: d.sourceImageId as string,
            }));
    const docAtStart = useDocumentStore.getState();
    const channelGroupsSnapshot = docAtStart.channelGroups;
    const imagesAtStart = docAtStart.images;

    setProgress({ completed: 0, total: 1, done: false });

    let lastProgressAt = 0;
    void (async () => {
      try {
        const imagesSnapshot = await paintUngroupedExportColors(
          imagesAtStart,
          channelGroupsSnapshot,
        );
        const exported = await exportJpegOmeTiffStory({
          directory: directory_handle,
          omeLoaderEntries: loaderEntries,
          images: imagesSnapshot,
          channelGroups: channelGroupsSnapshot,
          transfer: jpegTransfer,
          signal: abort.signal,
          onProgress: (completed, total) => {
            const now = performance.now();
            if (cancelled || now - lastProgressAt < PROGRESS_INTERVAL_MS) {
              return;
            }
            lastProgressAt = now;
            setProgress({
              completed,
              total: Math.max(total, 1),
              done: false,
            });
          },
        });
        if (cancelled) return;
        finishedOk = true;
        const nextSource = imageSourceFromOmeTiffTransfer(jpegTransfer);
        const baseDoc = useDocumentStore.getState().toDocumentData();
        const doc = {
          ...baseDoc,
          images: exported.images,
          channelGroups: exported.channelGroups,
          metadata: {
            ...baseDoc.metadata,
            imageSource: nextSource,
          },
        };
        const written = await writeStoryBundleSidecars(directory_handle, doc, {
          mode: "jpeg-ome-tiff",
        });
        setSkippedTables(written.skippedFeatureTables);
        const store = useDocumentStore.getState();
        // The exported files now answer these paths, not a file located
        // for an earlier source at the same path.
        await Promise.all(
          exported.images.flatMap((im) =>
            im.source?.kind === "url"
              ? [
                  deleteFileHandle(
                    locatedFileStorageKey(
                      store.activeStoryId,
                      im.id,
                      im.source.url,
                    ),
                  ),
                ]
              : [],
          ),
        );
        store.setImagesAndChannelGroups(
          exported.images,
          exported.channelGroups,
        );
        store.setMetadata({
          imageSource: nextSource,
        });
        console.log(
          `[minerva] jpeg-ome-tiff export took ${((performance.now() - wallStart) / 1000).toFixed(1)}s (transfer=${jpegTransfer})`,
        );
        setProgress((p) => ({
          ...p,
          done: true,
          completed: p.total,
        }));
      } catch (e) {
        if (cancelled || abort.signal.aborted) return;
        setExportError(failText(e, "Couldn't export images."));
      }
    })();

    return () => {
      cancelled = true;
      if (!finishedOk) abort.abort();
    };
  }, [mode, exportArmed, exportError, directory_handle]);

  const { completed, total, done } = progress;
  React.useEffect(() => {
    const samples = rateSamplesRef.current;
    if (done || completed <= 0) {
      samples.length = 0;
      setRemainingMs(null);
      return;
    }
    const at = performance.now();
    if (samples[samples.length - 1]?.completed !== completed) {
      samples.push({ at, completed });
      while (samples.length > 2 && at - samples[1].at >= RATE_WINDOW_MS) {
        samples.shift();
      }
    }
    const update = () =>
      setRemainingMs(estimateRemainingMs(samples, total, performance.now()));
    update();
    // Re-estimate while waiting on the next tile, so a stall lengthens the ETA.
    const tick = window.setInterval(update, 1000);
    return () => window.clearInterval(tick);
  }, [completed, total, done]);
  const ratio = done ? 1 : total > 0 ? Math.min(1, completed / total) : 0;
  const percentLabel = `${Math.floor(ratio * 100)}%`;
  let etaLabel = "";
  if (done) {
    etaLabel = "Done";
  } else if (remainingMs !== null) {
    etaLabel = formatMinutesLeft(remainingMs);
  } else if (total > 0) {
    etaLabel = "Estimating…";
  }

  const updateStoryOnly = {
    label: "Update story only",
    onClick: () => setStoryOnly(true),
  };
  const working = !exportError && !done && (sidecarsOnly || exportArmed);
  // Before Start: Cancel. While it runs: nothing stops it. After: Dismiss.
  const confirming = !exportError && !sidecarsOnly && !exportArmed;
  const status = sidecarsOnly ? (
    done ? (
      "Story saved."
    ) : (
      "Saving story…"
    )
  ) : (
    <>
      <div
        className={styles.progressBar}
        style={{ "--progress-ratio": ratio } as CSSProperties}
      >
        <div>
          <div></div>
        </div>
        <div> {percentLabel} </div>
      </div>
      {etaLabel ? <div className={styles.etaLine}>{etaLabel}</div> : null}
    </>
  );

  return (
    <Dialog
      title="Export story"
      error={exportError ? `Couldn't export. ${exportError}` : null}
      busy={working}
      onCancel={working ? undefined : props.stopExport}
      cancelLabel={confirming ? "Cancel" : "Dismiss"}
      actions={
        confirming
          ? [
              ...(props.canUpdateStoryOnly ? [updateStoryOnly] : []),
              { label: "Start export", primary: true, onClick: armExport },
            ]
          : []
      }
    >
      {exportError || confirming ? null : (
        <>
          {status}
          {done && skippedTables.length > 0 ? (
            <div>
              Some feature tables weren't loaded and were left out:{" "}
              {skippedTables.join(", ")}.
            </div>
          ) : null}
        </>
      )}
    </Dialog>
  );
};
