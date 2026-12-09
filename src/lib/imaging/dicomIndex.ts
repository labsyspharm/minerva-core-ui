import type { LoaderPlane } from "./loaderTypes";
import type { Loader } from "./viv";

export interface DicomLoader extends Loader {
  data: LoaderPlane[];
  metadata: Loader["metadata"];
}

export type DicomIndex = {
  series: string;
  modality: string;
  sourceImageId: string;
  loader: DicomLoader;
};
