
import { useState } from "react";
import "./App.css";

const languages = [
  { code: "bn-IN", name: "বাংলা", label: "Bengali" },
  { code: "hi-IN", name: "हिन्दी", label: "Hindi" },
  { code: "en-IN", name: "English", label: "English" },
];

function App() {
  const [language, setLanguage] = useState("bn-IN");
  const [isListening, setIsListening] = useState(false);

  const selectedLanguage = languages.find(
    (item) => item.code === language
  );

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <h1>Bhasha<span>—</span>Form</h1>
            <p>VOICE-ASSISTED FORMS</p>
          </div>
        </div>

        <div className="privacy-indicator">
          <span className="privacy-dot" />
          PRIVATE
        </div>
      </header>

      <section className="intro">
        <span className="eyebrow">A BETTER WAY TO FILL FORMS</span>
        <h2>Speak naturally.<br />We'll handle the rest.</h2>
        <p>
          Complete online forms using your own language.
          No complicated interfaces. Just your voice.
        </p>
      </section>

      <section className="language-section">
        <div className="section-heading">
          <span>YOUR LANGUAGE</span>
          <span className="language-count">03 AVAILABLE</span>
        </div>

        <div className="language-list">
          {languages.map((item) => (
            <button
              key={item.code}
              className={`language-option ${
                language === item.code ? "selected" : ""
              }`}
              onClick={() => setLanguage(item.code)}
              aria-pressed={language === item.code}
            >
              <span className="language-name">{item.name}</span>
              <span className="language-label">{item.label}</span>
              {language === item.code && (
                <span className="selected-mark">✓</span>
              )}
            </button>
          ))}
        </div>
      </section>

      <section className="voice-section">
        <button
          className={`microphone ${isListening ? "listening" : ""}`}
          onClick={() => setIsListening(!isListening)}
          aria-label={isListening ? "Stop listening" : "Start listening"}
        >
          <svg
            width="27"
            height="27"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="2" width="6" height="13" rx="3" />
            <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
            <path d="M12 19v3m-4 0h8" />
          </svg>
        </button>

        <h3>{isListening ? "Listening..." : "Ready when you are"}</h3>
        <p>
          {isListening
            ? `Voice interface preview · ${selectedLanguage?.label}`
            : "Tap the microphone to begin"}
        </p>

        <div className="voice-status">
          <span className={isListening ? "status-dot active" : "status-dot"} />
          {isListening ? "VOICE SESSION PREVIEW" : "VOICE ASSISTANT IDLE"}
        </div>
      </section>

      <section className="example">
        <div className="example-heading">
          <span>TRY SAYING</span>
          <span className="example-tag">EXAMPLE</span>
        </div>
        <p>
          "My name is Rahul Das and I live in Kolkata..."
        </p>
      </section>

      <footer className="footer">
        <span>BHASHA-FORM © 2026</span>
        <span>BUILT FOR EVERYONE.</span>
      </footer>
    </main>
  );
}

export default App;
