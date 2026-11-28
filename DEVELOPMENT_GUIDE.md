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

- Done: extension foundation, floating panel with automatic first-field
  dictation, mic permission + capture, background routing, offscreen recording,
  Whisper ASR, transcript correction, local-voice TTS, local Indic→English
  translation in the offscreen page, rule-based field questions/answer parsing,
  deterministic filling with tests, and a form scanner.
- Pending manual check: end-to-end Chrome run (dictation, local voices, model
  downloads, translation quality, fill) on a real form.
- Missing: website playground, privacy evidence, licensed TTS weights if
  system voices are unavailable.

---

## Step 0 — Setup and baseline verification

**Goal:** a working dev loop before changing more code.

1. `npm install`
2. `npm run compile` — fix any TypeScript errors.
3. `npm test` — run the scanner unit tests.
4. `npm run build` — confirm the MV3 build succeeds.
5. `npm run dev`, then load `.output/chrome-mv3-dev` as an unpacked extension in Chrome.
6. Open any simple HTML form page and confirm the launcher appears.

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

## Step 2 — Local text-to-speech (implemented)

**Goal:** the assistant speaks each field question locally.

`src/tts.ts` uses only voices the OS reports with `localService === true`. It
cancels speech when a new question starts or the panel closes. Verba and other
model-based TTS remain blocked until licensed, locally runnable weights exist;
no hosted demo is used.

Still to verify:

1. Confirm Bengali, Hindi and English voices exist on the target machine.
2. Add stop/repeat controls only if the demo needs them.

**Done when:** field questions are spoken by local voices and the network check
from Step 1 still passes with TTS running.

---

## Step 3 — Form scanner (implemented)

**Goal:** understand the current page without any per-site template.

Implemented in `src/form-scanner.ts` and wired to the **Read next field**
button; opening the panel also dictates the first field. It extracts type,
label, id/name, required flag, `aria-describedby` text, select/radio options and
`aria-invalid` state. It ignores hidden inputs, buttons and general page text.
Unit tests live in `src/form-scanner.test.ts` and run with `npm test`.

Still to verify:

1. Open three unrelated forms and click **Read next field** on each.
2. Confirm the list matches the visible fields and required markers.
3. Add support for custom controls only if a test page actually needs them.

**Done when:** the scanner lists fields correctly on all test pages and no
unrelated page content is read.

---

## Step 4 — Conversation rules (implemented)

**Goal:** turn field metadata plus the user's answer into the next question.

`src/localize.ts` builds Bengali/Hindi/English questions from common field
labels. `src/answer.ts` strips lead-ins and matches translated prose to
select/radio options. No WebLLM is used.

Still to verify:

1. Add translations for field labels that are not in the small dictionary.
2. Add a repeat-last-question control only if the demo needs it.

**Done when:** the assistant can dictate each test-form field and turn a
corrected Indic answer into the English value for that field.

---

## Step 5 — Controlled form filling (implemented)

**Goal:** write confirmed answers to the page, deterministically.

`src/form-filler.ts` sets the value on the correct control and dispatches
`input`/`change` events; no model output touches the DOM directly. The user
confirms the transcript with **Use this text** before any write. The extension
never submits a form. Tests live in `src/answer.test.ts`.

Still to verify:

1. Read the value back after filling on a real site.
2. Add previous/next navigation and validation-error explanations only if the
   demo needs them.

**Done when:** a sample form can be completed field by field with confirmation
and no silent writes.

---

## Step 6 — Privacy, reliability and documentation

**Goal:** prove the privacy promise instead of claiming it.

1. Extend the existing `npm test` suite (scanner tests already exist) to cover
   filler and conversation rules. Use Node's built-in test runner; do not add
   another framework.
2. Repeat the DevTools Network audit with ASR, translation, TTS and filling all active.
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

A user can open a normal English/Bengali/Hindi form, choose a language, hear
the field dictated locally, speak an answer, see and correct the transcript,
watch it converted locally to English, confirm the value, and see it filled into
the right field — with no personal data sent to any external AI service and no
automatic submission.
