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
