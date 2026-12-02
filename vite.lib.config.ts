import path from "node:path";
import { type Alias, defineConfig } from "vite";
import bundle from "./vite.bundle.config";

/**
 * React component library build of the story player (`<MinervaStory>`):
 * lib/minerva.js (ES module) + lib/minerva.css. Same graph and plugins as the
 * CDN bundle, but React stays external so the host app's React renders it,
 * and `psudo` is stubbed (the CDN bundle includes the author app, which needs
 * the real WASM). Other dependencies are bundled: the viv fork is pinned via
 * pnpm overrides, which do not apply to consumers.
 */
const bundleAliases: Alias[] = Array.isArray(bundle.resolve?.alias)
  ? bundle.resolve.alias
  : [];

export default defineConfig({
  ...bundle,
  resolve: {
    ...bundle.resolve,
    alias: [
      {
        find: /^psudo$/,
        replacement: path.resolve(
          __dirname,
          "./src/lib/imaging/cdnStubs/psudo.ts",
        ),
      },
      ...bundleAliases,
    ],
  },
  build: {
    ...bundle.build,
    outDir: "lib",
    lib: {
      entry: path.resolve(__dirname, "src/embed/index.ts"),
      formats: ["es"],
      fileName: () => "minerva.js",
    },
    rollupOptions: {
      ...bundle.build?.rollupOptions,
      external: [/^react($|\/)/, /^react-dom($|\/)/],
    },
  },
});
