import { describe, expect, it } from "vitest";
import { colorName, namesStarting } from "@/lib/imaging/colorHints";

describe("names", () => {
  it("reads a name however it's cased or spaced", () => {
    expect(colorName("Light Blue")).toBe("light blue");
    expect(colorName("lightblue")).toBe("light blue");
    expect(colorName(" navy-blue ")).toBe("navy blue");
    expect(colorName("gray")).toBe("grey");
    expect(colorName("Off White")).toBe("off white");
    expect(colorName("tealish")).toBeUndefined();
  });

  it("leaves out names psudo can't meet", () => {
    expect(colorName("hot pink")).toBeUndefined();
    expect(colorName("sky blue")).toBeUndefined();
  });

  it("lists the names a start fits, most used first", () => {
    expect(namesStarting("", 4)).toEqual(["green", "blue", "purple", "red"]);
    expect(namesStarting("").length).toBe(33);
    expect(namesStarting(" ", 1)).toEqual(["green"]);
    expect(namesStarting("b")).toEqual(["blue", "brown", "black", "beige"]);
    expect(namesStarting("l", 1)).toEqual(["light blue"]);
    expect(namesStarting("lightg", 1)).toEqual(["light green"]);
    expect(namesStarting("zz", 5)).toEqual([]);
  });
});
