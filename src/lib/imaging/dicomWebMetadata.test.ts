import { describe, expect, it } from "vitest";
import { plausibleUmPerPixel } from "./dicomWebMetadata";

const um = (x: number, y: number) => ({
  x: { size: x, unit: "µm" },
  y: { size: y, unit: "µm" },
});

describe("plausibleUmPerPixel", () => {
  it("accepts slide pixel sizes", () => {
    expect(plausibleUmPerPixel(um(0.2527, 0.2527))).toEqual({
      x: 0.2527,
      y: 0.2527,
    });
  });

  it("rejects missing, out-of-range and very unequal spacing", () => {
    expect(plausibleUmPerPixel(undefined)).toBeNull();
    expect(plausibleUmPerPixel(um(0, 0))).toBeNull();
    // HTAN-WUSTL IMC: the tile size divided by 1000, in mm.
    expect(plausibleUmPerPixel(um(330, 733))).toBeNull();
    expect(plausibleUmPerPixel(um(0.5, 0.7))).toBeNull();
  });
});
