import { useCallback, useEffect, useRef } from "react";
import {
  ensureFileHandlePermission,
  findFile,
  isPersistableFileHandle,
  toFile,
} from "@/lib/imaging/filesystem";
import {
  type ImportFileKind,
  importFileKind,
} from "@/lib/imaging/importFileKind";
import {
  getPersistedFileHandle,
  putFileHandle,
} from "@/lib/persistence/fileHandles";

/**
 * The image file saved under `storageKey`. On mount, when its permission still
 * holds and the file exists, it goes to `onRestored` to reopen the image
 * pipeline (loaders, channels). `onRestored` must not clear the document: the
 * story has loaded, and wiping it would autosave empty data.
 *
 * Returns the file picker; a picked TIFF is saved under `storageKey`.
 */
export function useImageFileHandle(
  storageKey: string | undefined,
  onRestored: (handle: Handle.File) => void | Promise<void>,
): (kinds: readonly ImportFileKind[]) => Promise<Handle.File[]> {
  const onRestoredRef = useRef(onRestored);
  onRestoredRef.current = onRestored;

  useEffect(() => {
    if (!storageKey) return;
    const ac = new AbortController();
    void (async () => {
      const handle = await getPersistedFileHandle(storageKey);
      if (!handle || ac.signal.aborted) return;
      if (!(await ensureFileHandlePermission(handle))) return;
      if (ac.signal.aborted || !(await findFile({ handle }))) return;
      if (ac.signal.aborted) return;
      await onRestoredRef.current(handle);
    })().catch(() => {
      /* stale handle or permission denied */
    });
    return () => ac.abort();
  }, [storageKey]);

  return useCallback(
    async (kinds) => {
      const handles = await toFile(kinds);
      // Annotation, CSV and story picks don't replace the saved image. Unknown
      // extensions aren't saved before an open shows they are OME-TIFF.
      const first = handles[0];
      if (
        storageKey &&
        first &&
        importFileKind(first.name) === "image" &&
        isPersistableFileHandle(first) &&
        /\.tiff?$/i.test(first.name)
      ) {
        await putFileHandle(storageKey, first);
      }
      return handles;
    },
    [storageKey],
  );
}
