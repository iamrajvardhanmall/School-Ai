import { useState, useEffect, useRef } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const supported = !!SpeechRecognition;

export default function VoiceButton({ onTranscript, onListening, language = 'en' }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const TTS_LOCALE = {
    en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN',
    mr: 'mr-IN', bn: 'bn-IN', gu: 'gu-IN', pa: 'pa-IN',
    kn: 'kn-IN', ml: 'ml-IN', ur: 'ur-PK',
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const startListening = () => {
    if (!supported || listening) return;

    const recognition = new SpeechRecognition();
    recognition.lang = TTS_LOCALE[language] || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      onListening?.(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onTranscript?.(transcript);
    };

    recognition.onerror = () => {
      setListening(false);
      onListening?.(false);
    };

    recognition.onend = () => {
      setListening(false);
      onListening?.(false);
    };

    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    onListening?.(false);
  };

  if (!supported) {
    return (
      <button
        disabled
        title="Voice input not supported in this browser (use Chrome or Edge)"
        className="p-3 rounded-xl bg-slate-800/50 text-slate-600 cursor-not-allowed border border-slate-700/50"
        id="voice-input-btn"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <line x1="1" y1="1" x2="23" y2="23" />
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
          <line x1="12" y1="19" x2="12" y2="23" />
          <line x1="8" y1="23" x2="16" y2="23" />
        </svg>
      </button>
    );
  }

  return (
    <button
      id="voice-input-btn"
      onClick={listening ? stopListening : startListening}
      title={listening ? 'Stop listening' : 'Speak your message'}
      className={`relative p-3 rounded-xl border transition-all duration-200 ${
        listening
          ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse-ring-listening'
          : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:bg-sky-500/10 hover:border-sky-500/40 hover:text-sky-400'
      }`}
    >
      {listening ? (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="23" />
          <line x1="8" y1="23" x2="16" y2="23" />
        </svg>
      )}
    </button>
  );
}
