import { useLocation } from "@tanstack/react-router";
import * as React from "react";
import { cx } from "@/components/shared/cx";
import InfoIcon from "@/components/shared/icons/info.svg?react";
import PlusIcon from "@/components/shared/icons/plus.svg?react";
import TrashIcon from "@/components/shared/icons/trash.svg?react";
import { MoreMenu } from "@/components/shared/MoreMenu";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import type {
  OmeImportRequest,
  OmeImportResult,
} from "@/components/shared/Upload";
import { Upload } from "@/components/shared/Upload";
import { useClickOutside } from "@/components/shared/useClickOutside";
import { hasDirectoryPickerAccess, toFile } from "@/lib/imaging/filesystem";
import { listStorySummaries } from "@/lib/persistence/storyPersistence";
import type { StorySummary } from "@/lib/persistence/types";
import { useAppStore } from "@/lib/stores/appStore";
import { useDocumentStore } from "@/lib/stores/documentStore";
import {
  importStoryFolderFromPicker,
  importStoryFromUrl,
  importStoryJsonFile,
  importStoryJsonFromPicker,
} from "@/lib/storyExport/importStoryFolder";
import { buildStamp } from "@/lib/version/buildStamp";
import { classifyViewerLaunchUrl } from "@/lib/viewer/launchUrl";
import type { VolumeImportSource } from "@/lib/volume/volumeSource";
import { rootRouteApi, useUrlSrc } from "@/router/appRouter";
import styles from "./MinervaLibraryPage.module.css";

const APP_TAB_TITLE_PREFIX = "Minerva";
const BUILD_STAMP = buildStamp();
const REPO_URL = "https://github.com/labsyspharm/minerva";

/**
 * s3://lsp-private-data/Minerva/CRC01/document.json
 * HTTPS so `?src=` fetches it like any other story config.
 */
const DEMO_STORY_URL =
  "https://lsp-private-data.s3.amazonaws.com/Minerva/CRC01/document.json";

/** One-shot handoff: library stash → story page consumes after navigate. */
type PendingLibraryImport =
  | ({ kind: "ome" } & Omit<OmeImportRequest, "append">)
  | { kind: "dicomWeb"; url: string }
  | { kind: "volume"; source: VolumeImportSource };

let pendingLibraryImport: PendingLibraryImport | null = null;
/**
 * One open per `?src=` value. Cleared when that param leaves, so View example
 * can be opened again. React Strict Mode remounts the library effect.
 */
let claimedLaunchUrl: string | null = null;

export function hasPendingLibraryImport(): boolean {
  return pendingLibraryImport != null;
}

/** Full-screen, like the startup splash in index.html. */
function OpeningScreen({ label }: { label: string }) {
  return (
    <output className={styles.opening} aria-busy="true">
      {label}
      <span className={styles.dots} aria-hidden>
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </span>
    </output>
  );
}

/**
 * Runs once on story mount when the library stashed an image import, covering
 * the page until it settles.
 */
