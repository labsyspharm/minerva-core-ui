/**
 * Where a 3D volume's bytes come from: an http(s) URL, a path beside the
 * story's document.json, or (authoring only) a local `.ims` file the user
 * chose, kept as a file handle under `handleKey`.
 */
import {
  ensureFileHandlePermission,
  hasFileHandlePermission,
  isPersistableFileHandle,
} from "@/lib/imaging/filesystem";
import { isAbsoluteUrl, urlFileName } from "@/lib/imaging/sourceUrl";
import { getFileHandle, putFileHandle } from "@/lib/persistence/fileHandles";
import { imageHandleStorageKey } from "@/lib/persistence/imageHandles";
import type { ImageSourceVolume } from "@/lib/stores/documentSchema";
import { useDocumentStore } from "@/lib/stores/documentStore";

type VolumeLocation = Pick<ImageSourceVolume, "url" | "handleKey">;

/** What a volume import opens: a URL, or a local file. */
export type VolumeImportSource =
  | { kind: "url"; url: string }
  | { kind: "local"; handle: Handle.File };

/** `.ims` file name. */
export function looksLikeImsFileName(name: string): boolean {
  return /\.ims$/i.test(name.trim());
}

/**
 * Source `url` for a local file: its name as a path relative to document.json,
 * where story export copies it.
 */
export function localVolumeUrl(fileName: string): string {
  return encodeURIComponent(fileName);
}

/** File path in the story folder for a relative volume `url`. */
export function volumeFilePath(url: string): string {
  return url
    .trim()
    .split(/[?#]/)[0]
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join("/");
}

/** Name to show for a volume source. */
export function volumeSourceName(source: VolumeLocation): string {
  const leaf = urlFileName(source.url);
  return volumeFilePath(leaf) || "volume.ims";
}

export type VolumeOpening =
  | { kind: "ready"; input: string | File }
  /** The stored file needs read access again (a click; as after a reload). */
  | { kind: "needsPermission"; handle: Handle.File; name: string }
  /** No file to read: the handle is gone, or a relative URL has no story root. */
  | { kind: "missing"; name: string };

/**
 * What kiln-render should read for `source`. A local file wins over the URL.
 * A relative URL resolves against `documentUrl` (the player's document.json);
 * without one (authoring) it has nothing to resolve against.
 */
export async function openVolumeSource(
  source: VolumeLocation,
  documentUrl?: string,
): Promise<VolumeOpening> {
  const name = volumeSourceName(source);
  if (source.handleKey) {
    const stored = await getFileHandle(source.handleKey);
    if (stored?.kind !== "file") return { kind: "missing", name };
    const handle = stored as Handle.File;
    if (!(await hasFileHandlePermission(handle))) {
      return { kind: "needsPermission", handle, name };
    }
    try {
      return { kind: "ready", input: await handle.getFile() };
    } catch (e) {
      if (e instanceof DOMException && e.name === "NotFoundError") {
        return { kind: "missing", name };
      }
      throw e;
    }
  }
  if (isAbsoluteUrl(source.url)) return { kind: "ready", input: source.url };
  if (!documentUrl) return { kind: "missing", name };
  return { kind: "ready", input: new URL(source.url, documentUrl).href };
}

/** Read a volume image from a local file the user chose ("Locate file"). */
export async function locateVolumeFile(
  imageId: string,
  handle: Handle.File,
): Promise<void> {
  const handleKey = imageHandleStorageKey(
    useDocumentStore.getState().activeStoryId,
    imageId,
  );
  await putFileHandle(handleKey, handle);
  const doc = useDocumentStore.getState();
  doc.setImages(
    doc.images.map((im) =>
      im.id === imageId && im.source?.kind === "volume"
        ? {
            ...im,
            source: {
              ...im.source,
              url: localVolumeUrl(handle.name),
              handleKey,
            },
          }
        : im,
    ),
  );
}

/**
 * Story export: copy a local volume file into `directory` at its `url` path,
 * where the published story streams it from. Nothing to do for URL volumes,
 * or when that path already is the file (exporting into its own folder).
 */
export async function copyVolumeIntoFolder(
  source: VolumeLocation,
  directory: FileSystemDirectoryHandle,
  opts?: { signal?: AbortSignal; onProgress?: (fraction: number) => void },
): Promise<void> {
  if (!source.handleKey) return;
  const name = volumeSourceName(source);
  const stored = await getFileHandle(source.handleKey);
  if (stored?.kind !== "file") throw new Error(`Couldn't find ${name}.`);
  const handle = stored as Handle.File;
  if (!(await ensureFileHandlePermission(handle))) {
    throw new Error(`Allow file access to copy ${name}.`);
  }
  const parts = volumeFilePath(source.url)
    .split("/")
    .filter((part) => part && part !== ".");
  const fileName = parts.pop();
  if (!fileName || parts.includes("..")) {
    throw new Error(`Couldn't copy ${name}: invalid path.`);
  }
  let dir = directory;
  for (const part of parts) {
    dir = await dir.getDirectoryHandle(part, { create: true });
  }
  const existing = await dir.getFileHandle(fileName).catch(() => undefined);
  if (
    existing &&
    isPersistableFileHandle(handle) &&
    (await existing.isSameEntry(handle))
  ) {
    opts?.onProgress?.(1);
    return;
  }
  const file = await handle.getFile();
  const target = await dir.getFileHandle(fileName, { create: true });
  let copied = 0;
  const progress = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      copied += chunk.byteLength;
      opts?.onProgress?.(file.size > 0 ? copied / file.size : 1);
      controller.enqueue(chunk);
    },
  });
  // Streams: .ims files run to many GB.
  await file
    .stream()
    .pipeThrough(progress)
    .pipeTo(await target.createWritable(), { signal: opts?.signal });
}
