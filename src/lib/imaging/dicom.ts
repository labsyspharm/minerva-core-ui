import { MultiscaleImageLayer } from "@hms-dbmi/viv";
import * as dcmjs from "dcmjs";
import * as DICOMMicroscopyViewer from "dicom-microscopy-viewer";
import * as DICOMwebClient from "dicomweb-client";
import { plausibleUmPerPixel } from "./dicomWebMetadata";
import { imageFadeParameters } from "./imageOpacity";
import type { LoaderPlane } from "./loaderTypes";
import { TILE_CACHE_PROPS } from "./viv";

const { naturalizeDataset } = dcmjs.data.DicomMetaDictionary;

const readInstances = async (series) => {
  const response = await fetch(`${series}`);
  if (!response.ok) {
    throw new Error(
      `DICOMweb instances request failed (${response.status}) for ${series}`,
    );
  }
  // QIDO answers 204 No Content when the series has no instances.
  if (response.status === 204) return [];
  const result = await response.json();
  const naturalized = result.map((json) => ({
    ...naturalizeDataset(json),
    json,
  }));
  return naturalized;
};

/** Accept series roots or deeper WADO paths (`…/instances`, `…/instances/{sop}/frames/{n}`). */
const normalizeDicomWebSeriesUrl = (url) => {
  return String(url)
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/instances(?:\/.*)?$/i, "");
};

/** True when URL is (or normalizes to) a DICOMweb series root. */
const isDicomWebSeriesUrl = (url) => {
  const root = normalizeDicomWebSeriesUrl(String(url).trim());
  return /^https?:\/\/.+\/studies\/[^/]+\/series\/[^/]+$/i.test(root);
};

/**
 * Confirm a URL is a reachable DICOMweb series via QIDO `instances?limit=1`.
 * Does not fetch full series `/metadata`.
 */
const isDicomWeb = async (url, signal) => {
  if (!isDicomWebSeriesUrl(url)) return false;
  const root = normalizeDicomWebSeriesUrl(url);
  try {
    const response = await fetch(`${root}/instances/?limit=1`, { signal });
    if (!response.ok) return false;
    const result = await response.json();
    if (!Array.isArray(result) || result.length === 0) return false;
    const first = naturalizeDataset(result[0]);
    return Boolean(first?.SOPInstanceUID);
  } catch {
    return false;
  }
};

const readMetadata = async (series) => {
  const response = await fetch(`${series}/metadata`);
  if (!response.ok) {
    throw new Error(
      `DICOMweb metadata request failed (${response.status}) for ${series}`,
    );
  }
  const result = await response.json();
  if (!Array.isArray(result)) {
    throw new Error("DICOMweb metadata response must be a JSON array.");
  }
  const naturalized = result.map((json) => ({
    ...naturalizeDataset(json),
    json,
  }));
  return naturalized;
};

/** Trim a naturalized DICOM string / multi-value string tag. */
function dicomStringTag(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0].trim();
  }
  return "";
}

/**
 * Human label for a DICOMweb series from instance metadata.
 * Prefer original filename (PixelMed private) → container/specimen →
 * series description → series UID tail.
 */
const dicomSeriesDisplayName = (instance, seriesUrl = "") => {
  // dcmjs keeps this PixelMed private tag as the hex key.
  const originalFile = dicomStringTag(instance?.["00091001"]);
  if (originalFile) return originalFile;

  const container = dicomStringTag(instance?.ContainerIdentifier);
  if (container) return container;

  const specimen = dicomStringTag(instance?.SpecimenIdentifier);
  if (specimen) return specimen;

  const seriesDescription = dicomStringTag(instance?.SeriesDescription);
  if (seriesDescription) return seriesDescription;

  const uid =
    dicomStringTag(instance?.SeriesInstanceUID) ||
    String(seriesUrl).match(/\/series\/([^/]+)/i)?.[1] ||
    "";
  if (!uid) return "DICOMweb";
  return uid.length > 18 ? `…${uid.slice(-14)}` : uid;
};

function dicomWebLoadResult(instances, seriesUrl) {
  const first = instances?.[0];
  const splitUrl = seriesUrl.split("/");
  const rootUrl = splitUrl.slice(0, -4).join("/");
  const studyInstanceUID = splitUrl.slice(-3)[0] || "";
  const seriesInstanceUID = splitUrl.slice(-3)[2] || "";
  return {
    displayName: dicomSeriesDisplayName(first, seriesUrl),
    modality: dicomStringTag(first?.Modality) || "SM",
    studyInstanceUID,
    seriesInstanceUID,
    rootUrl,
    seriesMetadata: instances.map((instance) => instance.json),
  };
}

/** QIDO instances list + one `/metadata` fetch per SOP (N+1). */
async function loadDicomWebPerInstance(root) {
  const instance_list = await listDicomWeb(root);
  if (instance_list.length === 0) {
    throw new Error("The server has no images in this series.");
  }
  const allMetadata = (
    await Promise.all(
      instance_list.map(async ({ SOPInstanceUID }) =>
        readMetadata(`${root}/instances/${SOPInstanceUID}`),
      ),
    )
  ).flat();
  return dicomWebLoadResult(allMetadata, root);
}

