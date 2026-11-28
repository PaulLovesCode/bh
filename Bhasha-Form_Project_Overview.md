# Bhasha-Form

## Product Vision, Requirements, Architecture and Development Guide

**Project name:** Bhasha-Form\
**Project type:** Privacy-first browser extension and on-page assistant\
**Primary audience:** People who find online forms difficult because of
language, literacy, confidence, accessibility or digital-skills
barriers\
**Initial platform:** Google Chrome / Chromium-based browsers\
**Project status:** Early prototype

---

## 1. What We Are Building

Bhasha-Form is a free, multilingual, voice-first assistant that helps
people understand and complete online forms.

The simplest way to explain the product is:

> **Bhasha-Form is like having a helpful person beside you at a cyber
> café, guiding you through an online form, except the assistant is
> built into your browser and does not charge you for help.**

In a traditional cyber café, a person may help someone understand a
form, ask for the required information, explain unfamiliar terms, enter
answers into the correct fields and help resolve mistakes. Bhasha-Form
aims to provide that kind of guidance through a browser extension.

It should not feel like a conventional chatbot that merely answers
questions. It should act like a patient, conversational form-filling
assistant that understands the page the user is viewing and guides them
through it step by step.

Bhasha-Form does **not** replace government websites, university
portals, banking websites or other form websites. The user opens the
original website in their browser. Bhasha-Form adds an assistance layer
on top of that existing page.

---

## 2. The Problem We Want to Solve

Many people can access the internet but still struggle to complete
online forms independently.

Common difficulties include:

- The form is written in English, but the user is more comfortable
  speaking Bengali or Hindi.
- The user does not understand what a particular field is asking.
- Official terms, abbreviations and instructions are confusing.
- The user is unsure what information belongs in a field.
- The user makes mistakes and does not understand validation messages.
- Typing long answers is difficult or inconvenient.
- The user is afraid of submitting an incorrect application.
- The user has to depend on a cyber café operator, family member or
  another person for assistance.

The problem is not simply that people cannot type. The larger problem is
that many online forms assume users already understand the language,
terminology and process.

Bhasha-Form aims to reduce this dependency by making form completion
conversational.

---

## 3. The Main Product Experience

The assistant should behave like a real human helper: patient, clear,
conversational and proactive.

### Example interaction

Imagine a person opens an online scholarship application written in
English.

1.  The Bhasha-Form assistant appears on the webpage.
2.  The user chooses Bengali, Hindi or English.
3.  The assistant greets the user in the selected language.
4.  The assistant identifies the form fields and understands their
    labels, instructions and input types.
5.  It explains the current field in the user's preferred language.
6.  It asks the user for the required information through speech.
7.  The user answers naturally.
8.  The assistant interprets the answer, handles ordinary speech
    disfluencies and asks a follow-up question if something is unclear.
9.  The assistant confirms important information when necessary.
10. It places the answer into the appropriate field on the webpage.
11. It moves to the next field and repeats the process.
12. If the website shows an error, the assistant explains the error in
    simple language and helps the user correct it.
13. Before a consequential action such as final submission, the
    assistant clearly explains what will happen and leaves the final
    decision to the user.

The assistant should not rush the user. The user must be able to pause,
repeat an explanation, correct an answer, skip a field where the website
permits it, or stop the assistance at any time.

### Important distinction

Bhasha-Form is not just:

- A voice-to-text tool.
- A translation extension.
- A generic chatbot.
- A form autofill tool based only on saved personal information.

It combines page understanding, conversational guidance, speech
interaction and controlled form filling into one experience.

---

## 4. Core Features

### 4.1 Automatic on-page assistant

- The extension detects when the user opens a supported webpage.
- A small floating Bhasha-Form launcher appears on the page.
- Clicking it opens the assistant panel.
- The assistant panel should not unnecessarily interfere with the
  original website.
- The user can close or reopen it whenever needed.
- It must not automatically fill or submit a form without the user's
  interaction and authorization.

### 4.2 Multilingual communication

The initial supported languages are:

- Bengali
- Hindi
- English

Bengali and Hindi are important priorities, while English is also
required because many official forms use English labels and
instructions.

The assistant should be able to:

- Speak to the user in their chosen language.
- Understand the user's spoken answers.
- Explain English form labels in the selected language.
- Preserve names, addresses, numbers and other important values
  accurately.
- Handle a user who naturally mixes languages, where the speech models
  support it.

