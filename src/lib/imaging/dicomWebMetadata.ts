/**
 * Reading DICOM slide metadata. Names come from dcmjs-naturalized instances
 * (keyword-named fields; sequences are arrays of objects). Stain labels come
 * from the substances of each staining step.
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

function fileLeaf(path: string): string {
  return path.split(/[\\/]/).pop()?.trim() ?? "";
}

/**
 * The slide's container identifier (e.g. TCGA-55-8205-01Z-00-DX1), else the
 * specimen, series description, original file name, or series UID.
 */
export function dicomSeriesDisplayName(
  instance: Naturalized | null | undefined,
  seriesUrl = "",
): string {
  const container = dicomStringTag(instance?.ContainerIdentifier);
  if (container) return container;

  for (const spec of items(instance?.SpecimenDescriptionSequence)) {
    const specimen = dicomStringTag(spec.SpecimenIdentifier);
    if (specimen) return specimen;
  }

  const seriesDescription = dicomStringTag(instance?.SeriesDescription);
  if (seriesDescription) return seriesDescription;

  // dcmjs keeps this PixelMed private tag (original file name) as the hex key.
  const originalFile = fileLeaf(dicomStringTag(instance?.["00091001"]));
  if (originalFile) return originalFile;

  const uid =
    dicomStringTag(instance?.SeriesInstanceUID) ||
    String(seriesUrl).match(/\/series\/([^/?]+)/i)?.[1] ||
    "";
  if (!uid) return "DICOMweb";
  return uid.length > 18 ? `…${uid.slice(-14)}` : uid;
}

type Code = { value: string; meaning: string };

function firstCode(value: unknown): Code | null {
  const c = items(value)[0];
  if (!c) return null;
  return {
    value: dicomStringTag(c.CodeValue) || dicomStringTag(c.LongCodeValue),
    meaning: dicomStringTag(c.CodeMeaning),
  };
}

// Codes from the specimen preparation content items.
const PROCESSING_TYPE = "111701"; // DCM "Processing type"
const STAINING = "127790008"; // SCT "Staining"
const USING_SUBSTANCE = new Set(["424361007", "G-C350"]); // SCT, older SRT
const HEMATOXYLIN = "12710003";
const EOSIN = new Set(["36879007", "256085005"]);
const NONE_USED = "262001002";

type Substance = { code: string; name: string };

function isHematoxylin(substance: Substance): boolean {
  return (
    substance.code === HEMATOXYLIN || /ha?ematoxylin/i.test(substance.name)
  );
}

function isEosin(substance: Substance): boolean {
  return EOSIN.has(substance.code) || /eosin/i.test(substance.name);
}

/** Substances of one staining step, in the order the metadata lists them. */
function stepSubstances(content: Naturalized[]): Substance[] {
  const out: Substance[] = [];
  for (const item of content) {
    const name = firstCode(item.ConceptNameCodeSequence);
    if (!name || !USING_SUBSTANCE.has(name.value)) continue;
    const code = firstCode(item.ConceptCodeSequence);
    const label = code?.meaning || dicomStringTag(item.TextValue);
    if (label) out.push({ code: code?.value ?? "", name: label });
  }
  return out;
}

/**
 * Hematoxylin and eosin in the same step are "H&E"; other substances in that
 * step stay. A step that used nothing is "Unstained".
 */
function labelsForStep(substances: Substance[]): string[] {
  if (substances.some(isHematoxylin) && substances.some(isEosin)) {
    const rest = substances
      .filter((s) => !isHematoxylin(s) && !isEosin(s))
      .map((s) => substanceLabel(s.name))
      .filter(Boolean);
    return ["H&E", ...rest];
  }
  if (
    substances.length === 1 &&
    (substances[0].code === NONE_USED ||
      /^none( used)?$/i.test(substanceLabel(substances[0].name)))
  ) {
    return ["Unstained"];
  }
  return substances.map((s) => substanceLabel(s.name)).filter(Boolean);
}

/** "CD3 Ag Immune stain" → "CD3"; "may-Grunwald giemsa stain" → "May-Grunwald giemsa". */
function substanceLabel(name: string): string {
  const short = name.replace(/\s+(?:Ag\s+)?(?:Immune\s+)?stain$/i, "").trim();
  return short ? short[0].toUpperCase() + short.slice(1) : name;
}

/** Stain labels for a slide, one per staining step, in specimen order. */
export function dicomStainLabels(
  instance: Naturalized | null | undefined,
): string[] {
  const labels: string[] = [];
  for (const spec of items(instance?.SpecimenDescriptionSequence)) {
    for (const step of items(spec.SpecimenPreparationSequence)) {
      const content = items(step.SpecimenPreparationStepContentItemSequence);
      const isStaining = content.some(
        (item) =>
          firstCode(item.ConceptNameCodeSequence)?.value === PROCESSING_TYPE &&
          firstCode(item.ConceptCodeSequence)?.value === STAINING,
      );
      if (!isStaining) continue;
      for (const label of labelsForStep(stepSubstances(content))) {
        if (!labels.includes(label)) labels.push(label);
      }
    }
  }
  return labels;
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
