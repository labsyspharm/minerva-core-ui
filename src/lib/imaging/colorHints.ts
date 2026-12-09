/**
 * The color names Optimize colors can aim a row at, most used first: the C3
 * terms psudo can meet. It meets a name only when that's the color's top C3
 * term, which C3's other 120 terms never are.
 */
const NAMES = [
  "green",
  "blue",
  "purple",
  "red",
  "pink",
  "yellow",
  "orange",
  "brown",
  "teal",
  "light blue",
  "grey",
  "lime green",
  "magenta",
  "light green",
  "cyan",
  "dark green",
  "olive",
  "navy blue",
  "lavender",
  "black",
  "tan",
  "yellow green",
  "maroon",
  "dark purple",
  "salmon",
  "peach",
  "beige",
  "mustard",
  "mauve",
  "light pink",
  "dark teal",
  "white",
  "off white",
] as const;

export type ColorName = (typeof NAMES)[number];

/** Letters only, any case, gray as grey. */
const key = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replaceAll("gray", "grey");

const BY_KEY = new Map(NAMES.map((name) => [key(name), name]));

/** The name `text` spells, however it's cased or spaced. */
export function colorName(text: string): ColorName | undefined {
  return BY_KEY.get(key(text));
}

/** The names starting with `text`, up to `limit`. */
export function namesStarting(text: string, limit = Infinity): ColorName[] {
  const typed = key(text);
  const out: ColorName[] = [];
  for (const name of NAMES) {
    if (out.length === limit) break;
    if (key(name).startsWith(typed)) out.push(name);
  }
  return out;
}
