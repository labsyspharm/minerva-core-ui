/**
 * Exhibit document state: pure schema-aligned data store.
 * Thin state container with slice-level setters; callers build new arrays
 * and pass them in; transformation logic lives in pure utilities (`storeUtils`).
 * No UI/ephemeral state -- selection and authoring bridges live in `appStore`.
 * While dragging contrast or color, live values use `appStore.channelRendering` and are
 * merged in `ImageViewer`; `channelGroups` here update only on commit.
 *
 * `activeStoryId` is the current story. Dexie stores a global “last active” id shared
 * across tabs.
 *
 * Undo/redo (zundo `temporal`) tracks document slices only; see `documentUndo.ts`.
 */

import hash from "stable-hash";
import { temporal } from "zundo";
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { deleteBlobsForStory } from "../persistence/db";
import {
  deleteFileHandlesForStory,
  getFileHandle as loadFileHandleFromDb,
  putFileHandle as persistFileHandleToDb,
} from "../persistence/fileHandles";
import {
  createStoryRecord,
  deleteStoryRecord,
  getStoryRecord,
  listStorySummaries,
  setActiveStoryId as persistActiveStoryId,
  saveStoryDocument,
  UNTITLED_STORY,
} from "../persistence/storyPersistence";
import type {
  Channel,
  ChannelGroup,
  DocumentData,
  DocumentMetadata,
  FeatureTable,
  Image,
  Shape,
  Waypoint,
} from "./documentSchema";
import { flattenImageChannelsInDocumentOrder } from "./storeUtils";
import { validateDocumentData } from "./validateDocument";

export type {
  Channel,
  ChannelGroup,
  ChannelGroupChannel,
  DocumentMetadata,
  Id,
  Image,
  ImageChannel,
  ImageOrientation,
  Waypoint,
} from "./documentSchema";
export {
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
} from "./storeUtils";

export type DocumentState = {
  /** Persisted story id (Dexie); not part of `DocumentData` export. */
  activeStoryId: string | null;
  waypoints: Waypoint[];
  shapes: Shape[];
  channelGroups: ChannelGroup[];
  images: Image[];
  featureTables: FeatureTable[];
  metadata: DocumentMetadata;
};

export type DocumentStore = DocumentState & {
  /**
   * Replace the full document from wire JSON (validates via `validateDocumentData`).
   * Does not change `activeStoryId` (use for import / merges).
   */
  loadDocument: (input: unknown) => void;
  /** Replace document slices and set the active persisted story id (bootstrap / hydration). */
  hydrateFromDocument: (input: unknown, activeStoryId: string) => void;
  toDocumentData: () => DocumentData;
  /** Clear document slices; keeps `activeStoryId`. */
  resetDocument: () => void;
  /** Clear all document slices and `activeStoryId` (Minerva Library landing). */
  clearForLibraryView: () => void;

  setActiveStoryId: (id: string | null) => void;

  /** Save current doc, load another story from Dexie, persist active id. */
  switchStory: (id: string) => Promise<void>;
  /** Save current doc, persist no active story, then {@link clearForLibraryView}. */
  closeStory: () => Promise<void>;
  /** Save current doc, create a new empty story, switch to it. Returns new story id. */
  createStory: (title?: string) => Promise<string>;
  /** Remove a story from Dexie; if it was active, load another or create one. */
  deleteStory: (id: string) => Promise<void>;

  setWaypoints: (waypoints: Waypoint[]) => void;
  setShapes: (shapes: Shape[]) => void;
  /** One undo step for edits that change both (e.g. deleting a waypoint and its shapes). */
  setWaypointsAndShapes: (waypoints: Waypoint[], shapes: Shape[]) => void;
  setChannelGroups: (channelGroups: ChannelGroup[]) => void;
  setImages: (images: Image[]) => void;
  setFeatureTables: (featureTables: FeatureTable[]) => void;
  /** Atomically update coupled channel source/group state as one undo step. */
  setImagesAndChannelGroups: (
    images: Image[],
    channelGroups: ChannelGroup[],
  ) => void;
  /** Merge into `metadata`; use when persisting exhibit title/version, etc. */
  setMetadata: (metadata: Partial<DocumentMetadata>) => void;

  /**
   * Store a {@link FileSystemFileHandle} in Dexie `handles` (same IDB as stories).
   * Document JSON only keeps `handleKey` on `Image.source`.
   */
  persistFileHandle: (key: string, handle: Handle.File) => Promise<void>;
  /** Load a handle by key (migrates legacy idb-keyval on first read if needed). */
  getFileHandle: (key: string) => Promise<Handle.File | undefined>;
};

