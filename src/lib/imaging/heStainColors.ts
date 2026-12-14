import { Matrix3 } from "@math.gl/core";
import type { HeDeconvComponent } from "./heDeconvView";
import {
  DEFAULT_STAIN_INVERSE,
  type GlslMat3,
  type HeStainFit,
} from "./heStainFit";
import type { RgbColor } from "./sourceChannelStyle";

/** How hematoxylin, eosin and the residual look on this slide, as colors on glass. */
export type HeStainColors = Record<HeDeconvComponent, RgbColor>;

type Vec3 = [number, number, number];

/** Each stain's log₁₀ optical density per unit concentration. */
export type HeStainVectors = Record<HeDeconvComponent, Vec3>;

type Strengths = Record<HeDeconvComponent, number>;

/** Typical H&E strengths, when the fit read no stained tissue. */
const DEFAULT_STRENGTHS: Strengths = {
  hematoxylin: 0.6,
  eosin: 0.3,
  residual: 0.3,
};

/** The rows of the stain matrix the unmixing `inverse` inverts. */
export function heStainVectors(inverse: GlslMat3): HeStainVectors {
  // Row-major [H; E; residual]; inv(Mᵀ) = inv(M)ᵀ keeps rows as rows.
  const stains = [...new Matrix3(inverse).invert()];
  return {
    hematoxylin: [stains[0], stains[1], stains[2]],
    eosin: [stains[3], stains[4], stains[5]],
    residual: [stains[6], stains[7], stains[8]],
  };
}

/** Lowest transmittance a picked color may ask for (a 0 is infinite density). */
const PICKED_TRANSMITTANCE_FLOOR = 0.05;

/**
 * The unit optical-density direction of a picked brightfield color, so a
 * restained component darkens in that hue by the same unmixed amounts as
 * before (the fitted vectors are unit length too). Black is neutral grey;
 * white absorbs nothing.
 */
export function stainVectorForColor(color: readonly number[]): Vec3 {
  const od = [0, 1, 2].map(
    (k) => -Math.log10(Math.max(PICKED_TRANSMITTANCE_FLOOR, color[k] / 255)),
  );
  const length = Math.hypot(od[0], od[1], od[2]);
  if (!(length > 1e-9)) return [0, 0, 0];
  return [od[0] / length, od[1] / length, od[2] / length];
}

/** White glass seen through `density` (log10 OD per RGB channel). */
function colorOnGlass(density: Vec3, strength: number): RgbColor {
  const t = (k: number) =>
    Math.round(255 * 10 ** (-strength * Math.max(0, density[k])));
  return { r: t(0), g: t(1), b: t(2) };
}

/** Each stain's optical-density row of the matrix `inverse` inverts, at `strengths`. */
function heColors(inverse: GlslMat3, strengths: Strengths): HeStainColors {
  const stains = heStainVectors(inverse);
  return {
    hematoxylin: colorOnGlass(stains.hematoxylin, strengths.hematoxylin),
    eosin: colorOnGlass(stains.eosin, strengths.eosin),
    residual: colorOnGlass(stains.residual, strengths.residual),
  };
}

/** Reference H&E (QuPath default vectors at typical strength). */
export const DEFAULT_HE_STAIN_COLORS = heColors(
  DEFAULT_STAIN_INVERSE,
  DEFAULT_STRENGTHS,
);

/**
 * Macenko H and E colors from a slide's fit: each stain's fitted vector at a
 * high percentile of its concentration over the fit's tissue
 * (`HeStainSummary.strength`). Reference colors until there is a fit.
 */
export function heStainColorsForFit(
  fit: HeStainFit | undefined,
): HeStainColors {
  if (!fit) return DEFAULT_HE_STAIN_COLORS;
  return heColors(fit.glslInverse, {
    hematoxylin:
      fit.stains?.hematoxylin.strength ?? DEFAULT_STRENGTHS.hematoxylin,
    eosin: fit.stains?.eosin.strength ?? DEFAULT_STRENGTHS.eosin,
    residual: fit.stains?.residual?.strength ?? DEFAULT_STRENGTHS.residual,
  });
}
