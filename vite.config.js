import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import mkcert from "vite-plugin-mkcert";
import svgr from "vite-plugin-svgr";
import topLevelAwait from "vite-plugin-top-level-await";
import wasm from "vite-plugin-wasm";
import { gitSha } from "./vite.gitSha.js";
import { jsDelivrVersions } from "./vite.jsDelivr.js";

/** ISO UTC time baked into each bundle; override in CI with `VITE_APP_BUILD_TIME` (ISO-8601). */
const BUILD_TIME_ISO =
  process.env.VITE_APP_BUILD_TIME ?? new Date().toISOString();

export default defineConfig(({ command }) => {
  const useMkcert =
    command === "serve" &&
    process.env.CI !== "true" &&
    !process.argv.includes("build");

  return {
    define: {
      __BUILD_TIME_ISO__: JSON.stringify(BUILD_TIME_ISO),
      __BUILD_GIT_SHA__: JSON.stringify(gitSha()),
      __JSDELIVR_VERSIONS__: JSON.stringify(jsDelivrVersions()),
    },
    assetsInclude: ["**/*.wasm"],
    worker: {
      format: "es",
      plugins: () => [wasm(), topLevelAwait()],
    },
    server: {
      https: true,
      hmr: {
        overlay: true,
      },
    },
    base: process.env.BASE_PATH ?? "",
    plugins: [
      wasm(),
      topLevelAwait(),
      react(),
      useMkcert && mkcert(),
      svgr({
        svgrOptions: {
          icon: true,
        },
      }),
    ].filter(Boolean),
    optimizeDeps: {
      exclude: [
        "onnxruntime-web",
        "psudo",
        "@jsquash/jpeg",
        "@duckdb/duckdb-wasm",
      ],
      include: [
        "@luma.gl/core",
        "@luma.gl/constants",
        "@luma.gl/engine",
        "@luma.gl/shadertools",
        "@luma.gl/webgl",
        "@luma.gl/gltf",
        "@deck.gl/core",
        "@deck.gl/layers",
        "@deck.gl/react",
        "geotiff",
        "lzw-tiff-decoder",
      ],
    },
    resolve: {
      // ORT build that loads its wasm from `wasmPaths` (jsDelivr, set in
      // sam2.worker.ts) instead of having Vite copy it into the site.
      conditions: ["onnxruntime-web-use-extern-wasm"],
      alias: {
        "@": path.resolve(__dirname, "./src"),
        psudo: path.resolve(__dirname, "./node_modules/psudo/index.js"),
      },
      dedupe: [
        "geotiff",
        "@luma.gl/core",
        "@luma.gl/constants",
        "@luma.gl/engine",
        "@luma.gl/shadertools",
        "@luma.gl/webgl",
        "@luma.gl/gltf",
        "@deck.gl/core",
        "@deck.gl/layers",
        "@deck.gl/extensions",
        "@deck.gl/geo-layers",
        "@deck.gl/mesh-layers",
        "@deck.gl/react",
        "@deck.gl/widgets",
      ],
    },
    build: {
      minify: false,
      sourcemap: false,
      assetsInlineLimit: 0,
      rollupOptions: {
        onwarn(warning, warn) {
          if (warning.code === "MODULE_LEVEL_DIRECTIVE") {
            return;
          }
          warn(warning);
        },
        output: {
          format: "es",
        },
      },
    },
  };
});
