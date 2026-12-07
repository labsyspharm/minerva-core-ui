import { readFileSync } from "node:fs";

/** npm packages the app loads from jsDelivr at runtime instead of bundling. */
const PACKAGES = [
  "@cornerstonejs/codec-libjxl",
  "@duckdb/duckdb-wasm",
  "onnxruntime-web",
];

/** Their installed versions, so the CDN serves what the lockfile pins. */
export function jsDelivrVersions() {
  return Object.fromEntries(
    PACKAGES.map((name) => {
      const file = new URL(
        `./node_modules/${name}/package.json`,
        import.meta.url,
      );
      return [name, JSON.parse(readFileSync(file, "utf8")).version];
    }),
  );
}