function createEmptyDocumentSlices(): Omit<DocumentState, "activeStoryId"> {
  return {
    waypoints: [],
    shapes: [],
    channelGroups: [],
    images: [],
    featureTables: [],
    metadata: {},
  };
}

function createEmptyDocumentState(): DocumentState {
  return {
    ...createEmptyDocumentSlices(),
    activeStoryId: null,
  };
}

export function documentWaypoints(s: DocumentStore): Waypoint[] {
  return s.waypoints;
}

/** Flattened channel rows for Viv / UI (derived from `images`). */
export function documentSourceChannels(s: DocumentStore): Channel[] {
  return flattenImageChannelsInDocumentOrder(s.images);
}

export function documentShapes(s: DocumentStore): Shape[] {
  return s.shapes;
}

export type DocumentUndoState = Pick<
  DocumentState,
  | "waypoints"
  | "shapes"
  | "channelGroups"
  | "images"
  | "featureTables"
  | "metadata"
>;

function documentUndoEquality(
  past: DocumentUndoState,
  current: DocumentUndoState,
): boolean {
  if (past.featureTables !== current.featureTables) return false;
  const { featureTables: _p, ...p } = past;
  const { featureTables: _c, ...c } = current;
  return hash(p) === hash(c);
}

const documentTemporalOptions = {
  partialize: (state: DocumentStore): DocumentUndoState => ({
    waypoints: state.waypoints,
    shapes: state.shapes,
    channelGroups: state.channelGroups,
    images: state.images,
    featureTables: state.featureTables,
    metadata: state.metadata,
  }),
  limit: 100,
  equality: documentUndoEquality,
};