The language selector should be simple and accessible.

### 4.3 Two-way voice interaction

Voice is a central part of Bhasha-Form, not an optional decoration.

The user should be able to speak naturally rather than type every
answer.

The assistant should:

- Listen when the user activates the microphone.
- Convert speech into text locally.
- Understand the meaning of the answer.
- Ask questions and clarifying questions.
- Speak its responses aloud.
- Allow the user to interrupt, stop or repeat.
- Provide a text alternative for people who cannot or do not want to
  use voice.

The intended experience is a natural conversation, not a rigid sequence
of voice commands.

### 4.4 Form understanding

Bhasha-Form should inspect the currently open webpage and identify
relevant form elements, including:

- Text inputs
- Text areas
- Select/dropdown controls
- Radio buttons
- Checkboxes
- Date fields
- Required fields
- Labels and nearby instructions
- Validation messages

It should use the page's actual structure and visible context to
understand what each field means.

**There must not be a fixed, manually maintained JSON template for every
website or form.** The long-term goal is to understand different forms
dynamically from their webpage structure and context.

The first implementation can support common HTML form controls and
progressively expand to more complex websites.

### 4.5 Conversational field filling

For each field, the assistant should:

1.  Identify what information is required.
2.  Explain the field in simple language.
3.  Ask the user for the answer.
4.  Interpret the response.
5.  Check whether the answer is suitable for the field.
6.  Ask for clarification if necessary.
7.  Fill the correct field.
8.  Tell the user what it has done.

The assistant must not silently invent missing personal information.

For important or ambiguous values, it should confirm the interpreted
answer before filling.

### 4.6 Error explanation and correction

When a website displays a validation error, Bhasha-Form should:

- Detect the relevant error message where possible.
- Explain it in the user's selected language.
- Identify the field that needs attention.
- Explain how to correct the problem.
- Ask the user for a corrected answer if needed.

It should not bypass website validation or attempt to falsify
information.

### 4.7 User control and accessibility

The user must remain in control.

Provide clear controls for:

- Start speaking
- Stop speaking
- Pause the conversation
- Repeat the last explanation
- Correct an answer
- Move to the previous or next field
- Close the assistant

The interface should use simple language, readable text, clear visual
states and minimal clutter.

---

## 5. Privacy Is a Core Requirement

**Bhasha-Form must process personal information locally in the user's
browser or on their device.**

This is one of the most important design decisions in the project.

Online forms may contain sensitive information such as:

- Full name
- Date of birth
- Phone number
- Email address
- Home address
- Educational details
- Identification numbers
- Financial or application-related information

This information must not be sent to an external AI service by
Bhasha-Form.

### What must stay local

The following data must not be transmitted to Bhasha-Form servers or
third-party AI providers:

- Microphone audio
- Speech transcripts
- Form contents
- Personal answers
- Extracted field values
- Conversation history containing personal information
- AI prompts containing information from the form

### No cloud AI APIs

The product must not depend on hosted AI APIs such as OpenAI, Gemini or
Sarvam for processing the user's audio, personal information, form
contents or conversation.

The intended architecture uses locally executed models and browser-side
code.

### What internet access is allowed?

Bhasha-Form does not need to make the user's entire browsing experience
offline.

The user must still be able to:

- Open government and other websites.
- Load online forms.
- Access external links.
- Submit an application to the website they are using.
- Download public model files or extension updates.

The distinction is:

- **Allowed:** The user accesses and submits information to the
  original website they chose to use.
- **Not allowed:** Bhasha-Form sends the user's personal information
  to an external AI provider or its own backend for inference.

### Additional privacy requirements

- No analytics or telemetry that collect form content.
- No recording or storing audio unless a clearly explained feature
  requires it and the user explicitly agrees.
- No unnecessary storage of transcripts or personal answers.
- No hidden transmission of page contents.
- No automatic form submission.
- No unnecessary permissions.
- Explain microphone access clearly.
- Make the privacy behavior understandable to non-technical users.

The privacy promise must be verified through implementation and network
testing. It should not be treated as a marketing claim without evidence.

---

## 6. Proposed Technical Architecture

The project is a browser extension. The extension provides the user
interface and interacts with the webpage. Local models provide speech
and language capabilities.

### High-level architecture

