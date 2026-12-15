/**
 * Reading DICOM slide metadata. Names come from dcmjs-naturalized instances
 * (keyword-named fields; sequences are arrays of objects). The stain name
 * comes from the substances of the slide's staining steps.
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

/** The full-resolution (VOLUME) instance if there is one. */
export function representativeInstance(
  instances: Naturalized[] | null | undefined,
): Naturalized | undefined {
  const isVolume = (instance: Naturalized) =>
    [instance.ImageType]
      .flat()
      .some((t) => String(t).toUpperCase() === "VOLUME");
  return instances?.find(isVolume) ?? instances?.[0];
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

// Codes from the specimen preparation content items (SCT, then older SRT).
const PROCESSING_TYPE = "111701"; // DCM "Processing type"
const STAINING = new Set(["127790008", "P3-00003"]);
const USING_SUBSTANCE = new Set(["424361007", "G-C350"]);
const HEMATOXYLIN = new Set(["12710003"]);
const EOSIN = new Set(["36879007", "256085005"]);
const NONE_USED = new Set(["262001002"]);

const isHematoxylin = (s: Code) =>
  HEMATOXYLIN.has(s.value) || /ha?ematoxylin/i.test(s.meaning);
const isEosin = (s: Code) => EOSIN.has(s.value) || /eosin/i.test(s.meaning);
const isNoneUsed = (s: Code) =>
  NONE_USED.has(s.value) || /^none( used)?$/i.test(s.meaning);

const conceptName = (item: Naturalized) =>
  firstCode(item.ConceptNameCodeSequence)?.value ?? "";
const conceptValue = (item: Naturalized) =>
  firstCode(item.ConceptCodeSequence)?.value ?? "";

/** Substances of every staining step, in metadata order. */
function stainingSubstances(instance: Naturalized | null | undefined): Code[] {
  const out: Code[] = [];
  for (const spec of items(instance?.SpecimenDescriptionSequence)) {
    for (const step of items(spec.SpecimenPreparationSequence)) {
      const content = items(step.SpecimenPreparationStepContentItemSequence);
      const isStaining = content.some(
        (item) =>
          conceptName(item) === PROCESSING_TYPE &&
          STAINING.has(conceptValue(item)),
      );
      if (!isStaining) continue;
      for (const item of content) {
        if (!USING_SUBSTANCE.has(conceptName(item))) continue;
        const code = firstCode(item.ConceptCodeSequence);
        const meaning = code?.meaning || dicomStringTag(item.TextValue);
        if (meaning) out.push({ value: code?.value ?? "", meaning });
      }
    }
  }
  return out;
}

/** "CD3 Ag Immune stain" → "CD3"; "may-Grunwald giemsa stain" → "May-Grunwald giemsa". */
function substanceLabel(name: string): string {
  const short = name.replace(/\s+(?:Ag\s+)?(?:Immune\s+)?stain$/i, "").trim();
  return short ? short[0].toUpperCase() + short.slice(1) : name;
}

/**
 * The slide's stains, e.g. "H&E, CD3". Hematoxylin with eosin is "H&E"; a
 * slide stained with nothing is "Unstained". Empty when the metadata has none.
 */
export function dicomStainName(
  instance: Naturalized | null | undefined,
): string {
  const listed = stainingSubstances(instance);
  const used = listed.filter((s) => !isNoneUsed(s));
  if (listed.length > 0 && used.length === 0) return "Unstained";
  const he = used.some(isHematoxylin) && used.some(isEosin);
  const rest = used
    .filter((s) => !he || !(isHematoxylin(s) || isEosin(s)))
    .map((s) => substanceLabel(s.meaning));
  return [...new Set(he ? ["H&E", ...rest] : rest)].join(", ");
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
