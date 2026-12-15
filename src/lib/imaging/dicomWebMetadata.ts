/** Reading DICOM slide metadata. */
import type * as DMV from "dicom-microscopy-viewer";
import { umPerPixelFromAxis } from "./worldFrame";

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
