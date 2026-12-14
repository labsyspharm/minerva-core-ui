import type { JpegExportTransfer } from "./cubeRootEncoding";
import type { Loader } from "./viv";

export type LoaderFeatures = {
  exportable: boolean;
};

export type LoaderEntry = {
  loader: Loader;
  sourceImageId: string;
  loaderFeatures?: LoaderFeatures;
};

/** One OME-TIFF pyramid + the document `Image.id` carried on flat source channels. */
export type OmeLoaderEntry = LoaderEntry & {
  /** Set when loader wraps a Minerva JPEG OME-TIFF export. */
  transfer?: JpegExportTransfer;
};

export type JpegLoaderEntry = LoaderEntry & {
  /** OME channel index → pyramid folder (map mutated in place; entry shell replaced to re-render). */
  channelFolders?: Record<number, string>;
  imagePath?: string;
  transfer?: JpegExportTransfer;
  /**
   * Pyramid folders treated as loadable (disk listing ∪ hydrate-time group
   * hashes), normalized to lowercase. Sync only switches onto maps in this set.
   */
  availablePyramidFolders?: ReadonlySet<string>;
  /** Contrast-hash folder maps captured for each persisted channel group. */
  groupChannelFolders?: Readonly<
    Record<string, Readonly<Record<number, string>>>
  >;
  /**
   * A second loader for the same pyramid reading other folders. The waypoint
   * lens draws another group, whose baked contrast lives in other folders.
   */
  loaderForFolders: (channelFolders: Record<number, string>) => Loader;
};

export type LoaderListItem = {
  loader: Loader;
  modality: string;
  sourceImageId?: string;
};
export type LoaderList = LoaderListItem[];

export type MainSettings = {
  selections: readonly { c: number }[];
  contrastLimits: readonly [number, number][];
  colors: readonly [number, number, number][];
  channelsVisible?: readonly boolean[];
  sourceChannelIds?: readonly string[];
};
