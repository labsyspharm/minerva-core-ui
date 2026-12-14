/** Reading DICOM slide metadata. */

const MIN_UM_PER_PIXEL = 0.01;
const MAX_UM_PER_PIXEL = 100;
const MAX_ANISOTROPY = 0.05;

/**
 * µm per pixel from dicom-microscopy-viewer's `meta.physicalSizes` (its
 * reading of PixelSpacing). Null when missing or implausible: IDC's
 * HTAN-WUSTL IMC series has the tile size divided by 1000 there.
 */
export function plausibleUmPerPixel(
  physicalSizes:
    | {
        x?: { size?: unknown; unit?: unknown };
        y?: { size?: unknown; unit?: unknown };
      }
    | null
    | undefined,
): { x: number; y: number } | null {
  const x = Number(physicalSizes?.x?.size);
  const y = Number(physicalSizes?.y?.size);
  const unit = physicalSizes?.x?.unit;
  if (unit != null && unit !== "µm" && unit !== "μm" && unit !== "um") {
    return null;
  }
  const inRange = (n: number) =>
    Number.isFinite(n) && n >= MIN_UM_PER_PIXEL && n <= MAX_UM_PER_PIXEL;
  if (!inRange(x) || !inRange(y)) return null;
  if (Math.abs(x / y - 1) > MAX_ANISOTROPY) return null;
  return { x, y };
}