```text
                 USER
                   |
          Speaks / Listens
                   |
                   v
        BHASHA-FORM EXTENSION
                   |
        +----------+-----------+
        |                      |
        v                      v
  Voice Interface        Page Assistant UI
        |                      |
        v                      v
 Local Speech-to-Text    Form/Page Scanner
        |                      |
        v                      v
 Local Conversation      Field Identification
   Intelligence                |
        |                      |
        +----------+-----------+
                   |
                   v
          Field Mapping Logic
                   |
                   v
         User Confirmation
                   |
                   v
          Browser DOM Actions
                   |
                   v
          ORIGINAL WEBSITE
```

All AI inference involving user data should happen locally.

### 6.1 Browser extension framework

**Proposed:** WXT + TypeScript.

Responsibilities:

- Load the extension in Chrome.
- Inject the floating assistant into webpages.
- Manage popup and background functionality.
- Coordinate local modules.
- Handle permissions and extension lifecycle.

### 6.2 User interface

**Proposed:** React for the extension popup and assistant interface,
with a Shadow DOM for the injected on-page UI.

Responsibilities:

- Assistant panel
- Language selection
- Microphone controls
- Conversation display
- Listening and speaking indicators
- Field confirmation and correction controls

The design should remain clean, minimal and accessible.

### 6.3 Local speech recognition

**Candidate:** Sherpa-ONNX with a browser-compatible runtime and
suitable Indic-language models.

Responsibilities:

- Capture audio after user activation.
- Process audio locally.
- Convert Bengali, Hindi and English speech into text.
- Return recognized text to the conversation engine.

AI4Bharat IndicConformer may also be evaluated for Indic speech
recognition.

Model choice must be based on verified browser compatibility, language
support, accuracy, download size and performance.

Do not use the ordinary browser Web Speech Recognition API as the
default solution until its data-processing behavior is verified. Some
implementations may rely on remote services.

### 6.4 Local text-to-speech

**Candidate:** A locally executed TTS model, potentially
Sherpa-ONNX-compatible voices or AI4Bharat Indic-TTS where browser
deployment is practical.

Responsibilities:

- Convert the assistant's response into speech.
- Support Bengali, Hindi and English voices where available.
- Allow the user to stop or repeat spoken output.

Do not assume that system/browser speech synthesis is local. Verify the
actual voice implementation and its data behavior before relying on it
for the privacy promise.

### 6.5 Local conversation intelligence

**Candidate:** WebLLM using WebGPU, or another browser-compatible local
inference runtime.

Responsibilities:

- Understand the user's answer.
- Interpret the meaning of form labels and instructions.
- Decide when clarification is needed.
- Produce simple explanations.
- Keep the conversation relevant to the current field.

A small quantized model may be evaluated first. The target hardware for
initial development includes a Windows laptop with a Ryzen 7 8840HS,
Radeon 780M integrated graphics and 16 GB RAM.

Model performance must be tested on real hardware. A model should not be
selected solely because it runs in a demonstration.

### 6.6 Form scanner and browser interaction

**Proposed:** TypeScript and browser DOM APIs.

Responsibilities:

- Inspect the active webpage.
- Find form controls and their labels.
- Read visible instructions and validation messages.
- Determine field types and required status.
- Map a confirmed answer to the correct control.
- Trigger appropriate input and change events.
- Respect the website's own validation rules.

The scanner should be designed defensively. It must not read unrelated
page content unnecessarily.

---

## 7. Important Technical Design Principles

### Dynamic form understanding

Do not build the product around a database of fixed forms or a fixed
JSON file for each website.

Instead, the extension should inspect the currently open webpage and
use:

- HTML labels
- Input types
- `name`, `id` and relevant attributes
- Nearby descriptive text
- Required indicators
- Accessible names and descriptions
- Page context

The local intelligence layer can use this information to determine what
a field is asking.

### Separate understanding from action

The local AI model should not directly execute arbitrary webpage code.

Use a controlled flow:

1.  The page scanner extracts relevant field metadata.
2.  The local intelligence layer interprets the field.
3.  The assistant asks the user for information.
4.  The user confirms or corrects the answer.
5.  A deterministic form-filling module performs the action.
6.  The extension checks whether the website accepted the value.

This separation improves reliability and safety.

### Never invent answers

If a field requires information the user has not provided, the assistant
must ask.

It should never fabricate:

- Identification numbers
- Dates
- Addresses
- Academic marks
- Income details
- Bank information
- Other personal facts

### Respect the original website

