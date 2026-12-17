import { warmupPsudoPalette } from "@/lib/imaging/psudoPalette";

/** Auto-contrast for OME channels via `psudo.channel_gmm_f32` (schema field still `gmmContrastLimits`). */

export type ContrastLimits = { lower: number; upper: number };

function toLimits(
  lower: number,
  upper: number,
  integer: boolean,
): ContrastLimits | null {
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) return null;
  if (integer) {
    lower = Math.round(lower);
    upper = Math.max(Math.round(upper), lower + 1);
  }
  return upper > lower ? { lower, upper } : null;
}

/**
 * Fallback when `psudo.channel_gmm_f32` returns empty / throws (degenerate
 * planes). 0.1% / 99.9% ranks; if a heavy zero peak would pin lower at 0, fit
 * on positive pixels instead.
 */
function approximateAutoContrast(
  samples: Float32Array,
  integer: boolean,
): ContrastLimits | null {
  const sorted = samples.filter(Number.isFinite).sort();
  const n = sorted.length;
  if (n === 0) return null;

  let firstPositive = 0;
  while (firstPositive < n && sorted[firstPositive] <= 0) firstPositive++;
  const zeroHeavy = firstPositive / n >= 0.001 && n - firstPositive >= 64;
  const vals = zeroHeavy ? sorted.subarray(firstPositive) : sorted;
  const m = vals.length;

  return toLimits(
    vals[Math.floor(0.001 * (m - 1))],
    vals[Math.ceil(0.999 * (m - 1))],
    integer,
  );
}

/**
 * Fit `channel_gmm_f32` on samples from the coarsest plane, in the channel's
 * own units. Returns null on failure.
 */
export async function fitChannelGmmContrast(
  samples: Float32Array,
  integer: boolean,
): Promise<ContrastLimits | null> {
  if (samples.length === 0) return null;

  try {
    const psudo = await import("psudo");
    await warmupPsudoPalette();
    const result = await psudo.channel_gmm_f32(
      samples,
      undefined,
      undefined,
      40,
    );
    if (result && result.length >= 2) {
      const limits = toLimits(result[0], result[1], integer);
      if (limits) return limits;
    }
  } catch {}
  return approximateAutoContrast(samples, integer);
}
