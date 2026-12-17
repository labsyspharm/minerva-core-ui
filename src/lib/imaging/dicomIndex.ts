import { useEffect, useRef } from "react";
import type { Loader } from "./viv";

export type DicomIndex = {
  series: string;
  modality: string;
  sourceImageId: string;
  loader: Loader;
};

/** Destroys each DICOM reader once it leaves `list`, and all on unmount. */
export function useDestroyDroppedLoaders(list: DicomIndex[]) {
  const live = useRef(new Set<Loader>());
  useEffect(() => {
    const next = new Set(list.map((d) => d.loader));
    for (const loader of live.current) {
      if (!next.has(loader)) loader.destroy?.();
    }
    live.current = next;
  }, [list]);
  useEffect(
    () => () => {
      for (const loader of live.current) loader.destroy?.();
    },
    [],
  );
}
