const VOICE_TAGS: Record<string, string> = {
  bn: "bn-IN",
  hi: "hi-IN",
  en: "en-IN",
};

export function speak(text: string, language: string): boolean {
  if (typeof speechSynthesis === "undefined") return false;

  stopSpeaking();

  const code = language.split("-")[0] ?? "en";
  const tag = VOICE_TAGS[code] ?? "en-IN";
  const voices = speechSynthesis.getVoices();

  // shortcut: only voices the OS reports as local are used; verify on target
  // machines before claiming system speech is private everywhere.
  const voice =
    voices.find((item) => item.localService && item.lang.toLowerCase() === tag.toLowerCase()) ??
    voices.find((item) => item.localService && item.lang.toLowerCase().startsWith(code));

  if (!voice) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice.lang;
  utterance.voice = voice;
  speechSynthesis.speak(utterance);

  return true;
}

export function stopSpeaking(): void {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}
