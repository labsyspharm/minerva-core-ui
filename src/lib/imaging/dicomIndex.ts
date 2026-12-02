import type { LoaderEntry } from "@/lib/imaging/loaderEntries";
import type { Loader } from "./viv";

export type DicomLoader = Loader;

export type DicomLoaderEntry = LoaderEntry & {
  series: string;
  modality: string;
  loader: Loader;
};
