import { MultiscaleImageLayer } from "@hms-dbmi/viv";
import * as dcmjs from "dcmjs";
import * as DICOMMicroscopyViewer from "dicom-microscopy-viewer";
import * as DICOMwebClient from "dicomweb-client";
import {
  dicomSeriesDisplayName,
  dicomStainLabels,
  dicomStringTag,
  plausibleUmPerPixel,
} from "./dicomWebMetadata";
import { imageFadeParameters } from "./imageOpacity";
import type { LoaderPlane } from "./loaderTypes";
import { TILE_CACHE_PROPS } from "./viv";

const { naturalizeDataset } = dcmjs.data.DicomMetaDictionary;

const readInstances = async (series) => {
  const response = await fetch(`${series}`);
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

/** The full-resolution (VOLUME) instance if there is one. */
function representativeInstance(instances) {
  const isVolume = (instance) =>
    []
      .concat(instance?.ImageType ?? [])
      .some((t) => String(t).toUpperCase() === "VOLUME");
  return instances?.find(isVolume) ?? instances?.[0];
}

function dicomWebLoadResult(instances, seriesUrl) {
  const first = representativeInstance(instances);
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
  };
}

/** QIDO instances list + one `/metadata` fetch per SOP (N+1). */
async function loadDicomWebPerInstance(root) {
  const instance_list = await listDicomWeb(root);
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

/**
 * One optical path. A single packed-RGB path is named from the specimen
 * stains ("H&E, CD3"), else its description, else "H&E". Every other path
 * keeps its own description.
 */
function channelName(description, samples, pathCount, index, stains) {
  const desc = String(description || "").trim();
  if (pathCount === 1 && samples === 3) {
    return stains.join(", ") || desc || "H&E";
  }
  return (
    desc || (pathCount === 1 ? stains.join(", ") : "") || `Channel ${index + 1}`
  );
}

const parseDicomWeb = async (meta) => {
  const { studyInstanceUID, seriesInstanceUID, rootUrl, calibrated } = meta;
  const client = new DICOMwebClient.api.DICOMwebClient({
    url: rootUrl,
    verbose: false,
    singlepart: false,
  });
  const { data, metadata } = await DICOMMicroscopyViewer.viv.loadDicomWeb({
    client: client as unknown as DICOMMicroscopyViewer.DicomWebClient,
    studyInstanceUID,
    seriesInstanceUID,
  });
  if (!data.every(isLoaderPlane)) {
    throw new Error(`[minerva] dicom: unsupported labels ${data[0]?.labels}`);
  }
  const { reader, opticalPaths } = metadata;
  const stains = dicomStainLabels(
    representativeInstance(
      opticalPaths.length
        ? reader.getOpticalPathMetadata(opticalPaths[0].identifier)
        : [],
    ),
  );
  const channels = opticalPaths.map(({ identifier, description }, index) => {
    const channel_metadata = reader.getOpticalPathMetadata(identifier);
    const samples = Number(channel_metadata[0].SamplesPerPixel);
    return {
      ID: identifier,
      Name: channelName(
        description,
        samples,
        opticalPaths.length,
        index,
        stains,
      ),
      SamplesPerPixel: samples,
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
