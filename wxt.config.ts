import { resolve } from "node:path";
import { defineConfig } from "wxt";

// ONNX Runtime loads its glue script and binary at runtime. Both must be served
// from the extension itself, because MV3 forbids remote (and inline) code.
const ORT_FILES = [
  "ort-wasm-simd-threaded.asyncify.mjs",
  "ort-wasm-simd-threaded.asyncify.wasm",
];

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "Bhasha-Form",
    description:
      "Privacy-first multilingual voice assistant that helps you complete online forms through natural conversation.",
    permissions: ["offscreen"],
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
  hooks: {
    "build:publicAssets": (_wxt, files) => {
      for (const file of ORT_FILES) {
        files.push({
          relativeDest: `ort/${file}`,
          absoluteSrc: resolve("node_modules/onnxruntime-web/dist", file),
        });
      }
    },
  },
});
