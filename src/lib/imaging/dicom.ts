import { MultiscaleImageLayer } from "@hms-dbmi/viv";
import * as DICOMMicroscopyViewer from "dicom-microscopy-viewer";
import * as DICOMwebClient from "dicomweb-client";
import { imageFadeParameters } from "./imageOpacity";
import type { LoaderPlane } from "./loaderTypes";
import { type Loader, TILE_CACHE_PROPS } from "./viv";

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
    // SOP Instance UID
    return Boolean(result[0]?.["00080018"]?.Value?.[0]);
  } catch {
    return false;
  }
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
  // Private tags keep their hex key.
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

function createTileLayers(meta) {
  const { channelsVisible, colors, contrastLimits, selections } = meta.settings;
  const { imageID, dicomLoader } = meta;
  const { opacity } = meta;
  return new MultiscaleImageLayer({
    visible: true,
    loader: dicomLoader.data,
    refinementStrategy: "best-available",
    ...TILE_CACHE_PROPS,
    // Contrast limits in ID force layer recreate (avoids flash on group switch).
    id: `${imageID}-${contrastLimits.map(([l, u]) => `${l}-${u}`).join("-")}`,
    channelsVisible,
    colors,
    contrastLimits,
    selections,
    modelMatrix: meta.modelMatrix,
    ...imageFadeParameters(false, opacity),
    opacity,
  } as never);
}

type DicomPixelSource = DICOMMicroscopyViewer.viv.PixelSource;

/** `c,y,x`, or `c,y,x,_c` for interleaved RGB. */
function isLoaderPlane(
  source: DicomPixelSource,
): source is DicomPixelSource & LoaderPlane {
  const [c, y, x, ...rest] = source.labels;
  return (
    c === "c" &&
    y === "y" &&
    x === "x" &&
    (rest.length === 0 || (rest.length === 1 && rest[0] === "_c"))
  );
}

/** `…/studies/{study}/series/{series}` through dicom-microscopy-viewer's Viv loader. */
const loadDicomWeb = async (
  series: string,
): Promise<{ loader: Loader; displayName: string; modality: string }> => {
  const root = normalizeDicomWebSeriesUrl(series);
  const parts = root.split("/");
  const rootUrl = parts.slice(0, -4).join("/");
  const [studyInstanceUID, , seriesInstanceUID] = parts.slice(-3);
  const client = new DICOMwebClient.api.DICOMwebClient({
    url: rootUrl,
    verbose: false,
    singlepart: false,
  });
  const { data, metadata } = await DICOMMicroscopyViewer.viv.loadDicomWeb({
    // dicomweb-client types retrieveInstanceFrames as any[]; it returns a Promise.
    client: client as unknown as DICOMMicroscopyViewer.DicomWebClient,
    studyInstanceUID,
    seriesInstanceUID,
  });
  if (!data.length || !data.every(isLoaderPlane)) {
    throw new Error(
      `[minerva] dicom: unsupported pixel source labels ${data[0]?.labels}`,
    );
  }
  const { reader, opticalPaths } = metadata;
  const first = reader.getOpticalPathMetadata(opticalPaths[0].identifier)[0];
  const channels = opticalPaths.map(({ identifier, description }) => {
    const channel_metadata = reader.getOpticalPathMetadata(identifier);
    const { SamplesPerPixel } = channel_metadata[0];
    return {
      ID: identifier,
      Name: description,
      SamplesPerPixel,
    };
  });
  const { labels, shape: shapes, dtype } = data[0];
  const sizes = Object.fromEntries(labels.map((l, i) => [l, shapes[i]]));
  const loader: Loader = {
    metadata: {
      ID: "Image:0",
      AquisitionDate: "",
      Description: "",
      Pixels: {
        Channels: channels,
        ID: "Pixels:0",
        DimensionOrder: labels.join("").toUpperCase(),
        Type: dtype,
        SizeT: 1,
        SizeZ: 1,
        SizeC: sizes.c || channels.length,
        SizeY: sizes.y || 0,
        SizeX: sizes.x || 0,
        PhysicalSizeX: 1,
        PhysicalSizeY: 1,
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
  return {
    loader,
    displayName: dicomSeriesDisplayName(first, root),
    modality: dicomStringTag(first?.Modality) || "SM",
  };
};

export {
  loadDicomWeb,
  normalizeDicomWebSeriesUrl,
  isDicomWebSeriesUrl,
  isDicomWeb,
  createTileLayers,
};
