import type { AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

const MODEL_ID = "onnx-community/whisper-base";
const WASM_BASE = "/ort/ort-wasm-simd-threaded.asyncify";

export type AsrProgress =
  | { status: "download"; progress?: number }
  | { status: "transcribing" };

let enginePromise: Promise<AutomaticSpeechRecognitionPipeline> | null = null;

function loadEngine(
  onProgress: (progress: AsrProgress) => void,
): Promise<AutomaticSpeechRecognitionPipeline> {
  enginePromise ??= (async () => {
    const { env, pipeline } = await import("@huggingface/transformers");

    // Everything the model needs ships with the extension or is fetched as
    // data from the Hub; no remote code is ever executed.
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
      return await pipeline("automatic-speech-recognition", MODEL_ID, {
        device: "wasm",
        dtype: "q8",
        progress_callback: (info) =>
          onProgress({
            status: "download",
            progress: "progress" in info ? info.progress : undefined,
          }),
      });
    } catch (error) {
      // Let the next attempt retry the download instead of caching the failure.
      enginePromise = null;
      throw error;
    }
  })();

  return enginePromise;
}

export async function transcribe(
  audio: Blob,
  language: string | undefined,
  onProgress: (progress: AsrProgress) => void,
): Promise<string> {
  const engine = await loadEngine(onProgress);

  onProgress({ status: "transcribing" });

  const output = await engine(await toMono16k(audio), {
    language: language || undefined,
    task: "transcribe",
    chunk_length_s: 30,
    stride_length_s: 5,
  });

  const text = (Array.isArray(output) ? output : [output])
    .map((part) => part.text)
    .join(" ");

  return text.trim();
}

// Whisper wants 16 kHz mono floats. Asking Chrome to decode at 16 kHz does the
// resampling for us, so only the channel mix is left.
async function toMono16k(blob: Blob): Promise<Float32Array> {
  const context = new AudioContext({ sampleRate: 16000 });

  try {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    const channels = buffer.numberOfChannels;

    if (channels === 1) return buffer.getChannelData(0).slice();

    const mono = new Float32Array(buffer.length);

    for (let channel = 0; channel < channels; channel += 1) {
      const samples = buffer.getChannelData(channel);

      for (let i = 0; i < mono.length; i += 1) {
        mono[i] = mono[i]! + samples[i]! / channels;
      }
    }

    return mono;
  } finally {
    void context.close().catch(() => {});
  }
}
