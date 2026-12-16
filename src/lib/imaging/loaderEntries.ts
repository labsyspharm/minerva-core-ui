import type { JpegExportTransfer } from "./cubeRootEncoding";
import type { Loader } from "./viv";

export type LoaderEntry = {
  loader: Loader;
  imageId: string;
  remote: boolean;
  metadata: {
    version: number;
    lossy: boolean;
    sizeX: number;
    sizeY: number;
    sizeC: number;
    sizeZ: number;
    sizeT: number;
    pixelDataType: string;
    umPerPixel: number;
    channelNames: string[];
  };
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
};

export type LoaderListItem = {
  loader: Loader;
  modality: string;
  imageId?: string;
};
export type LoaderList = LoaderListItem[];

export type DicomLoaderEntry = LoaderEntry & {
  series: string;
  modality: string;
};

export type MainSettings = {
  selections: readonly { c: number }[];
  contrastLimits: readonly [number, number][];
  colors: readonly [number, number, number][];
  channelsVisible?: readonly boolean[];
  sourceChannelIds?: readonly string[];
};
