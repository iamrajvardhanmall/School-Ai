import { useState, useEffect, useRef } from 'react';

const TTS_LOCALE = {
  en: 'en-US',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  ur: 'ur-PK',
};

export default function VoiceButton({
  onTranscript,
  onInterim,
  onListening,
  onAutoSend,
  language = 'en',
  autoSend = true,
}) {
  const [listening, setListening] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const recognitionRef = useRef(null);
  const currentTranscriptRef = useRef('');
  const silenceTimerRef = useRef(null);

  useEffect(() => {
    // Keyboard shortcut: Alt + V or Ctrl + Space to trigger voice
    const handleKeyDown = (e) => {
      if ((e.altKey && e.key.toLowerCase() === 'v') || (e.ctrlKey && e.code === 'Space')) {
        e.preventDefault();
        if (listening) {
          stopListening();
        } else {
          startListening();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      stopListening();
    };
  }, [listening, language]);

  const getSpeechRecognition = () => {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  };

  const startListening = () => {
    setHasError(false);
    setErrorMessage('');
    currentTranscriptRef.current = '';

    // If AI is currently speaking, stop it immediately so user can talk
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const SpeechRecClass = getSpeechRecognition();

    if (!SpeechRecClass) {
      setHasError(true);
      setErrorMessage('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecClass();
      recognition.lang = TTS_LOCALE[language] || 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListening(true);
        onListening?.(true);
      };

      recognition.onresult = (event) => {
        let fullTranscript = '';
        let interim = '';

        for (let i = 0; i < event.results.length; ++i) {
          const item = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            fullTranscript += item + ' ';
          } else {
            interim += item;
          }
        }

        const combined = (fullTranscript + interim).trim();
        if (combined) {
          currentTranscriptRef.current = combined;
          onTranscript?.(combined);
        }
        if (interim) {
          onInterim?.(interim);
        }

        // Reset silence auto-submit timer (auto send 1.8s after speaker pauses)
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (currentTranscriptRef.current.trim()) {
            stopListening();
          }
        }, 1800);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setHasError(true);
          setErrorMessage('Microphone access blocked. Please allow mic permission in your browser address bar.');
          setListening(false);
          onListening?.(false);
          onInterim?.('');
        } else if (event.error === 'no-speech') {
          // Keep listening or allow user to try again
        }
      };

      recognition.onend = () => {
        setListening(false);
        onListening?.(false);
        onInterim?.('');
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        const finalSaid = currentTranscriptRef.current.trim();
        if (autoSend && finalSaid && onAutoSend) {
          onAutoSend(finalSaid);
          currentTranscriptRef.current = '';
        }
      };

      recognition.start();
    } catch (e) {
      console.error('Speech recognition start failed:', e);
      setHasError(true);
      setErrorMessage('Could not activate speech recognition. Please verify mic settings.');
      setListening(false);
      onListening?.(false);
    }
  };

  const stopListening = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setListening(false);
    onListening?.(false);
    onInterim?.('');

    const finalSaid = currentTranscriptRef.current.trim();
    if (autoSend && finalSaid && onAutoSend) {
      onAutoSend(finalSaid);
      currentTranscriptRef.current = '';
    }
  };

  return (
    <div className="relative">
      <button
        id="voice-input-btn"
        type="button"
        onClick={listening ? stopListening : startListening}
        title={listening ? 'Click to stop listening & send' : 'Click to Speak (or press Alt + V)'}
        className={`relative p-3 rounded-2xl border transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
          listening
            ? 'bg-rose-500/25 border-rose-500/80 text-rose-300 animate-pulse shadow-lg shadow-rose-500/40'
            : hasError
            ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
            : 'bg-slate-800/90 border-slate-700/80 text-sky-400 hover:bg-sky-500/20 hover:border-sky-500/60 hover:text-white shadow-md'
        }`}
      >
        {listening ? (
          <>
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-rose-400">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          </>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        )}
      </button>

      {/* Error Tooltip */}
      {errorMessage && (
        <div className="absolute right-0 bottom-full mb-2 w-64 p-2.5 rounded-xl bg-slate-900/95 border border-rose-500/40 text-[11px] text-rose-200 shadow-2xl z-50 animate-slide-up">
          <p className="font-semibold text-rose-400 mb-0.5">⚠️ Mic Status</p>
          <p>{errorMessage}</p>
        </div>
      )}
    </div>
  );
}
