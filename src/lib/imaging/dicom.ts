import { MultiscaleImageLayer } from "@hms-dbmi/viv";
import * as dcmjs from "dcmjs";
import * as DICOMMicroscopyViewer from "dicom-microscopy-viewer";
import * as DICOMwebClient from "dicomweb-client";
import {
  dicomSeriesDisplayName,
  dicomStainName,
  dicomStringTag,
  plausibleUmPerPixel,
} from "./dicomWebMetadata";
import { imageFadeParameters } from "./imageOpacity";
import type { LoaderPlane } from "./loaderTypes";
import { TILE_CACHE_PROPS } from "./viv";

const { naturalizeDataset } = dcmjs.data.DicomMetaDictionary;

/** DICOMweb JSON datasets; QIDO's 204 No Content (nothing matched) is empty. */
const readDicomJson = async (url, init?: RequestInit) => {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`DICOMweb request failed (${response.status}) for ${url}`);
  }
  const result = response.status === 204 ? [] : await response.json();
  if (!Array.isArray(result)) {
    throw new Error("DICOMweb response must be a JSON array.");
  }
  return result;
};

/** `{rootUrl}/studies/{study}/series/{series}` */
const SERIES_URL = /^(https?:\/\/.+)\/studies\/([^/]+)\/series\/([^/]+)$/i;

/** Accept series roots or deeper WADO paths (`…/instances`, `…/instances/{sop}/frames/{n}`). */
const normalizeDicomWebSeriesUrl = (url) => {
  return String(url)
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/instances(?:\/.*)?$/i, "");
};

/** True when URL is (or normalizes to) a DICOMweb series root. */
const isDicomWebSeriesUrl = (url) =>
  SERIES_URL.test(normalizeDicomWebSeriesUrl(url));

/**
 * Confirm a URL is a reachable DICOMweb series via QIDO `instances?limit=1`.
 * Does not fetch full series `/metadata`.
 */
const isDicomWeb = async (url, signal) => {
  if (!isDicomWebSeriesUrl(url)) return false;
  try {
    const [first] = await readDicomJson(
      `${normalizeDicomWebSeriesUrl(url)}/instances/?limit=1`,
      { signal },
    );
    return Boolean(first && naturalizeDataset(first).SOPInstanceUID);
  } catch {
    return false;
  }
};

/** QIDO instances list + one `/metadata` fetch per SOP (N+1). */
async function readPerInstanceMetadata(root) {
  const instances = await readDicomJson(`${root}/instances/`);
  const perInstance = await Promise.all(
    instances.map((json) => {
      const { SOPInstanceUID } = naturalizeDataset(json);
      return readDicomJson(`${root}/instances/${SOPInstanceUID}/metadata`);
    }),
  );
  return perInstance.flat();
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

/** `c,y,x`, or `c,y,x,_c` for interleaved RGB. */
const isLoaderPlane = (
  source: DICOMMicroscopyViewer.viv.PixelSource,
): source is DICOMMicroscopyViewer.viv.PixelSource & LoaderPlane =>
  /^c,y,x(,_c)?$/.test(source.labels.join(","));

const parseDicomWeb = async ({
  rootUrl,
  studyInstanceUID,
  seriesInstanceUID,
  seriesMetadata,
  calibrated,
}) => {
  const client = new DICOMwebClient.api.DICOMwebClient({
    url: rootUrl,
    verbose: false,
    singlepart: false,
  });
  // Hand dicom-microscopy-viewer the metadata already read.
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
    const [image] = reader.getOpticalPathMetadata(identifier);
    const rgb = image.SamplesPerPixel === 3;
    return {
      ID: identifier,
      // RGB slides by their stain (H&E, an IHC marker), others by description.
      Name: (rgb && dicomStainName(image)) || description,
      SamplesPerPixel: image.SamplesPerPixel,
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

/**
 * A series' name, modality and loader, from its `/metadata` (or each
 * instance's, if that fails). Uncalibrated is 1 µm per pixel.
 */
const openDicomWeb = async (series: string, calibrated: boolean) => {
  const root = normalizeDicomWebSeriesUrl(series);
  const [, rootUrl = "", studyInstanceUID = "", seriesInstanceUID = ""] =
    root.match(SERIES_URL) ?? [];
  const seriesMetadata = await readDicomJson(`${root}/metadata`).catch(
    (err) => {
      console.warn(
        "[minerva] dicom: series /metadata failed; falling back to per-instance metadata",
        err,
      );
      return readPerInstanceMetadata(root);
    },
  );
  if (seriesMetadata.length === 0) {
    throw new Error("The server has no images in this series.");
  }
  const first = naturalizeDataset(seriesMetadata[0]);
  return {
    displayName: dicomSeriesDisplayName(first),
    modality: dicomStringTag(first.Modality) || "SM",
    loader: await parseDicomWeb({
      rootUrl,
      studyInstanceUID,
      seriesInstanceUID,
      seriesMetadata,
      calibrated,
    }),
  };
};

export {
  normalizeDicomWebSeriesUrl,
  isDicomWebSeriesUrl,
  isDicomWeb,
  createTileLayers,
  openDicomWeb,
};