export function ConsumePendingLibraryImport({
  importOme,
  importDicomWeb,
  importVolume,
  onSettled,
}: {
  importOme: (req: OmeImportRequest) => Promise<OmeImportResult>;
  importDicomWeb: (req: { url: string }) => Promise<OmeImportResult>;
  importVolume: (req: {
    source: VolumeImportSource;
  }) => Promise<OmeImportResult>;
  onSettled: () => void;
}) {
  const importOmeRef = React.useRef(importOme);
  importOmeRef.current = importOme;
  const importDicomWebRef = React.useRef(importDicomWeb);
  importDicomWebRef.current = importDicomWeb;
  const importVolumeRef = React.useRef(importVolume);
  importVolumeRef.current = importVolume;
  const navigate = rootRouteApi.useNavigate();
  const [opening, setOpening] = React.useState(hasPendingLibraryImport);

  React.useEffect(() => {
    const pending = pendingLibraryImport;
    pendingLibraryImport = null;
    // Empty take must not call onSettled (clearImageLoading) — that would
    // invalidate hydrate / eager-GMM epochs on every story open.
    if (!pending) return;

    const imported =
      pending.kind === "dicomWeb"
        ? importDicomWebRef.current({ url: pending.url })
        : pending.kind === "volume"
          ? importVolumeRef.current({ source: pending.source })
          : importOmeRef.current({
              role: pending.role,
              append: false,
              rgbDisplay: pending.rgbDisplay,
              channelNames: pending.channelNames,
              source: pending.source,
            });
    // Always settle — Strict Mode remounts this effect after pending is already
    // taken; skipping onSettled leaves the story "Loading…" overlay stuck.
    void imported
      .then(async (result) => {
        if (result.ok !== false) return;
        // The story was made for this import: delete it and say why in the library.
        const doc = useDocumentStore.getState();
        const id = doc.activeStoryId;
        await doc.closeStory();
        if (id) await doc.deleteStory(id);
        navigate({
          search: {},
          state: { importError: `Couldn't open this image. ${result.error}` },
          replace: true,
        } as never);
      })
      .finally(() => {
        setOpening(false);
        onSettled();
      });
  }, [onSettled, navigate]);

  return opening ? <OpeningScreen label="Opening image" /> : null;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

function ShelfBoard() {
  return <div className={styles.shelfBoard} aria-hidden />;
}

function seededRand(seed: number): () => number {
  // Mix small integer seeds so adjacent bays don't all start near 0.
  let s = Math.imul(seed, 2654435761) >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const GHOST_GAP_PX = 2;
const GHOST_MIN_W = 7;
const GHOST_MAX_W = 14;

function readInnerWidthPx(el: HTMLElement): number {
  const cs = getComputedStyle(el);
  const pl = Number.parseFloat(cs.paddingLeft) || 0;
  const pr = Number.parseFloat(cs.paddingRight) || 0;
  return el.clientWidth - pl - pr;
}

/** Empty-shelf decoration only — never rendered on story / prompt rows. */
function GhostBooks({ bayIndex }: { bayIndex: number }) {
  const shelfRef = React.useRef<HTMLDivElement>(null);
  const [innerW, setInnerW] = React.useState(0);

  React.useLayoutEffect(() => {
    const el = shelfRef.current;
    if (!el) return;

    const measure = () => {
      setInnerW(readInnerWidthPx(el));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const books = React.useMemo(() => {
    if (innerW <= 0) return [];
    const rand = seededRand(bayIndex * 997 + 42);
    // Pack to a share of the measured bay. Mild bias toward full, wide leftover.
    const fill = 0.38 + 0.62 * rand() ** 0.7;
    const target = innerW * fill;

    const out: {
      key: number;
      width: number;
      height: number;
      color: string;
    }[] = [];
    let used = 0;
    let i = 0;
    while (used < target) {
      const spaceLeft = innerW - used - (out.length > 0 ? GHOST_GAP_PX : 0);
      if (spaceLeft < GHOST_MIN_W) break;
      const maxForThis = Math.min(GHOST_MAX_W, spaceLeft);
      const width =
        GHOST_MIN_W + Math.floor(rand() * (maxForThis - GHOST_MIN_W + 1));
      used += (out.length > 0 ? GHOST_GAP_PX : 0) + width;
      out.push({
        key: i,
        width,
        height: 22 + Math.floor(rand() * 16),
        color: `var(--minerva-cloth-${1 + Math.floor(rand() * 6)})`,
      });
      i += 1;
      if (i > 400) break;
    }
    return out;
  }, [bayIndex, innerW]);

  return (
    <div ref={shelfRef} className={styles.ghostShelf} aria-hidden>
      {books.map((b) => (
        <div
          key={b.key}
          className={styles.ghostBook}
          style={{
            width: b.width,
            height: b.height,
            background: b.color,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Intake row is its own shelf above. Pad story bays to this many so the
 * bookcase still reads as a full stack when few stories exist (7 + intake = 8).
 */
const STORY_BAYS = 7;

type BaySlot =
  | { kind: "story"; story: StorySummary }
  | { kind: "empty" }
  | { kind: "loading" };

function buildBays(summaries: StorySummary[] | null): BaySlot[] {
  if (summaries === null) {
    return [
      { kind: "loading" },
      ...Array.from({ length: STORY_BAYS - 1 }, () => ({
        kind: "empty" as const,
      })),
    ];
  }
  const count = Math.max(STORY_BAYS, summaries.length);
  const out: BaySlot[] = [];
  for (let i = 0; i < count; i++) {
    const story = summaries[i];
    if (story !== undefined) {
      out.push({ kind: "story", story });
    } else {
      out.push({ kind: "empty" });
    }
  }
  return out;
}

function LibraryBuildInfo() {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  useClickOutside(open, () => setOpen(false), [ref]);
  if (!BUILD_STAMP) return null;
  return (
    <div className={cx(styles.buildInfo, minervaTheme.quietRow)} ref={ref}>
      {open ? (
        <div className={styles.buildInfoStamp} title={BUILD_STAMP.title}>
          {BUILD_STAMP.updated}
          {BUILD_STAMP.updated && BUILD_STAMP.sha ? " · " : null}
          {BUILD_STAMP.sha ? (
            <a
              className={minervaTheme.focusRing}
              href={`${REPO_URL}/commit/${BUILD_STAMP.sha}`}
              target="_blank"
              rel="noreferrer"
            >
              {BUILD_STAMP.sha.slice(0, 7)}
            </a>
          ) : null}
        </div>
      ) : null}
      <PanelIconButton
        variant="row"
        aria-label="Build information"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <InfoIcon aria-hidden />
      </PanelIconButton>
    </div>
  );
}

export function MinervaLibraryPage() {
  const navigate = rootRouteApi.useNavigate();
  const launchUrl = useUrlSrc();
  const switchStory = useDocumentStore((s) => s.switchStory);
  const createStory = useDocumentStore((s) => s.createStory);
  const deleteStory = useDocumentStore((s) => s.deleteStory);

  const importError = useLocation({
    select: (l) => (l.state as { importError?: string } | null)?.importError,
  });

  const [summaries, setSummaries] = React.useState<StorySummary[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [shelfBusy, setShelfBusy] = React.useState(false);

  const refresh = React.useCallback(() => {
    setError(null);
    void listStorySummaries()
      .then(setSummaries)
      .catch((e: unknown) => {
        setSummaries([]);
        setError(e instanceof Error ? e.message : "Couldn't load stories.");
      });
  }, []);

  // Leaving a story lands here before it is saved and closed; list once it
  // is, so its title and thumbnail are current.
  const storyOpen = useDocumentStore((s) => s.activeStoryId !== null);
  React.useEffect(() => {
    if (!storyOpen) refresh();
  }, [storyOpen, refresh]);

  React.useEffect(() => {
    document.title = `${APP_TAB_TITLE_PREFIX} | Library`;
  }, []);

  /**
   * Show the story `id` (already the active story). From the shelf: a new
   * entry, so Back returns here. From `?src=`: the same entry and address,
   * with the story it opened as in history state (a reload reopens it).
   * That open replaces the query so a leftover `storyid` cannot override
   * `src`. `mode` may stay; it does not name a story.
   */
  const goToStory = React.useCallback(
    (id: string, src?: string) => {
      navigate(
        (src
          ? {
              search: (prev: { mode?: "present" }) => ({
                mode: prev.mode,
                src,
              }),
              state: { srcStoryId: id },
              replace: true,
            }
          : { search: { storyid: id } }) as never,
      );
    },
    [navigate],
  );

  const openStory = React.useCallback(
    async (id: string) => {
      setBusyId(id);
      setError(null);
      try {
        useAppStore.getState().resetStoryViewerSession();
        await switchStory(id);
        goToStory(id);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Couldn't open story.");
      } finally {
        setBusyId(null);
      }
    },
    [goToStory, switchStory],
  );

  const openNewStory = React.useCallback(async () => {
    useAppStore.getState().resetStoryViewerSession();
    return createStory();
  }, [createStory]);

  const handleNew = React.useCallback(async () => {
    setShelfBusy(true);
    setError(null);
    try {
      goToStory(await openNewStory());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Couldn't create story.");
    } finally {
      setShelfBusy(false);
    }
  }, [goToStory, openNewStory]);

  const startStoryWithPendingImport = React.useCallback(
    async (
      pending: PendingLibraryImport,
      src?: string,
    ): Promise<OmeImportResult> => {
      setError(null);
      try {
        const id = await openNewStory();
        pendingLibraryImport = pending;
        goToStory(id, src);
        return { ok: true };
      } catch (e: unknown) {
        const error = e instanceof Error ? e.message : "Couldn't create story.";
        setError(error);
        return { ok: false, error };
      }
    },
    [goToStory, openNewStory],
  );

  const handleImport = React.useCallback(
    async (importStory: () => Promise<string>) => {
      setShelfBusy(true);
      setError(null);
      try {
        useAppStore.getState().resetStoryViewerSession();
        goToStory(await importStory());
      } catch (e: unknown) {
        // AbortError = user cancelled the picker; finally still clears busy.
        if (!(e instanceof DOMException && e.name === "AbortError")) {
          setError(e instanceof Error ? e.message : "Couldn't import story.");
        }
      } finally {
        setShelfBusy(false);
      }
    },
    [goToStory],
  );

  React.useEffect(() => {
    if (!launchUrl) {
      claimedLaunchUrl = null;
      return;
    }
    if (claimedLaunchUrl === launchUrl) return;
    claimedLaunchUrl = launchUrl;
    const launch = classifyViewerLaunchUrl(launchUrl);
    if (!launch) return;
    if (launch.kind === "story") {
      void (async () => {
        try {
          useAppStore.getState().resetStoryViewerSession();
          goToStory(await importStoryFromUrl(launch.url), launchUrl);
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Couldn't open story.");
        }
      })();
      return;
    }
    void startStoryWithPendingImport(
      launch.kind === "dicomWeb"
        ? { kind: "dicomWeb", url: launch.url }
        : launch.kind === "volume"
          ? { kind: "volume", source: { kind: "url", url: launch.url } }
          : {
              kind: "ome",
              role: "intensity",
              source: { kind: "url", url: launch.url },
            },
      launchUrl,
    );
  }, [launchUrl, goToStory, startStoryWithPendingImport]);

  const handleDelete = React.useCallback(
    (id: string, title: string) => {
      if (!window.confirm(`Delete “${title}”?`)) return;
      setBusyId(id);
      setError(null);
      void (async () => {
        try {
          await deleteStory(id);
          refresh();
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Couldn't delete story.");
        } finally {
          setBusyId(null);
        }
      })();
    },
    [deleteStory, refresh],
  );

  const bays = React.useMemo(() => buildBays(summaries), [summaries]);
  const shownError = error ?? importError;
  const openingLaunch = Boolean(launchUrl) && error === null;
  const openingStory =
    openingLaunch && classifyViewerLaunchUrl(launchUrl)?.kind === "story";

  return (
    <div className={styles.root}>
      {shownError ? <p className={styles.error}>{shownError}</p> : null}
      {openingLaunch ? (
        <OpeningScreen
          label={openingStory ? "Opening story" : "Opening image"}
        />
      ) : null}

      {openingLaunch ? null : (
        <header className={styles.masthead}>
          <h1
            className={cx(minervaTheme.wordmark, minervaTheme.wordmarkDisplay)}
          >
            Minerva
          </h1>
          <p className={styles.tagline}>a microscopy viewer for non-experts</p>
          <a
            className={cx(minervaTheme.focusRing, styles.exampleLink)}
            href={`?src=${DEMO_STORY_URL}`}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              ) {
                return;
              }
              event.preventDefault();
              navigate({
                search: () => ({ src: DEMO_STORY_URL }),
              } as never);
            }}
          >
            View example
          </a>
        </header>
      )}
      <section
        className={styles.bookcase}
        aria-label="Library"
        hidden={openingLaunch}
      >
        <div className={styles.shelfBay}>
          <div className={styles.bayContent}>
            <div className={styles.intakeRow}>
              <div className={cx(styles.add, minervaTheme.quietRow)}>
                <MoreMenu
                  name="Library"
                  title="New story"
                  icon={<PlusIcon aria-hidden />}
                  align="start"
                  items={[
                    {
                      label: "New story",
                      disabled: shelfBusy,
                      onSelect: () => void handleNew(),
                    },
                    {
                      label: "Import story",
                      disabled: shelfBusy,
                      onSelect: () =>
                        void handleImport(importStoryJsonFromPicker),
                    },
                    ...(hasDirectoryPickerAccess()
                      ? [
                          {
                            label: "Import folder",
                            disabled: shelfBusy,
                            onSelect: () =>
                              void handleImport(importStoryFolderFromPicker),
                          },
                        ]
                      : []),
                  ]}
                />
              </div>
              <Upload
                row
                onAllow={toFile}
                disabled={shelfBusy}
                onImportStory={(file) =>
                  handleImport(() => importStoryJsonFile(file))
                }
                onImportOme={(req) =>
                  startStoryWithPendingImport({ ...req, kind: "ome" })
                }
                onImportDicomWeb={(req) =>
                  startStoryWithPendingImport({
                    kind: "dicomWeb",
                    url: req.url,
                  })
                }
                onImportVolume={(req) =>
                  startStoryWithPendingImport({
                    kind: "volume",
                    source: req.source,
                  })
                }
              />
            </div>
          </div>
          <ShelfBoard />
        </div>
        {bays.map((bay, index) => {
          const key = bay.kind === "story" ? bay.story.id : `bay-${index}`;
          return (
            <div key={key} className={styles.shelfBay}>
              <div
                className={cx(
                  styles.bayContent,
                  bay.kind === "empty" && styles.bayContentEmpty,
                )}
                aria-hidden={bay.kind === "empty" ? true : undefined}
              >
                {bay.kind === "empty" ? <GhostBooks bayIndex={index} /> : null}
                {bay.kind === "loading" ? (
                  <p className={styles.whisper}>Loading stories…</p>
                ) : null}
                {bay.kind === "story" ? (
                  <div className={cx(styles.storyRow, minervaTheme.quietRow)}>
                    <button
                      type="button"
                      className={cx(minervaTheme.focusRing, styles.rowOpen)}
                      disabled={busyId === bay.story.id}
                      onClick={() => void openStory(bay.story.id)}
                    >
                      <span className={styles.rowThumb} aria-hidden>
                        {bay.story.thumbnail ? (
                          <img
                            src={bay.story.thumbnail}
                            alt=""
                            className={styles.rowThumbImg}
                          />
                        ) : (
                          <span className={styles.rowThumbBlank} />
                        )}
                      </span>
                      <span className={styles.rowText}>
                        <span
                          className={styles.rowTitle}
                          title={bay.story.title}
                        >
                          {bay.story.title}
                        </span>
                        <span className={styles.rowDate}>
                          {formatShortDate(bay.story.modifiedAt)}
                        </span>
                      </span>
                    </button>
                    <PanelIconButton
                      variant="row"
                      disabled={busyId === bay.story.id}
                      aria-label={`Delete ${bay.story.title}`}
                      title="Delete story"
                      onClick={() =>
                        handleDelete(bay.story.id, bay.story.title)
                      }
                    >
                      <TrashIcon aria-hidden />
                    </PanelIconButton>
                  </div>
                ) : null}
              </div>
              <ShelfBoard />
            </div>
          );
        })}
      </section>
      <LibraryBuildInfo />
    </div>
  );
}
