import type { TranslationPipeline } from "@huggingface/transformers";

// Local Indic→English models with browser-ready ONNX weights (Apache-2.0).
const MODELS: Record<string, string> = {
  hi: "Xenova/opus-mt-hi-en",
  bn: "fintutto/opus-mt-bn-en",
};

const WASM_BASE = "/ort/ort-wasm-simd-threaded.asyncify";
const engines = new Map<string, Promise<TranslationPipeline>>();

export type TranslateProgress =
  | { status: "download"; progress?: number }
  | { status: "translating" };

export async function translateToEnglish(
  text: string,
  language: string | undefined,
  onProgress: (progress: TranslateProgress) => void,
): Promise<string> {
  const code = language?.split("-")[0] ?? "en";

  if (code === "en" || !MODELS[code]) return text;

  const engine = await loadEngine(code, onProgress);

  onProgress({ status: "translating" });

  const output = await engine(text, { max_new_tokens: 256 });
  const first = Array.isArray(output) ? output[0] : output;

  return first?.translation_text?.trim() || text;
}

function loadEngine(
  code: string,
  onProgress: (progress: TranslateProgress) => void,
): Promise<TranslationPipeline> {
  let engine = engines.get(code);

  if (!engine) {
    engine = (async () => {
      const { env, pipeline } = await import("@huggingface/transformers");

      env.allowLocalModels = false;
      env.useBrowserCache = true;

      const wasm = env.backends.onnx.wasm;

      if (wasm) {
        wasm.numThreads = 1;
        wasm.wasmPaths = {
          mjs: chrome.runtime.getURL(`${WASM_BASE}.mjs`),
          wasm: chrome.runtime.getURL(`${WASM_BASE}.wasm`),
        };
      }

      try {
        return await pipeline("translation", MODELS[code]!, {
          device: "wasm",
          dtype: "q8",
          progress_callback: (info) =>
            onProgress({
              status: "download",
              progress: "progress" in info ? info.progress : undefined,
            }),
        });
      } catch (error) {
        engines.delete(code);
        throw error;
      }
    })();

    engines.set(code, engine);
  }

  return engine;
}