Bhasha-Form assists with the existing form. It should not:

- Bypass authentication.
- Bypass CAPTCHA or security checks.
- Circumvent required website validation.
- Submit an application without the user's approval.
- Change the meaning of the user's answers.

---

## 8. User Interface and Experience Direction

The interface should feel calm, trustworthy and approachable.

### Design principles

- Minimal and uncluttered.
- Warm white or neutral background.
- Dark, readable typography.
- Clear microphone and conversation states.
- Subtle borders and restrained use of color.
- No unnecessary gradients.
- No generic AI-themed decoration.
- Large enough controls for users with limited digital experience.
- Clear privacy messaging.

### Current prototype

The project has already started with:

- A WXT React extension.
- A popup interface.
- Bengali, Hindi and English language selection.
- A floating on-page assistant.
- A Shadow DOM-based interface to reduce styling conflicts with
  websites.
- A launcher button that opens and closes the assistant panel.
- A voice button in the interface.

The current voice button is only a UI element until the microphone and
local speech pipeline are implemented and tested.

---

## 9. Development Roadmap

Development should proceed in small, testable milestones.

### Phase 1 --- Extension foundation

- [x] Create the WXT React project.
- [x] Install dependencies.
- [x] Run the development server.
- [x] Build the extension.
- [x] Load the unpacked extension in Chrome.
- [x] Create the initial popup UI.
- [x] Inject the floating assistant into a webpage.
- [x] Open and close the assistant panel.
- [x] Stabilize the current source code and resolve build errors.

### Phase 2 --- Voice capture

- [x] Design a privacy-conscious microphone capture architecture.
- [x] Request microphone access through an appropriate extension-owned
      context.
- [x] Start and stop microphone capture.
- [x] Show clear listening and recording states.
- [x] Release microphone resources when stopped or when the assistant
      closes.
- [x] Verify that audio is not transmitted or stored.

### Phase 3 --- Local speech recognition

- [ ] Select a browser-compatible local ASR runtime.
- [ ] Evaluate Bengali, Hindi and English models.
- [ ] Load the model locally.
- [ ] Convert captured speech into text.
- [ ] Display the transcript in the assistant.
- [ ] Allow the user to correct recognition mistakes.
- [ ] Test accuracy with different accents and ordinary conversational
      speech.

### Phase 4 --- Local speech generation

- [ ] Select a suitable local TTS runtime and voices.
- [ ] Generate spoken assistant responses.
- [ ] Add stop and repeat controls.
- [ ] Test Bengali, Hindi and English pronunciation.
- [ ] Verify that speech generation does not send text to a cloud
      service.

### Phase 5 --- Form detection

- [ ] Detect common HTML form controls.
- [ ] Identify labels and descriptions.
- [ ] Identify required and optional fields.
- [ ] Detect select, radio and checkbox groups.
- [ ] Read relevant validation messages.
- [ ] Test on multiple unrelated websites.

### Phase 6 --- Local conversation intelligence

- [ ] Evaluate a small local language model.
- [ ] Build a conversation manager.
- [ ] Explain field labels in simple language.
- [ ] Interpret natural spoken answers.
- [ ] Ask clarification questions.
- [ ] Handle corrections and repeated answers.
- [ ] Maintain only the minimum conversation context needed.

### Phase 7 --- Controlled form filling

- [ ] Map answers to the correct fields.
- [ ] Confirm ambiguous or important answers.
- [ ] Fill common controls.
- [ ] Verify values after filling.
- [ ] Explain validation errors.
- [ ] Support correction and navigation between fields.
- [ ] Keep final submission under user control.

### Phase 8 --- Privacy, reliability and testing

- [ ] Inspect network traffic during all AI operations.
- [ ] Confirm that audio, transcripts and form values are not sent to
      external services.
- [ ] Check browser storage and logs for accidental personal-data
      retention.
- [ ] Test permission handling.
- [ ] Test on slow devices and low-memory conditions.
- [ ] Test on different form layouts.
- [ ] Document limitations and supported websites.
- [ ] Prepare a user-friendly privacy explanation.

---

## 10. What the First Version Should and Should Not Do

### First-version priorities

The first usable version should:

1.  Appear on an online form webpage.
2.  Let the user choose Bengali, Hindi or English.
3.  Explain common form fields.
4.  Listen to the user's answers locally.
5.  Convert speech into text locally.
6.  Ask simple follow-up questions.
7.  Fill common form fields after confirmation.
8.  Explain basic validation errors.
9.  Speak responses aloud using local speech synthesis.
10. Keep personal information and AI processing on the user's device.

