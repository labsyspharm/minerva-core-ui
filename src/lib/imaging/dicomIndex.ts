import type { Loader } from "./viv";

export type DicomIndex = {
  series: string;
  modality: string;
  sourceImageId: string;
  loader: Loader;
};
