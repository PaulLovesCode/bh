import { toFieldValue } from "../src/answer";
import { fillField } from "../src/form-filler";
import { localizeQuestion } from "../src/localize";
import type { FormField } from "../src/form-scanner";
import { scanForm } from "../src/form-scanner";
import { speak, stopSpeaking } from "../src/tts";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_idle",

  main() {
    // Prevent duplicate assistant instances.
    if (document.getElementById("bhasha-form-host")) return;

    const host = document.createElement("div");
    host.id = "bhasha-form-host";

    const shadow = host.attachShadow({ mode: "open" });

    shadow.innerHTML = `
      <style>
        * {
          box-sizing: border-box;
          font-family: Arial, Helvetica, sans-serif;
        }

        .launcher {
          position: fixed;
          right: 24px;
          bottom: 24px;
          width: 58px;
          height: 58px;
          border: none;
          border-radius: 50%;
          background: #252520;
          color: white;
          cursor: pointer;
          font-size: 23px;
          box-shadow: 0 4px 20px rgba(0,0,0,.2);
          z-index: 999999;
          transition: transform .15s ease;
        }

        .launcher:hover {
          transform: scale(1.06);
        }

        .panel {
          position: fixed;
          right: 24px;
          bottom: 94px;
          width: 350px;
          max-height: 520px;
          background: #faf9f6;
          color: #252520;
          border: 1px solid #e8e5de;
          border-radius: 17px;
          box-shadow: 0 12px 45px rgba(0,0,0,.2);
          overflow: hidden;
          z-index: 999999;
          display: none;
        }

        .panel.open {
          display: block;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 17px;
          border-bottom: 1px solid #e8e5de;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #252520;
          color: white;
          font-weight: bold;
          font-size: 19px;
        }

        .brand-name {
          font-size: 15px;
          font-weight: 700;
        }

        .subtitle {
          margin-top: 3px;
          color: #89867d;
          font-size: 8px;
          letter-spacing: 1.2px;
        }

        .close {
          border: none;
          background: transparent;
          color: #777;
          font-size: 22px;
          cursor: pointer;
        }

        .content {
          padding: 20px;
        }

        .greeting {
          font-size: 21px;
          line-height: 1.35;
          font-weight: 650;
          letter-spacing: -.5px;
        }

        .description {
          color: #77746c;
          font-size: 12px;
          line-height: 1.7;
          margin-top: 9px;
        }

        .language {
          width: 100%;
          margin-top: 19px;
          padding: 11px;
          border: 1px solid #e8e5de;
          border-radius: 8px;
          background: #fff;
          color: #252520;
          font-size: 12px;
        }

        .conversation {
          min-height: 95px;
          margin-top: 17px;
          padding: 14px;
          border-radius: 11px;
          background: #f0eee8;
        }

        .assistant-label {
          font-size: 9px;
          color: #89867d;
          letter-spacing: 1px;
          font-weight: bold;
        }

        .message {
          margin-top: 9px;
          font-size: 12px;
          line-height: 1.7;
        }

        .transcript-editor {
          display: none;
          margin-top: 12px;
        }

        .transcript-editor.visible {
          display: block;
        }

        .transcript-editor input {
          width: 100%;
          padding: 10px;
          border: 1px solid #e8e5de;
          border-radius: 8px;
          background: #fff;
          color: #252520;
          font-size: 12px;
        }

        .transcript-editor button {
          width: 100%;
          margin-top: 8px;
          padding: 9px;
          border: 1px solid #252520;
          border-radius: 8px;
          background: transparent;
          color: #252520;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .scan-button {
          width: 100%;
          margin-top: 12px;
          padding: 9px;
          border: 1px solid #e8e5de;
          border-radius: 8px;
          background: #fff;
          color: #252520;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .fields {
          display: none;
          margin-top: 10px;
          padding: 10px;
          border-radius: 9px;
          background: #f0eee8;
          color: #77746c;
          font-size: 11px;
          line-height: 1.6;
          white-space: pre-line;
        }

        .fields.visible {
          display: block;
        }

        .voice-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          margin-top: 16px;
          padding: 14px;
          border: none;
          border-radius: 10px;
          background: #252520;
          color: white;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background .2s ease;
        }

        .voice-button:disabled {
          opacity: .7;
          cursor: default;
        }

        .voice-button.recording {
          background: #80694a;
          animation: pulse 1.8s ease-in-out infinite;
        }

        .level {
          height: 4px;
          margin-top: 10px;
          border-radius: 2px;
          background: #e8e5de;
          overflow: hidden;
        }

        .level-fill {
          width: 0;
          height: 100%;
          border-radius: 2px;
          background: #80694a;
          transition: width .15s linear;
        }

        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(128,105,74,.25);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(128,105,74,0);
          }
        }

        .privacy {
          margin-top: 14px;
          text-align: center;
          color: #89867d;
          font-size: 9px;
        }

        .privacy span {
          color: #66886b;
          font-weight: bold;
        }

        .footer {
          padding: 12px;
          text-align: center;
          border-top: 1px solid #e8e5de;
          color: #aaa69c;
          font-size: 9px;
          letter-spacing: .6px;
        }

        @media (max-width: 420px) {
          .panel {
            right: 12px;
            width: min(350px, calc(100vw - 24px));
          }

          .launcher {
            right: 15px;
            bottom: 15px;
          }
        }
      </style>

      <button class="launcher" aria-label="Open Bhasha-Form">
        <span>ब</span>
      </button>

      <section class="panel" aria-label="Bhasha-Form assistant">
        <header class="header">
          <div class="brand">
            <div class="logo">B</div>
            <div>
              <div class="brand-name">Bhasha—Form</div>
              <div class="subtitle">YOUR DIGITAL ASSISTANT</div>
            </div>
          </div>
          <button class="close" aria-label="Close assistant">×</button>
        </header>

        <div class="content">
          <div class="greeting">Hello! I'm here to help.</div>

          <div class="description">
            I'll guide you through this form, explain confusing
            questions and help you enter your information.
            You can speak to me naturally.
          </div>

          <select class="language" aria-label="Choose your language">
            <option value="bn-IN">বাংলা · Bengali</option>
            <option value="hi-IN">हिन्दी · Hindi</option>
            <option value="en-IN">English</option>
          </select>

          <div class="conversation">
            <div class="assistant-label">BHASHA-FORM ASSISTANT</div>
            <div class="message">
              I'm ready to guide you. Let's complete this form together.
            </div>
            <div class="transcript-editor">
              <input class="transcript-input" aria-label="Correct what you said" />
              <button class="confirm-transcript" type="button">Use this text</button>
            </div>
          </div>

          <button class="voice-button">
            <span>🎙</span>
            Start Speaking
          </button>

          <div class="level" hidden aria-hidden="true">
            <div class="level-fill"></div>
          </div>

          <button class="scan-button" type="button">Read next field</button>
          <div class="fields" aria-live="polite"></div>

          <div class="privacy">
            <span>●</span> Personal information stays on your device
          </div>
        </div>

        <footer class="footer">
          BHASHA-FORM · MADE FOR EVERYONE
        </footer>
      </section>
    `;

    (document.body ?? document.documentElement).appendChild(host);

    const launcher = shadow.querySelector<HTMLButtonElement>(".launcher");
    const panel = shadow.querySelector<HTMLElement>(".panel");
    const closeButton = shadow.querySelector<HTMLButtonElement>(".close");
    const voiceButton = shadow.querySelector<HTMLButtonElement>(".voice-button");
    const messageElement = shadow.querySelector<HTMLElement>(".message");
    const levelBar = shadow.querySelector<HTMLElement>(".level");
    const levelFill = shadow.querySelector<HTMLElement>(".level-fill");
    const languageSelect = shadow.querySelector<HTMLSelectElement>(".language");
    const transcriptEditor = shadow.querySelector<HTMLElement>(".transcript-editor");
    const transcriptInput = shadow.querySelector<HTMLInputElement>(".transcript-input");
    const confirmTranscript = shadow.querySelector<HTMLButtonElement>(".confirm-transcript");
    const scanButton = shadow.querySelector<HTMLButtonElement>(".scan-button");
    const fieldsElement = shadow.querySelector<HTMLElement>(".fields");

    let isRecording = false;
    let translationActive = false;
    let fields: FormField[] = [];
    let activeField: FormField | null = null;

    function selectedLanguage(): string {
      return languageSelect?.value ?? "bn-IN";
    }

    function readNextField() {
      if (!fields.length) fields = scanForm(document);

      if (!fields.length) {
        if (messageElement) messageElement.textContent = "No form fields found on this page.";
        return;
      }

      activeField = fields.shift() ?? null;

      if (!activeField || !messageElement) return;

      const question = localizeQuestion(activeField, selectedLanguage());

      messageElement.textContent = question;

      if (!speak(question, selectedLanguage())) {
        messageElement.textContent = `${question} (No local voice available.)`;
      }
    }

    function hideTranscriptEditor() {
      transcriptEditor?.classList.remove("visible");
    }

    function showTranscriptEditor(text: string) {
      if (!transcriptInput) return;

      transcriptInput.value = text;
      transcriptEditor?.classList.add("visible");
    }

    function setRecording(recording: boolean) {
      isRecording = recording;

      if (recording) hideTranscriptEditor();
      if (levelBar) levelBar.hidden = !recording;
      if (levelFill && !recording) levelFill.style.width = "0";

      if (!voiceButton) return;

      voiceButton.textContent = recording
        ? "⏹ Stop Speaking"
        : "🎙 Start Speaking";
      voiceButton.classList.toggle("recording", recording);
    }

    launcher?.addEventListener("click", () => {
      const opening = !panel?.classList.contains("open");

      panel?.classList.toggle("open");

      if (opening) {
        readNextField();
      } else {
        stopSpeaking();
      }
    });

    closeButton?.addEventListener("click", () => {
      panel?.classList.remove("open");
      stopSpeaking();

      if (isRecording) {
        void stopRecording();
      }
    });

    voiceButton?.addEventListener("click", () => {
      if (isRecording) {
        void stopRecording();
      } else {
        void startRecording();
      }
    });

    confirmTranscript?.addEventListener("click", () => {
      const corrected = transcriptInput?.value.trim();

      if (!corrected || !messageElement) return;

      void completeAnswer(corrected);
    });

    async function completeAnswer(corrected: string) {
      if (!messageElement) return;

      hideTranscriptEditor();
      translationActive = true;
      messageElement.textContent = "Converting your answer to English on this device…";

      try {
        const response = await chrome.runtime.sendMessage({
          target: "background",
          action: "translate",
          text: corrected,
          language: selectedLanguage(),
        });

        if (!response?.success || typeof response.text !== "string") {
          throw new Error(response?.error ?? "Translation failed.");
        }

        const value = toFieldValue(response.text, activeField);

        if (!activeField) {
          messageElement.textContent = `English: ${value}. Read a field first.`;
          return;
        }

        const filled = fillField(activeField, value);

        messageElement.textContent = filled
          ? `Filled “${value}” in ${activeField.label || activeField.name}.`
          : `English: ${value}. This field could not be filled automatically.`;

        activeField = null;
        fieldsElement?.classList.remove("visible");
      } catch (error) {
        messageElement.textContent = `Could not convert the answer: ${error instanceof Error ? error.message : String(error)}`;
      } finally {
        translationActive = false;
      }
    }

    transcriptInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        confirmTranscript?.click();
      }
    });

    scanButton?.addEventListener("click", () => {
      if (!fields.length) {
        fields = scanForm(document);

        if (fieldsElement) {
          fieldsElement.classList.add("visible");
          fieldsElement.textContent = fields.length
            ? fields
                .map(
                  (field, index) =>
                    `${index + 1}. ${field.label || field.name || field.type}${field.required ? " (required)" : ""}`,
                )
                .join("\n")
            : "No form fields found on this page.";
        }
      }

      readNextField();
    });

    async function startRecording() {
      if (!voiceButton || !messageElement) return;

      voiceButton.disabled = true;
      stopSpeaking();
      hideTranscriptEditor();
      messageElement.textContent = "Starting the microphone...";

      try {
        const response = await chrome.runtime.sendMessage({
          target: "background",
          action: "start-recording",
        });

        if (response?.success) {
          setRecording(true);
          messageElement.textContent =
            "Microphone is active. Your audio stays in this browser.";
        } else if (response?.needsPermission) {
          messageElement.textContent =
            "A new tab opened. Allow microphone access there to start speaking.";
        } else {
          messageElement.textContent =
            response?.error ?? "Could not start recording.";
        }
      } catch (error) {
        console.error("[Bhasha-Form] Recording start error:", error);
        messageElement.textContent = chrome.runtime?.id
          ? "Could not start recording. Please reload the page."
          : "Bhasha-Form was updated. Please refresh this page to continue.";
      } finally {
        voiceButton.disabled = false;
      }
    }

    async function stopRecording() {
      if (!voiceButton || !messageElement) return;

      voiceButton.disabled = true;
      setRecording(false);
      messageElement.textContent = "Transcribing on your device…";

      try {
        const response = await chrome.runtime.sendMessage({
          target: "background",
          action: "stop-recording",
          language: languageSelect?.value.split("-")[0],
        });

        if (!response?.success) {
          messageElement.textContent =
            response?.error ?? "Could not stop recording.";
        }
      } catch (error) {
        console.error("[Bhasha-Form] Recording stop error:", error);
        messageElement.textContent = chrome.runtime?.id
          ? "Could not stop recording."
          : "Bhasha-Form was updated. Please refresh this page to continue.";
      } finally {
        voiceButton.disabled = false;
      }
    }

    chrome.runtime.onMessage.addListener((message) => {
      if (message.source !== "background" || !messageElement) return;

      // Live microphone level while recording.
      if (message.action === "audio-level") {
        if (levelFill) {
          levelFill.style.width = `${Math.round((message.level ?? 0) * 100)}%`;
        }

        return;
      }

      // Sent by the background after the user grants microphone access.
      if (message.action === "recording-start-result") {
        setRecording(message.success === true);
        hideTranscriptEditor();

        messageElement.textContent = message.success
          ? "Microphone is active. Your audio stays in this browser."
          : message.error ?? "Could not start recording.";
      }

      if (message.action === "recording-complete") {
        setRecording(false);
        hideTranscriptEditor();
        messageElement.textContent = message.audioSizeBytes
          ? `Voice captured (${Math.round(message.audioSizeBytes / 1024)} KB). Transcribing on your device…`
          : "Transcribing on your device…";
      }

      // Local translation model download and inference in the offscreen page.
      if (message.action === "translate-progress" && translationActive) {
        if (message.status === "download") {
          messageElement.textContent =
            typeof message.progress === "number"
              ? `Preparing translation… ${Math.round(message.progress)}%`
              : "Preparing translation…";
        } else {
          messageElement.textContent = "Translating on your device…";
        }

        return;
      }

      // Local model download, then the inference itself.
      if (message.action === "asr-progress") {
        hideTranscriptEditor();

        if (message.status === "download") {
          messageElement.textContent =
            typeof message.progress === "number"
              ? `Preparing the speech model… ${Math.round(message.progress)}%`
              : "Preparing the speech model…";
        } else {
          messageElement.textContent = "Transcribing on your device…";
        }
      }

      if (message.action === "transcript") {
        if (message.text) {
          messageElement.textContent = message.text;
          showTranscriptEditor(message.text);
        } else {
          hideTranscriptEditor();
          messageElement.textContent = "I couldn't hear anything. Please try again.";
        }
      }

      if (message.action === "transcript-error") {
        hideTranscriptEditor();
        messageElement.textContent = `Could not transcribe the audio: ${message.error}`;
      }
    });
  },
});