### Not required for the first version

- Support for every website on the internet.
- Perfect understanding of every form layout.
- Every Indian language.
- Automatic completion of complicated document uploads.
- Automatic CAPTCHA solving.
- Automatic final submission.
- A cloud account or user profile.
- A backend server for AI processing.
- A central database of users' personal information.

Start with common HTML forms and expand support carefully.

---

## 11. Risks and Challenges

### Speech recognition accuracy

Bengali and Hindi speech can vary by accent, dialect, background noise
and code-switching. The project must test real speech rather than
relying only on model benchmarks.

### Browser performance

Local speech and language models can be large and computationally
demanding. The extension must manage model downloads, memory, loading
time and CPU/GPU usage.

### Dynamic websites

Some websites render forms dynamically or use custom controls rather
than standard HTML inputs. The scanner will need incremental support for
these cases.

### Incorrect field mapping

Putting a correct answer into the wrong field can cause serious
problems. Field mapping must be validated, and users must be able to
review and correct entries.

### Privacy verification

A local-first design is not automatically private. Network requests,
third-party libraries, browser APIs, logs and storage must all be
reviewed.

### Accessibility

The product should not assume that every user can read small text, hear
audio clearly, speak fluently or use a mouse. Voice and text
alternatives should coexist.

---

## 12. How We Will Measure Success

Useful measures include:

- How many common form fields the extension can identify correctly.
- How accurately speech is recognized in Bengali and Hindi.
- How often answers are mapped to the correct fields.
- How often the assistant needs to ask for clarification.
- Whether users can complete a sample form with less outside
  assistance.
- How quickly the assistant responds on ordinary hardware.
- Whether the experience works without sending personal data to AI
  services.
- Whether users understand what the assistant is doing and remain in
  control.

Privacy should be tested technically, not measured only through user
surveys.

---

## 13. Project Rules --- Do Not Change Without Discussion

These are the foundational product decisions:

1.  **Free to use:** The core form-assistance experience is intended to
    be free.
2.  **Voice-first:** The assistant must be able to speak aloud and
    understand spoken answers.
3.  **Multilingual:** Bengali, Hindi and English are initial priorities.
4.  **Local AI:** Personal information, audio, transcripts and form
    contents must not be sent to external AI services.
5.  **Browser-based:** The assistant works on top of existing websites
    in the browser.
6.  **No fixed form templates:** The long-term design must understand
    forms dynamically rather than requiring a manually created JSON
    template for every form.
7.  **User-controlled:** The user confirms important answers and
    controls final submission.
8.  **No unnecessary backend:** Do not create a server that receives or
    processes personal form data.
9.  **Internet is allowed for websites:** Users can browse and submit
    forms normally. The privacy restriction concerns Bhasha-Form's own
    processing and transmission of personal data.
10. **Incremental development:** Build and test one milestone at a time.

---

## 14. Current Development Environment

Known project setup:

---

Item Current setup

---

Project directory `D:\Software Projects\bhasha-form`

Framework WXT 0.21.5

UI framework React

Language TypeScript

Package manager npm

Runtime Node.js 24.19.0

Browser Google Chrome

Development server `http://localhost:3000`

Initial extension output `.output\chrome-mv3-dev`

Development machine Windows laptop, Ryzen 7 8840HS, 16
GB RAM, Radeon 780M

---

The development server must be running while using the development build
if WXT's hot-reload connection is expected to work.

Do not manually edit generated files inside `node_modules` or `.output`.
Make changes in the source files under `entrypoints` and the project's
other source directories.

---

## 15. Short Project Description

Bhasha-Form is a free, privacy-first, multilingual browser assistant
that helps people complete online forms through natural voice
conversations. It understands the form currently open in the browser,
explains fields in Bengali, Hindi or English, asks users for the
required information, and fills the appropriate fields after
confirmation. Its speech recognition, speech generation and AI reasoning
are designed to run locally on the user's device, so personal
information is not sent to external AI services. The goal is to provide
the guidance of a helpful cyber café operator directly inside the
browser, making online services easier and more accessible.

---

## 16. One-Sentence Vision

**Make every online form understandable and easier to complete,
regardless of the user's language or digital skills, without
compromising their privacy.**
