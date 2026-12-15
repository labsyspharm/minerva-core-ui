import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import svgr from "vite-plugin-svgr";
import topLevelAwait from "vite-plugin-top-level-await";
import wasm from "vite-plugin-wasm";
import { gitSha } from "./vite.gitSha.js";

/**
 * PR previews set `VITE_STORY_BUNDLE_URL`. List emitted player files so an export
 * can copy them into the story folder (`storyBundle.ts`).
 */
function writeBundleManifest(): Plugin {
  return {
    name: "minerva-bundle-manifest",
    writeBundle(options, bundle) {
      if (!process.env.VITE_STORY_BUNDLE_URL || !options.dir) return;
      const files = Object.keys(bundle);
      fs.writeFileSync(
        path.join(options.dir, "manifest.json"),
        JSON.stringify(files),
      );
    },
  };
}

/** Force `?worker` → `?worker&inline` so CDN pages do not fetch `/assets/*.js`. */
function inlineWorkersForCdn(): Plugin {
  return {
    name: "minerva-inline-workers-cdn",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!source.includes("?worker") || source.includes("inline")) return null;
      const next = source.replace("?worker", "?worker&inline");
      return this.resolve(next, importer, { ...options, skipSelf: true });
    },
  };
}

/**
 * Browsers refuse a cross-origin worker URL, and from a CDN every
 * `new Worker(new URL(..., import.meta.url))` is one (psudo's pool, geotiff's
 * decoder pool). Shadow `Worker` in those modules with SameOriginWorker; Vite
 * still bundles each worker from the unchanged call. dicom-microscopy-viewer's
 * decode worker always comes from jsDelivr (see `src/player/entry.tsx`).
 */
function sameOriginWorkers(): Plugin {
  const shim = path.resolve(__dirname, "src/player/sameOriginWorker.ts");
  const workerFromUrl = /\bnew\s+Worker\s*\(\s*new\s+URL\s*\(/;
  // The CommonJS file itself, not the commonjs plugin's `?commonjs-…` helpers.
  const dicomViewer = /\/dicom-microscopy-viewer\/dist\/[^?]+\.js$/;
  return {
    name: "minerva-same-origin-workers",
    enforce: "pre",
    transform(code, id) {
      if (dicomViewer.test(id)) {
        return {
          code: `var Worker = require(${JSON.stringify(shim)}).ClassicSameOriginWorker;\n${code}`,
          map: null,
        };
      }
      if (id === shim || !workerFromUrl.test(code)) return null;
      return {
        code: `import { SameOriginWorker as Worker } from ${JSON.stringify(shim)};\n${code}`,
        map: null,
      };
    },
  };
}

const dicomViewerVersion: string = JSON.parse(
  fs.readFileSync(
    path.resolve(
      __dirname,
      "node_modules/dicom-microscopy-viewer/package.json",
    ),
    "utf8",
  ),
).version;

/**
 * Single browser build of the player and the author app for CDN import
 * (unpkg / jsDelivr), so a published story can switch to editing in place.
 * Output: bundle/minerva.js, an ES module exporting `play(...)`.
 *
 * ES, not IIFE: authoring needs top-level await (wasm) and `import.meta.url`.
 * DuckDB loads from jsDelivr; SAM2/ONNX stays stubbed.
 */
export default defineConfig({
  define: {
    // Lib builds do not auto-inject this; React / deps still reference it.
    "process.env.NODE_ENV": JSON.stringify("production"),
    __BUILD_TIME_ISO__: JSON.stringify(
      process.env.VITE_APP_BUILD_TIME ?? new Date().toISOString(),
    ),
    __BUILD_GIT_SHA__: JSON.stringify(gitSha()),
    __DICOM_WORKER_DIR__: JSON.stringify(
      `https://cdn.jsdelivr.net/npm/dicom-microscopy-viewer@${dicomViewerVersion}/dist/dynamic-import/`,
    ),
  },
  plugins: [
    writeBundleManifest(),
    inlineWorkersForCdn(),
    sameOriginWorkers(),
    wasm(),
    topLevelAwait(),
    react(),
    svgr({
      svgrOptions: {
        icon: true,
      },
    }),
  ],
  resolve: {
    alias: [
      // Story CDN player leaves out the magic wand. Without this stub, also add
      // vite.config.js's `onnxruntime-web-use-extern-wasm` condition, or the
      // ORT wasm gets inlined into the bundle.
      {
        find: "@/lib/sam2/useSam2",
        replacement: path.resolve(
          __dirname,
          "./src/lib/sam2/cdnStubs/useSam2.ts",
        ),
      },
      {
        find: "@",
        replacement: path.resolve(__dirname, "./src"),
      },
    ],
  },
  // Do not copy `public/` (demo tiles, etc.) into the CDN artifact.
  publicDir: false,
  // Worker and asset URLs resolve beside minerva.js (a CDN folder or the
  // story's `bundle/`), not the site root. `base` stays default: the author
  // app reads BASE_URL for its router.
  experimental: {
    renderBuiltUrl: () => ({ relative: true }),
  },
  worker: {
    format: "es",
    plugins: () => [wasm(), topLevelAwait()],
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  build: {
    emptyOutDir: true,
    outDir: "bundle",
    lib: {
      entry: path.resolve(__dirname, "src/player/entry.tsx"),
      formats: ["es"],
      fileName: () => "minerva.js",
    },
    rollupOptions: {
      output: {
        exports: "named",
        inlineDynamicImports: true,
        // Keep CSS as minerva.css; hash other assets (fonts, workers).
        assetFileNames: (info) => {
          const name = info.names?.[0] ?? info.name ?? "asset";
          if (name.endsWith(".css")) return "minerva[extname]";
          return "assets/[name]-[hash][extname]";
        },
      },
    },
    cssCodeSplit: false,
    sourcemap: false,
    minify: true,
  },
});