function createTileLayers(meta) {
  const { channelsVisible, colors, contrastLimits, selections } = meta.settings;
  const { imageID, dicomLoader } = meta;
  const { opacity } = meta;
  // Planes only. Contrast and color are uniforms; a new id drops the tile cache.
  const planes = selections.map((s) => `${s.t}.${s.c}.${s.z}`).join("_");
  return new MultiscaleImageLayer({
    visible: true,
    loader: dicomLoader.data,
    refinementStrategy: "best-available",
    ...TILE_CACHE_PROPS,
    id: `${imageID}-${planes}`,
    channelsVisible,
    colors,
    contrastLimits,
    selections,
    modelMatrix: meta.modelMatrix,
    ...imageFadeParameters(false, opacity),
    opacity,
  } as never);
}

const listDicomWeb = async (series) => {
  const root = normalizeDicomWebSeriesUrl(series);
  return await readInstances(`${root}/instances/`);
};

/** `c,y,x`, or `c,y,x,_c` for interleaved RGB. */
const isLoaderPlane = (
  source: DICOMMicroscopyViewer.viv.PixelSource,
): source is DICOMMicroscopyViewer.viv.PixelSource & LoaderPlane =>
  /^c,y,x(,_c)?$/.test(source.labels.join(","));

const parseDicomWeb = async (meta) => {
  const {
    studyInstanceUID,
    seriesInstanceUID,
    rootUrl,
    calibrated,
    seriesMetadata,
  } = meta;
  const client = new DICOMwebClient.api.DICOMwebClient({
    url: rootUrl,
    verbose: false,
    singlepart: false,
  });
  // Reuse the metadata loadDicomWeb already fetched.
  if (seriesMetadata)
    client.retrieveSeriesMetadata = async () => seriesMetadata;
  const { data, metadata, destroy } =
    await DICOMMicroscopyViewer.viv.loadDicomWeb({
      client: client as unknown as DICOMMicroscopyViewer.DicomWebClient,
      studyInstanceUID,
      seriesInstanceUID,
    });
  if (!data.every(isLoaderPlane)) {
    destroy();
    throw new Error(`[minerva] dicom: unsupported labels ${data[0]?.labels}`);
  }
  const { reader, opticalPaths } = metadata;
  const channels = opticalPaths.map(({ identifier, description }) => {
    const channel_metadata = reader.getOpticalPathMetadata(identifier);
    const { SamplesPerPixel } = channel_metadata[0];
    return {
      ID: identifier,
      Name: description,
      SamplesPerPixel,
    };
  });
  const labels = data[0].labels;
  const shapes = data[0].shape || [];
  const sizes = Object.fromEntries(labels.map((l, i) => [l, shapes[i]]));
  // Older stories stay at 1 µm per pixel. Spacing we refuse to trust is left
  // unset, like a file with no size.
  const spacing = calibrated
    ? plausibleUmPerPixel(data[0].meta?.physicalSizes)
    : null;
  if (calibrated && !spacing) {
    console.warn(
      "[minerva] dicom: ignoring implausible PixelSpacing",
      data[0].meta?.physicalSizes,
    );
  }
  const umPerPixel = calibrated ? spacing : { x: 1, y: 1 };
  return {
    metadata: {
      ID: "Image:0",
      AquisitionDate: "",
      Description: "",
      Pixels: {
        Channels: channels,
        ID: "Pixels:0",
        DimensionOrder: labels.join("").toUpperCase(),
        Type: data[0].dtype,
        SizeT: 1,
        SizeZ: 1,
        SizeC: sizes.c || channels.length,
        SizeY: sizes.y || 0,
        SizeX: sizes.x || 0,
        PhysicalSizeX: umPerPixel?.x,
        PhysicalSizeY: umPerPixel?.y,
        PhysicalSizeXUnit: "µm",
        PhysicalSizeYUnit: "µm",
        PhysicalSizeZUnit: "µm",
        BigEndian: false,
        TiffData: channels.map((_, i) => ({
          IFD: i,
          PlaneCount: 1,
          FirstT: 0,
          FirstC: i,
          FirstZ: 0,
          UUID: { FileName: "tmp.tif" },
        })),
      },
    },
    data,
    destroy,
  };
};

/** Series `/metadata` first; per-instance fallback if that fails. */
const loadDicomWeb = async (series) => {
  const root = normalizeDicomWebSeriesUrl(series);
  try {
    return dicomWebLoadResult(await readMetadata(root), root);
  } catch (seriesErr) {
    console.warn(
      "[minerva] dicom: series /metadata failed; falling back to per-instance metadata",
      seriesErr,
    );
    return loadDicomWebPerInstance(root);
  }
};

export {
  loadDicomWeb,
  normalizeDicomWebSeriesUrl,
  isDicomWebSeriesUrl,
  isDicomWeb,
  createTileLayers,
  parseDicomWeb,
};
