# Bhasha-Form — step-by-step development guide

This is the build order. Do one step at a time and finish its checklist before
moving on. `Bhasha-Form_Project_Overview.md` is the product contract; this file
is only the implementation sequence.

## Non-negotiable rules

1. Audio, transcripts, form values and conversation text stay on the device.
2. No hosted AI APIs. Model files may be downloaded as data; remote code may not run.
3. No fixed per-website JSON templates. Forms are read from the live DOM.
4. The user confirms answers. The extension never submits a form by itself.
5. Bengali, Hindi and English are the first languages.

## Current state (when this guide was written)

- Done: extension foundation, floating panel, mic permission + capture,
  background routing, offscreen recording, Whisper ASR pipeline, transcript
  correction, and a working form scanner with a visible field list.
- Pending manual check: dictation accuracy/stability in Chrome (Step 1).
- Missing: TTS, conversation engine, controlled filling, privacy verification.

---

## Step 0 — Setup and baseline verification

**Goal:** a working dev loop before changing more code.

1. `npm install`
2. `npm run compile` — fix any TypeScript errors.
3. `npm test` — run the scanner unit tests.
4. `npm run build` — confirm the MV3 build succeeds.
5. `npm run dev`, then load `.output/chrome-mv3-dev` as an unpacked extension in Chrome.
5. Open any simple HTML form page and confirm the launcher appears.

**Done when:** compile + build pass and the panel opens/closes on a normal page.

---

## Step 1 — Finish local dictation (in progress)

**Files:** `entrypoints/offscreen/asr.ts`, `entrypoints/offscreen/main.ts`,
`entrypoints/content.ts`, `entrypoints/background.ts`.

The pipeline already uses `onnx-community/whisper-base` (q8, WASM) through
`@huggingface/transformers`. Language codes passed from the selector — `bn`,
`hi`, `en` — are valid Whisper codes in this library version, so no mapping
change is needed.

To finish this step:

1. Verify the correction flow: speak, stop, edit the transcript in the panel,
   press **Use this text** (or Enter). The confirmation text must show the
   corrected value, not the raw recognition.
2. Check empty and error cases: silence, denied mic, closed tab, model download
   failure. The panel must stay usable and never show a stale editor.
3. Say short answers in Bengali, Hindi and English. Record which language
   setting produced which transcript. If accuracy is poor, try a different
   local Whisper checkpoint or `dtype` before changing the pipeline.
4. Check timing and memory on the target laptop. If q8 WASM is too slow, try a
   smaller checkpoint; do not switch to a cloud API.
5. Watch DevTools → Network during a full dictation. Only the model/data
   download from the Hub is acceptable. No audio or text may be uploaded.

**Done when:** all three languages produce editable local transcripts, error
states work, and the network check passes.

---

## Step 2 — Add local text-to-speech

**Goal:** the assistant can speak its replies. This is where Verba belongs, if
it becomes available under a license you can ship.

**Prerequisites before writing code:**

- Obtain licensed, downloadable model files (Verba's four ONNX graphs plus its
  text-normalization/phoneme assets, or another Indic TTS with clear rights).
- Confirm the runtime: the repo already bundles `onnxruntime-web` WASM via
  `wxt.config.ts`, so no new runtime dependency is required for ONNX models.
- Reject any integration that sends the assistant's text to a hosted demo.

**Build order:**

1. Create `entrypoints/offscreen/tts.ts`: load the model once, expose
   `speak(text, language) -> Promise<void>`, and support stop/cancel.
2. In `entrypoints/offscreen/main.ts`, handle `speak` and `stop-speech`
   messages from the background without blocking recording messages.
3. In `entrypoints/background.ts`, forward those messages between the form tab
   and the offscreen document, using the same `source: "offscreen"` routing as ASR.
4. In `entrypoints/content.ts`, add a Speak/Stop control and call TTS when a
   new assistant reply appears.
5. Verify pronunciation in Bengali, Hindi and English by ear. Add stop/repeat
   controls and make sure playback stops when the panel closes or the tab changes.

**Done when:** replies are spoken locally, stop/repeat work, and the network
check from Step 1 still passes with TTS running.

---

## Step 3 — Form scanner (implemented)

**Goal:** understand the current page without any per-site template.

Implemented in `src/form-scanner.ts` and wired to the **Find form fields**
button in the assistant panel. It extracts type, label, id/name, required flag,
`aria-describedby` text, select/radio options and `aria-invalid` state. It
ignores hidden inputs, buttons and general page text. Unit tests live in
`src/form-scanner.test.ts` and run with `npm test`.

Still to verify:

1. Open three unrelated forms and click **Find form fields** on each.
2. Confirm the list matches the visible fields and required markers.
3. Add support for custom controls only if a test page actually needs them.

**Done when:** the scanner lists fields correctly on all test pages and no
unrelated page content is read.

---

## Step 4 — Conversation manager

**Goal:** turn field metadata plus the user's answer into the next question.

1. Create `src/conversation.ts`. Keep only the current field, the last answer
   and a short clarification state in memory.
2. Start with simple rule-based prompts for common fields. Add a local LLM
   (e.g. WebLLM) only after the flow is reliable and only if it still runs
   locally.
3. Cover: explain field, ask for answer, ask for clarification, confirm
   important values, handle a correction, repeat the last explanation.
4. Never invent a value. If information is missing, ask.

**Done when:** the assistant can guide a user through a test form using
spoken/local replies and simple follow-ups.

---

## Step 5 — Controlled form filling

**Goal:** write confirmed answers to the page, deterministically.

1. Add a confirmation step in `entrypoints/content.ts` showing the field label
   and the interpreted answer before anything is written.
2. Add `src/form-filler.ts`: set the value on the correct control and dispatch
   the appropriate `input`/`change` events. No model output may touch the DOM
   directly.
3. Read the value back after filling and tell the user what was entered.
4. Add previous/next field navigation, correction of an already-filled field,
   and a plain-language explanation of validation errors.
5. Keep final submission behind an explicit user action. Prefer leaving the
   submit button to the user entirely.

**Done when:** a sample form can be completed field by field with confirmation
and no silent writes.

---

## Step 6 — Privacy, reliability and documentation

**Goal:** prove the privacy promise instead of claiming it.

1. Extend the existing `npm test` suite (scanner tests already exist) to cover
   filler and conversation rules. Use Node's built-in test runner; do not add
   another framework.
2. Repeat the DevTools Network audit with ASR, TTS and filling all active.
3. Inspect extension storage and console logs for retained personal data.
4. Test permission denial, microphone unplug, tab close mid-recording, slow
   devices and low memory.
5. Replace the template `README.md` with setup, supported languages, supported
   form controls, limitations and a user-facing privacy explanation.

**Done when:** all checks pass and the documented limits match reality.

---

## Keeping the codebase graph updated

Graphify is installed locally. After meaningful source changes, refresh the
code-only graph (no API key needed):

```
graphify . --code-only --no-dedup --update
```

If the graph is missing or stale, rebuild it with:

```
graphify . --code-only --no-dedup --no-viz
```

Outputs are in `graphify-out/` and are gitignored. `--no-dedup` is required on
this machine because the NumPy dependency is blocked by an application policy.

---

## Definition of done for v1

A user can open a normal English/Bengali/Hindi form, choose a language, speak
an answer, see and correct the transcript, hear the assistant locally, confirm
the value, and see it filled into the right field — with no personal data sent
to any external AI service and no automatic submission.
