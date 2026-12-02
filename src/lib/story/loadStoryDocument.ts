import { hydrateFeatureTables } from "@/lib/featureTable";
import type { DicomIndex } from "@/lib/imaging/dicomIndex";
import { hydrateDocumentLoaders } from "@/lib/imaging/hydrateDocumentLoaders";
import type {
  JpegLoaderEntry,
  OmeLoaderEntry,
} from "@/lib/imaging/loaderEntries";
import { sharedOmeDecodePool } from "@/lib/imaging/omeDecodePool";
import { worldFrameFromPixelCounts } from "@/lib/imaging/worldFrame";
import { useAppStore } from "@/lib/stores/appStore";
import type { DocumentData } from "@/lib/stores/documentSchema";
import { useDocumentStore } from "@/lib/stores/documentStore";
import { validateDocumentData } from "@/lib/stores/validateDocument";

export type LoadStoryDocumentResult = {
  jpegLoaderEntries: JpegLoaderEntry[];
  omeLoaderEntries: OmeLoaderEntry[];
  dicomIndexList: DicomIndex[];
};

/**
 * A published story: a `document.json` URL, or its contents plus the URL that
 * relative image / tile / sidecar paths resolve against (defaults to the page URL).
 */
export type StoryDocumentInput =
  | string
  | { document: unknown; baseUrl?: string };

function seedPlaybackSession(data: DocumentData) {
  const app = useAppStore.getState();
  // Drop the previous story's waypoint / selection state when reloading.
  app.resetStoryViewerSession();
  const firstGroup = data.channelGroups[0];
  if (firstGroup) app.setActiveChannelGroup(firstGroup.id);
  if (data.waypoints.length > 0) app.setActiveStory(0);
  app.setViewerWorldFrame(
    worldFrameFromPixelCounts(
      data.images[0]?.sizeX ?? 0,
      data.images[0]?.sizeY ?? 0,
    ),
  );
}

/** Fetch and validate a story's `document.json`. */
export async function fetchStoryDocument(
  documentUrl: string,
  signal?: AbortSignal,
): Promise<DocumentData> {
  const res = await fetch(documentUrl, { signal });
  if (!res.ok) {
    throw new Error(`Couldn't load ${documentUrl} (${res.status}).`);
  }
  return validateDocumentData(await res.json());
}

/**
 * Fetch (or accept), hydrate stores, and build CDN-safe loaders for a published story.
 * After `signal` aborts the stores are left alone and the promise rejects with
 * its reason, so a newer story (or an unmount) cannot be overwritten by this one.
 */
export async function loadStoryDocument(
  input: StoryDocumentInput,
  opts?: {
    onDocument?: () => void;
    /** Images ready so far, while the rest are still opening. */
    onImages?: (ready: LoadStoryDocumentResult) => void;
    signal?: AbortSignal;
  },
): Promise<LoadStoryDocumentResult> {
  const signal = opts?.signal;
  const { data, documentUrl } = await readStoryDocument(input, signal);
  signal?.throwIfAborted();
  useDocumentStore
    .getState()
    .hydrateFromDocument(data, data.metadata.id ?? crypto.randomUUID());
  seedPlaybackSession(data);
  // Groups and waypoints are ready. The caller can draw them while image
  // metadata is still opening.
  opts?.onDocument?.();
  // Not awaited: masks with a table join once their Parquet sidecar is ingested.
  void hydrateFeatureTables(data.featureTables, true, { documentUrl }).catch(
    (e) => console.error("[featureTable] player hydrate failed", e),
  );

  // The CDN bundle inlines decoder workers as blob URLs (vite.bundle.config).
  const omePool = data.images.some((im) => im.source?.kind === "url")
    ? sharedOmeDecodePool()
    : null;
  const { jpegLoaderEntries, omeLoaderEntries, dicomIndexList } =
    await hydrateDocumentLoaders(data.images, {
      channelGroups: data.channelGroups,
      documentUrl,
      pool: omePool,
      includeLocal: false,
      imageSource: data.metadata.imageSource,
      ...(opts?.onImages ? { onLoaders: opts.onImages } : {}),
    });

  signal?.throwIfAborted();
  return { jpegLoaderEntries, omeLoaderEntries, dicomIndexList };
}

async function readStoryDocument(
  input: StoryDocumentInput,
  signal?: AbortSignal,
): Promise<{ data: DocumentData; documentUrl: string }> {
  if (typeof input !== "string") {
    signal?.throwIfAborted();
    return {
      data: validateDocumentData(input.document),
      documentUrl: new URL(input.baseUrl ?? "", window.location.href).href,
    };
  }
  return {
    data: await fetchStoryDocument(input, signal),
    documentUrl: input,
  };
}
