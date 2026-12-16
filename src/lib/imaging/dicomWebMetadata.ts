/**
 * Reading DICOM slide metadata from naturalized instances (keyword-named
 * fields; sequences are arrays of objects).
 */
import type * as DMV from "dicom-microscopy-viewer";
import { umPerPixelFromAxis } from "./worldFrame";

type Naturalized = Record<string, unknown>;

/** Trim a naturalized DICOM string / multi-value string tag. */
export function dicomStringTag(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0].trim();
  }
  return "";
}

function items(value: unknown): Naturalized[] {
  if (Array.isArray(value)) {
    return value.filter(
      (v): v is Naturalized => v != null && typeof v === "object",
    );
  }
  return value != null && typeof value === "object"
    ? [value as Naturalized]
    : [];
}

/** "HTAN-OHSU/mIHC/HTA9_1_Primary_L_ROI03.ome.tif" → "HTA9_1_Primary_L_ROI03" */
function fileStem(path: string): string {
  const leaf = path.split(/[\\/]/).pop() ?? "";
  return leaf.replace(/(\.ome)?\.[a-z][a-z0-9]{1,4}$/i, "").trim();
}

/**
 * The original file name, unless the slide ID already says it (TCGA's is the
 * ID plus a UUID); else the slide ID, specimen, series description or UID.
 */
export function dicomSeriesDisplayName(
  instance: Naturalized | null | undefined,
  seriesUrl = "",
): string {
  const container = dicomStringTag(instance?.ContainerIdentifier);
  // dcmjs keeps this PixelMed private tag as the hex key.
  const file = fileStem(dicomStringTag(instance?.["00091001"]));
  const sameAsContainer =
    container && (file.includes(container) || container.includes(file));
  if (file && !sameAsContainer) return file;
  if (container) return container;

  for (const spec of items(instance?.SpecimenDescriptionSequence)) {
    const specimen = dicomStringTag(spec.SpecimenIdentifier);
    if (specimen) return specimen;
  }

  const seriesDescription = dicomStringTag(instance?.SeriesDescription);
  if (seriesDescription) return seriesDescription;

  const uid =
    dicomStringTag(instance?.SeriesInstanceUID) ||
    String(seriesUrl).match(/\/series\/([^/?]+)/i)?.[1] ||
    "";
  if (!uid) return "DICOMweb";
  return uid.length > 18 ? `…${uid.slice(-14)}` : uid;
}

// "Using substance" in a specimen preparation step (SCT, older SRT).
const USING_SUBSTANCE = new Set(["424361007", "G-C350"]);

const isHematoxylin = (name: string) => /ha?ematoxylin/i.test(name);
const isEosin = (name: string) => /eosin/i.test(name);

/** "CD3 Ag Immune stain" → "CD3"; "may-Grunwald giemsa stain" → "May-Grunwald giemsa". */
function substanceLabel(meaning: string): string {
  const short = meaning.replace(/\s+(Ag\s+)?(Immune\s+)?stain$/i, "");
  return short[0].toUpperCase() + short.slice(1);
}

/** The slide's stains, e.g. "H&E" or "H&E, CD3"; empty when none are listed. */
export function dicomStainName(
  instance: Naturalized | null | undefined,
): string {
  const names = new Set<string>();
  for (const spec of items(instance?.SpecimenDescriptionSequence)) {
    for (const step of items(spec.SpecimenPreparationSequence)) {
      for (const item of items(
        step.SpecimenPreparationStepContentItemSequence,
      )) {
        const concept = items(item.ConceptNameCodeSequence)[0];
        if (!USING_SUBSTANCE.has(dicomStringTag(concept?.CodeValue))) continue;
        const meaning =
          dicomStringTag(items(item.ConceptCodeSequence)[0]?.CodeMeaning) ||
          dicomStringTag(item.TextValue);
        if (meaning) names.add(substanceLabel(meaning));
      }
    }
  }
  const all = [...names];
  if (!all.some(isHematoxylin) || !all.some(isEosin)) return all.join(", ");
  const rest = all.filter((n) => !isHematoxylin(n) && !isEosin(n));
  return ["H&E", ...rest].join(", ");
}

const MIN_UM_PER_PIXEL = 0.01;
const MAX_UM_PER_PIXEL = 100;
const MAX_ANISOTROPY = 0.05;

/**
 * µm per pixel from dicom-microscopy-viewer's `meta.physicalSizes` (its
 * reading of PixelSpacing). Null when missing or implausible: IDC's
 * HTAN-WUSTL IMC series has the tile size divided by 1000 there.
 */
export function plausibleUmPerPixel(
  physicalSizes: DMV.viv.PixelSource["meta"]["physicalSizes"] | undefined,
): { x: number; y: number } | null {
  const x = umPerPixelFromAxis(physicalSizes?.x.size, physicalSizes?.x.unit);
  const y = umPerPixelFromAxis(physicalSizes?.y.size, physicalSizes?.y.unit);
  const inRange = (n: number | null) =>
    n != null && n >= MIN_UM_PER_PIXEL && n <= MAX_UM_PER_PIXEL;
  if (!inRange(x) || !inRange(y)) return null;
  if (Math.abs(x / y - 1) > MAX_ANISOTROPY) return null;
  return { x, y };
}