export const useDocumentStore = create<DocumentStore>()(
  devtools(
    temporal(
      (set, get) => ({
        ...createEmptyDocumentState(),

        setActiveStoryId: (id) => set({ activeStoryId: id }),

        hydrateFromDocument: (input, activeStoryId) => {
          const data = validateDocumentData(input);
          const m = data.metadata;
          set({
            activeStoryId,
            waypoints: [...data.waypoints],
            shapes: [...data.shapes],
            channelGroups: [...data.channelGroups],
            images: [...data.images],
            featureTables: [...data.featureTables],
            metadata: {
              ...m,
              id: m.id ?? activeStoryId,
            },
          });
          clearDocumentHistory();
        },

        loadDocument: (input) => {
          const data = validateDocumentData(input);
          set((state) => {
            const m = data.metadata;
            return {
              waypoints: [...data.waypoints],
              shapes: [...data.shapes],
              channelGroups: [...data.channelGroups],
              images: [...data.images],
              featureTables: [...data.featureTables],
              metadata: {
                ...m,
                id: m.id ?? state.activeStoryId ?? undefined,
              },
              activeStoryId: state.activeStoryId,
            };
          });
          clearDocumentHistory();
        },

        toDocumentData: () => {
          const s = get();
          return {
            metadata: { ...s.metadata },
            waypoints: [...s.waypoints],
            shapes: [...s.shapes],
            channelGroups: [...s.channelGroups],
            images: [...s.images],
            featureTables: [...s.featureTables],
          };
        },

        resetDocument: () => {
          set((state) => ({
            ...createEmptyDocumentSlices(),
            activeStoryId: state.activeStoryId,
          }));
          clearDocumentHistory();
        },

        clearForLibraryView: () => {
          set({
            ...createEmptyDocumentSlices(),
            activeStoryId: null,
          });
          clearDocumentHistory();
        },

        closeStory: async () => {
          const s = get();
          if (s.activeStoryId) {
            await saveStoryDocument(s.activeStoryId, s.toDocumentData());
          }
          await persistActiveStoryId(null);
          get().clearForLibraryView();
        },

        switchStory: async (id) => {
          const s = get();
          if (s.activeStoryId) {
            await saveStoryDocument(s.activeStoryId, s.toDocumentData());
          }
          const rec = await getStoryRecord(id);
          if (!rec) {
            throw new Error(`Story not found: ${id}`);
          }
          await persistActiveStoryId(rec.id);
          set({
            activeStoryId: rec.id,
            waypoints: [...rec.data.waypoints],
            shapes: [...rec.data.shapes],
            channelGroups: [...rec.data.channelGroups],
            images: [...rec.data.images],
            featureTables: [...(rec.data.featureTables ?? [])],
            metadata: { ...rec.data.metadata },
          });
          clearDocumentHistory();
        },

        createStory: async (title) => {
          const s = get();
          if (s.activeStoryId) {
            await saveStoryDocument(s.activeStoryId, s.toDocumentData());
          }
          const rec = await createStoryRecord(title);
          await persistActiveStoryId(rec.id);
          set({
            activeStoryId: rec.id,
            waypoints: [...rec.data.waypoints],
            shapes: [...rec.data.shapes],
            channelGroups: [...rec.data.channelGroups],
            images: [...rec.data.images],
            featureTables: [...(rec.data.featureTables ?? [])],
            metadata: { ...rec.data.metadata },
          });
          clearDocumentHistory();
          return rec.id;
        },

        deleteStory: async (id) => {
          await deleteStoryRecord(id);
          await deleteFileHandlesForStory(id);
          await deleteBlobsForStory(id);
          const current = get().activeStoryId;
          if (current !== id) return;

          const summaries = await listStorySummaries();
          if (summaries.length === 0) {
            const rec = await createStoryRecord(UNTITLED_STORY);
            await persistActiveStoryId(rec.id);
            set({
              activeStoryId: rec.id,
              waypoints: [...rec.data.waypoints],
              shapes: [...rec.data.shapes],
              channelGroups: [...rec.data.channelGroups],
              images: [...rec.data.images],
              featureTables: [...(rec.data.featureTables ?? [])],
              metadata: { ...rec.data.metadata },
            });
            clearDocumentHistory();
            return;
          }

          const next = summaries[0];
          if (!next) {
            throw new Error("deleteStory: expected a remaining story");
          }
          const rec = await getStoryRecord(next.id);
          if (!rec) {
            throw new Error(`Story record missing after delete: ${next.id}`);
          }
          await persistActiveStoryId(rec.id);
          set({
            activeStoryId: rec.id,
            waypoints: [...rec.data.waypoints],
            shapes: [...rec.data.shapes],
            channelGroups: [...rec.data.channelGroups],
            images: [...rec.data.images],
            featureTables: [...(rec.data.featureTables ?? [])],
            metadata: { ...rec.data.metadata },
          });
          clearDocumentHistory();
        },

        setWaypoints: (waypoints) => set(() => ({ waypoints: [...waypoints] })),

        setShapes: (shapes) => set(() => ({ shapes: [...shapes] })),

        setWaypointsAndShapes: (waypoints, shapes) =>
          set(() => ({ waypoints: [...waypoints], shapes: [...shapes] })),

        setChannelGroups: (channelGroups) =>
          set(() => ({ channelGroups: [...channelGroups] })),

        setImages: (images) => set(() => ({ images: [...images] })),

        setFeatureTables: (featureTables) =>
          set(() => ({ featureTables: [...featureTables] })),

        setImagesAndChannelGroups: (images, channelGroups) =>
          set(() => ({
            images: [...images],
            channelGroups: [...channelGroups],
          })),

        /** Prefer `get()` + object `set` (not `set(fn)`) so devtools middleware always merges metadata reliably. */
        setMetadata: (patch) => {
          const s = get();
          set({ metadata: { ...s.metadata, ...patch } });
        },

        persistFileHandle: (key, handle) => persistFileHandleToDb(key, handle),

        getFileHandle: (key) =>
          loadFileHandleFromDb(key) as Promise<Handle.File | undefined>,
      }),
      documentTemporalOptions,
    ),
    { name: "documentStore" },
  ),
);

/** Drop temporal past/future after hydrate, load, story switch, etc. */
export function clearDocumentHistory(): void {
  useDocumentStore.temporal.getState().clear();
}

/**
 * Run `write` untracked, so it joins the last undo step: for results that land
 * after the edit that asked for them (a palette picked for a channel just
 * added or switched to a stain). Undo then takes both back, redo restores both.
 */
export function joinLastUndoStep(write: () => void): void {
  const history = useDocumentStore.temporal.getState();
  history.pause();
  try {
    write();
  } finally {
    history.resume();
  }
}
