import { describe, expect, it } from "vitest";
import { plausibleUmPerPixel } from "./dicomWebMetadata";

describe("plausibleUmPerPixel", () => {
  it("accepts slide pixel sizes", () => {
    expect(
      plausibleUmPerPixel({
        x: { size: 0.2527, unit: "µm" },
        y: { size: 0.2527, unit: "µm" },
      }),
    ).toEqual({ x: 0.2527, y: 0.2527 });
  });

  it("rejects missing, out-of-range and very unequal spacing", () => {
    expect(plausibleUmPerPixel(undefined)).toBeNull();
    expect(
      plausibleUmPerPixel({ x: { size: 0, unit: "µm" }, y: { size: 0 } }),
    ).toBeNull();
    // HTAN-WUSTL IMC: the tile size divided by 1000, in mm.
    expect(
      plausibleUmPerPixel({ x: { size: 330, unit: "µm" }, y: { size: 733 } }),
    ).toBeNull();
    expect(
      plausibleUmPerPixel({ x: { size: 0.5, unit: "µm" }, y: { size: 0.7 } }),
    ).toBeNull();
  });
});
