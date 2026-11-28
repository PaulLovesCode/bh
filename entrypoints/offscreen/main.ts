import { translateToEnglish } from "../../src/translate";
import { transcribe } from "./asr";

interface OffscreenMessage {
  target: "offscreen";
  action: "start-recording" | "stop-recording" | "release-tab" | "translate";
  tabId?: number;
  language?: string;
  text?: string;
}

interface RecordingResponse {
  success: boolean;
  error?: string;
  permissionDenied?: boolean;
}

interface TranslateResponse {
  success: boolean;
  text?: string;
  error?: string;
}

type OffscreenResponse = RecordingResponse | TranslateResponse;

let mediaStream: MediaStream | null = null;
let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let recordingTabId: number | null = null;
let levelTimer: number | null = null;
let audioContext: AudioContext | null = null;
let transcribeOnStop = false;
let transcriptionLanguage: string | undefined;

chrome.runtime.onMessage.addListener(
  (
    message: OffscreenMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: OffscreenResponse) => void,
  ) => {
    if (message.target !== "offscreen") return;

    if (message.action === "start-recording") {
      startRecording(message.tabId).then(sendResponse);
      return true;
    }

    if (message.action === "stop-recording") {
      transcribeOnStop = true;
      transcriptionLanguage = message.language;
      stopRecording().then(sendResponse);
      return true;
    }

    if (message.action === "translate") {
      const text = message.text?.trim();

      if (!text) {
        sendResponse({ success: false, error: "No answer to translate." });
        return;
      }

      void (async () => {
        try {
          const translated = await translateToEnglish(
            text,
            message.language,
            (progress) => {
              if (typeof message.tabId !== "number" || !Number.isSafeInteger(message.tabId)) return;

              void chrome.runtime.sendMessage({
                source: "offscreen",
                action: "translate-progress",
                tabId: message.tabId,
                status: progress.status,
                progress: progress.status === "download" ? progress.progress : undefined,
              }).catch(() => {
                // The form tab may have been closed.
              });
            },
          );

          sendResponse({ success: true, text: translated });
        } catch (error) {
          sendResponse({
            success: false,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      })();

      return true;
    }

    if (message.action === "release-tab") {
      if (message.tabId === recordingTabId) {
        stopRecording().then(sendResponse);
        return true;
      }

      sendResponse({ success: true });
      return;
    }
  },
);

async function startRecording(
  tabId?: number,
): Promise<RecordingResponse> {
  if (!Number.isSafeInteger(tabId) || tabId == null || tabId < 0) {
    return {
      success: false,
      error: "Invalid requesting tab.",
    };
  }

  if (mediaRecorder?.state === "recording") {
    // Repeating the request from the same tab is not an error.
    if (recordingTabId === tabId) return { success: true };

    await stopRecording();
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    // Keep the stream reachable so a failure below still releases the mic.
    mediaStream = stream;

    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    );

    mediaRecorder = recorder;
    audioChunks = [];
    recordingTabId = tabId;

    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    });

    recorder.addEventListener("stop", () => {
      const completedTabId = recordingTabId;
      const shouldTranscribe = transcribeOnStop && completedTabId != null;
      const language = transcriptionLanguage;

      transcribeOnStop = false;
      transcriptionLanguage = undefined;

      const audioBlob = new Blob(audioChunks, {
        type: recorder.mimeType || "audio/webm",
      });

      if (completedTabId != null) {
        chrome.runtime.sendMessage({
          source: "offscreen",
          action: "recording-complete",
          tabId: completedTabId,
          audioSizeBytes: audioBlob.size,
        });
      }

      stream.getTracks().forEach((track) => track.stop());
      stopLevelMeter();

      if (mediaRecorder === recorder) {
        mediaRecorder = null;
        mediaStream = null;
        audioChunks = [];
        recordingTabId = null;
      }

      if (shouldTranscribe) {
        void transcribeAudio(audioBlob, language, completedTabId);
      }
    });

    recorder.start(250);

    // The meter is cosmetic: never let it break recording.
    try {
      startLevelMeter(stream, tabId);
    } catch (error) {
      console.warn("[Bhasha-Form] Mic level meter unavailable:", error);
    }

    return { success: true };
  } catch (error) {
    mediaStream?.getTracks().forEach((track) => track.stop());
    stopLevelMeter();

    mediaStream = null;
    mediaRecorder = null;
    audioChunks = [];
    recordingTabId = null;

    const detail =
      error instanceof DOMException
        ? `${error.name}: ${error.message}`
        : String(error);

    return {
      success: false,
      error: detail,
      permissionDenied:
        error instanceof DOMException &&
        (error.name === "NotAllowedError" ||
          error.name === "SecurityError"),
    };
  }
}

async function stopRecording(): Promise<RecordingResponse> {
  const recorder = mediaRecorder;

  if (!recorder || recorder.state !== "recording") {
    transcribeOnStop = false;
    transcriptionLanguage = undefined;
    return { success: true };
  }

  try {
    await new Promise<void>((resolve) => {
      recorder.addEventListener("stop", () => resolve(), {
        once: true,
      });

      recorder.stop();
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: String(error),
    };
  }
}

async function transcribeAudio(
  audio: Blob,
  language: string | undefined,
  tabId: number,
) {
  const post = (message: object) => {
    chrome.runtime.sendMessage({
      source: "offscreen",
      tabId,
      ...message,
    }).catch(() => {
      // The form tab may have been closed.
    });
  };

  if (audio.size === 0) {
    post({ action: "transcript-error", error: "No audio was recorded." });
    return;
  }

  try {
    const text = await transcribe(audio, language, (progress) => {
      post({ action: "asr-progress", ...progress });
    });

    post({ action: "transcript", text });
  } catch (error) {
    console.error("[Bhasha-Form] Transcription failed:", error);

    post({
      action: "transcript-error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

function startLevelMeter(stream: MediaStream, tabId: number) {
  const context = new AudioContext();
  audioContext = context;
  void context.resume().catch(() => {});

  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);

  const samples = new Uint8Array(analyser.fftSize);

  levelTimer = window.setInterval(() => {
    analyser.getByteTimeDomainData(samples);

    let sum = 0;
    for (const sample of samples) {
      const value = (sample - 128) / 128;
      sum += value * value;
    }

    chrome.runtime.sendMessage({
      source: "offscreen",
      action: "audio-level",
      tabId,
      level: Math.min(1, Math.sqrt(sum / samples.length) * 5),
    });
  }, 200);
}

function stopLevelMeter() {
  if (levelTimer != null) window.clearInterval(levelTimer);
  levelTimer = null;

  if (audioContext) void audioContext.close().catch(() => {});
  audioContext = null;
}

function pickMimeType(): string {
  const preferredTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg",
  ];

  for (const mimeType of preferredTypes) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }

  return "";
}
