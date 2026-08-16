import { useState, useRef, useEffect } from 'react';
import Avatar from './Avatar';
import VoiceButton from './VoiceButton';
import AttendanceCard from './AttendanceCard';
import AnalyticsDashboard from './AnalyticsDashboard';
import './styles.css';

/* ── Config ──────────────────────────────────────────────────────────────── */
const DEMO_USERS = [
  { label: 'Student',   value: 'student',   userId: 1, icon: '🎓' },
  { label: 'Parent',    value: 'parent',    userId: 2, icon: '💙' },
  { label: 'Teacher',   value: 'teacher',   userId: 3, icon: '📋' },
  { label: 'Principal', value: 'principal', userId: 4, icon: '📊' },
];

const QUICK_REPLIES = {
  student:   ['My attendance', 'Recent days', "Today's timetable", 'Upcoming exams', 'School notices', 'Is my fee paid?', 'Talk to teacher'],
  parent:    ["My child's attendance", 'Recent attendance', "Today's timetable", 'Upcoming exams', 'School notices', 'Is the fee paid?', 'Talk to teacher'],
  teacher:   ['Mark Rahul absent today', 'Mark Priya present today', 'School notices', "Today's timetable", 'Upcoming exams'],
  principal: ['Overall attendance', 'School notices', 'Exam schedule', 'What can you do?'],
};

const LANGUAGES = {
  en: '🇬🇧 English', hi: '🇮🇳 Hindi', ta: '🇮🇳 Tamil',
  te: '🇮🇳 Telugu', mr: '🇮🇳 Marathi', bn: '🇮🇳 Bengali',
};

const INITIAL_MSG = {
  sender: 'ai',
  text: '👋 Hello! I\'m School AI — your intelligent school assistant. Select your role above and ask me anything!',
  timestamp: new Date(),
};

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/* ── Sub-components ───────────────────────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 animate-fade-in">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-xs flex-shrink-0">
        🤖
      </div>
      <div className="glass px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-1" />
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-2" />
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-3" />
      </div>
    </div>
  );
}

function MessageBubble({ message, role }) {
  const isUser = message.sender === 'user';
  const hasCard = message.data?.type === 'attendance';
  const hasAnalytics = message.data?.type === 'analytics';

  return (
    <div className={`flex gap-2 animate-slide-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar icon */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-xs flex-shrink-0 mt-1">
          🤖
        </div>
      )}
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-xs flex-shrink-0 mt-1">
          👤
        </div>
      )}

      {/* Bubble + card */}
      <div className={`flex flex-col gap-1 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-3 whitespace-pre-wrap leading-relaxed text-sm ${
            isUser
              ? 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white rounded-2xl rounded-tr-sm shadow-lg shadow-sky-500/20'
              : 'glass text-slate-100 rounded-2xl rounded-tl-sm'
          }`}
        >
          {message.text}
        </div>

        {/* AttendanceCard */}
        {hasCard && !isUser && <AttendanceCard data={message.data} />}

        {/* AnalyticsDashboard */}
        {hasAnalytics && !isUser && <AnalyticsDashboard data={message.data} />}

        {/* Timestamp */}
        <span className="text-[10px] text-slate-600 px-1">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

function SidebarStats({ role, userId }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (role !== 'student' && role !== 'parent') { setStats(null); return; }
    fetch(`http://localhost:8000/api/attendance/?user_id=${userId}&role=${role}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && !data.error) setStats(data);
      })
      .catch(() => {});
  }, [role, userId]);

  if (!stats) return null;

  const pct = stats.percentage ?? 0;
  const color = pct >= 75 ? '#34d399' : pct >= 60 ? '#fbbf24' : '#f87171';

  return (
    <div className="glass p-3 rounded-2xl space-y-2">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">Quick Stats</p>
      <div className="flex items-center gap-3">
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
          <circle
            cx="22" cy="22" r="18"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 18}`}
            strokeDashoffset={`${2 * Math.PI * 18 * (1 - pct / 100)}`}
            style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', filter: `drop-shadow(0 0 4px ${color})` }}
          />
          <text x="22" y="22" textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="9" fontWeight="700">{pct}%</text>
        </svg>
        <div>
          <p className="text-xs font-semibold text-white">{stats.student_name}</p>
          <p className="text-[10px] text-slate-400">Attendance</p>
          <p className={`text-[10px] font-medium ${pct >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {pct >= 75 ? '✓ On Track' : '⚠ Needs attention'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Main App ─────────────────────────────────────────────────────────────── */
export default function App() {
  const [selectedRole, setSelectedRole] = useState('student');
  const [userId, setUserId]             = useState(1);
  const [messages, setMessages]         = useState([INITIAL_MSG]);
  const [input, setInput]               = useState('');
  const [isLoading, setIsLoading]       = useState(false);
  const [isSpeaking, setIsSpeaking]     = useState(false);
  const [isListening, setIsListening]   = useState(false);
  const [language, setLanguage]         = useState('en');
  const [sessionId, setSessionId]       = useState(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [toast, setToast]               = useState(null);

  const chatEndRef  = useRef(null);
  const inputRef    = useRef(null);
  const langMenuRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Close language menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  /* ── TTS ────────────────────────────────────────────────────────────────── */
  const speak = (text, lang = 'en') => {
    if (!('speechSynthesis' in window)) return;
    const TTS_LOCALE = { en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN', bn: 'bn-IN' };
    const utterance = new SpeechSynthesisUtterance(text.replace(/[📊📅📢💳✅⚠️📝🎓💙📋🆘🏆•\n]/g, ' '));
    utterance.lang = TTS_LOCALE[lang] || 'en-US';
    utterance.rate = 0.95;
    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  /* ── Send message ───────────────────────────────────────────────────────── */
  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    const userMsg = { sender: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole,
          user_id: userId,
          message: text,
          language,
          session_id: sessionId,
        }),
      });

      const data = await response.json();
      if (data.session_id) setSessionId(data.session_id);

      const aiMsg = {
        sender: 'ai',
        text: data.reply || 'I\'m here to help.',
        timestamp: new Date(),
        data: data.data || null,
        action: data.action,
      };

      setMessages(prev => [...prev, aiMsg]);
      speak(aiMsg.text, data.language || 'en');

      // Special toasts
      if (data.action === 'blocked') {
        setToast({ type: 'error', text: '🚫 Message blocked — suspicious content detected.' });
      } else if (data.action?.includes('escalate') && data.action?.includes('confirmed')) {
        setToast({ type: 'success', text: `✅ Escalation submitted! Ticket #${data.ticket?.id}` });
      }
    } catch {
      const errMsg = {
        sender: 'ai',
        text: '⚠️ Could not reach the assistant. Please check that the backend is running.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
      setToast({ type: 'error', text: '⚠️ Connection failed — backend offline?' });
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Role change ────────────────────────────────────────────────────────── */
  const handleRoleChange = (role) => {
    const user = DEMO_USERS.find(u => u.value === role) || DEMO_USERS[0];
    setSelectedRole(role);
    setUserId(user.userId);
    setSessionId(null);
    setMessages([{
      sender: 'ai',
      text: `Switched to ${user.label} mode. ${user.icon} Ask me anything!`,
      timestamp: new Date(),
    }]);
    speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  /* ── Quick reply ────────────────────────────────────────────────────────── */
  const handleQuickReply = (text) => {
    setInput(text);
    inputRef.current?.focus();
    handleSend(text);
  };

  /* ── Clear chat ─────────────────────────────────────────────────────────── */
  const handleClear = () => {
    setMessages([INITIAL_MSG]);
    setSessionId(null);
    speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const currentUser = DEMO_USERS.find(u => u.value === selectedRole);

  /* ── Render ─────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: 'radial-gradient(ellipse at top, #0d1b35 0%, #060b18 60%)' }}>

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl text-sm font-medium shadow-2xl animate-slide-up border ${
            toast.type === 'error'
              ? 'bg-rose-900/80 border-rose-500/40 text-rose-200'
              : 'bg-emerald-900/80 border-emerald-500/40 text-emerald-200'
          }`}
          style={{ backdropFilter: 'blur(20px)' }}
        >
          {toast.text}
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 px-5 py-3 flex items-center gap-4 border-b border-white/6"
        style={{ background: 'rgba(6,11,24,0.85)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 mr-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-lg shadow-lg shadow-sky-500/30">
            🎓
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] uppercase tracking-[0.25em] text-sky-400 font-medium leading-none">School ERP</p>
            <p className="text-base font-bold leading-tight gradient-text" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              School AI
            </p>
          </div>
        </div>

        {/* Role tabs */}
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {DEMO_USERS.map(user => (
            <button
              key={user.value}
              id={`role-btn-${user.value}`}
              onClick={() => handleRoleChange(user.value)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                selectedRole === user.value
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'
              }`}
            >
              <span>{user.icon}</span>
              <span className="hidden sm:inline">{user.label}</span>
            </button>
          ))}
        </div>

        {/* Language selector */}
        <div className="relative" ref={langMenuRef}>
          <button
            id="language-selector-btn"
            onClick={() => setShowLangMenu(v => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/8 transition-all border border-white/8"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span className="hidden sm:inline text-xs">{language.toUpperCase()}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showLangMenu && (
            <div
              className="absolute right-0 top-full mt-2 w-44 rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50 animate-slide-up"
              style={{ background: 'rgba(10,18,40,0.95)', backdropFilter: 'blur(20px)' }}
            >
              {Object.entries(LANGUAGES).map(([code, label]) => (
                <button
                  key={code}
                  onClick={() => { setLanguage(code); setShowLangMenu(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-white/8 ${
                    language === code ? 'text-sky-400 bg-sky-400/10' : 'text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clear chat */}
        <button
          id="clear-chat-btn"
          onClick={handleClear}
          title="Clear chat"
          className="p-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/8 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </header>

      {/* ── Main layout ─────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4" style={{ minHeight: 'calc(100vh - 64px)' }}>

        {/* ── Sidebar ───────────────────────────────────────────────────────── */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:h-[calc(100vh-88px)]">
          {/* Avatar panel */}
          <div className="glass p-6 flex flex-col items-center gap-5">
            <Avatar role={selectedRole} isSpeaking={isSpeaking} isListening={isListening} />

            {/* Role card */}
            <div className="w-full rounded-2xl bg-white/5 border border-white/8 p-3 text-center">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">Active Role</p>
              <p className="text-sm font-semibold text-white mt-0.5 capitalize">{selectedRole}</p>
            </div>

            {/* Test voice button */}
            <button
              id="test-voice-btn"
              onClick={() => speak(`Hello! I am School AI, your ${selectedRole} assistant. How can I help you today?`, language)}
              disabled={isSpeaking}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 text-sm font-medium hover:bg-sky-500/25 transition-all disabled:opacity-50"
            >
              {isSpeaking ? (
                <>
                  <div className="flex items-end gap-0.5 h-4">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-1 rounded-full bg-sky-400 animate-sound-bar-${i}`} style={{ height: '4px' }} />
                    ))}
                  </div>
                  Speaking…
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  Test Voice
                </>
              )}
            </button>
          </div>

          {/* Quick stats widget (student/parent only) */}
          <SidebarStats role={selectedRole} userId={userId} />

          {/* Quick info */}
          <div className="glass p-4 rounded-2xl flex-1">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-3">Quick Actions</p>
            <div className="flex flex-wrap gap-1.5">
              {(QUICK_REPLIES[selectedRole] || []).map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleQuickReply(reply)}
                  className="chip text-left"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Chat area ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col glass overflow-hidden" style={{ minHeight: '600px' }}>
          {/* Chat header */}
          <div className="px-5 py-4 border-b border-white/6 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-sm font-semibold text-white">Chat with School AI</h2>
            <span className="ml-auto text-xs text-slate-500 capitalize">
              {currentUser?.icon} {selectedRole} mode
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll" style={{ maxHeight: 'calc(100vh - 280px)', minHeight: '400px' }}>
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} role={selectedRole} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={chatEndRef} />
          </div>

          {/* Quick reply chips (above input) */}
          <div className="px-5 pt-3 pb-1 border-t border-white/5 flex gap-1.5 overflow-x-auto custom-scroll pb-2">
            {(QUICK_REPLIES[selectedRole] || []).slice(0, 4).map((reply) => (
              <button
                key={reply}
                onClick={() => handleQuickReply(reply)}
                className="chip flex-shrink-0"
              >
                {reply}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <div className="p-4 border-t border-white/6 flex gap-2 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                id="chat-input"
                value={input}
                rows={1}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about attendance, timetable, notices, exams… (Enter to send)"
                className="chat-input w-full resize-none rounded-2xl bg-white/6 border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all"
                style={{ minHeight: '48px', maxHeight: '120px', lineHeight: '1.5' }}
              />
            </div>

            {/* Voice button */}
            <VoiceButton
              onTranscript={(t) => setInput(t)}
              onListening={setIsListening}
              language={language}
            />

            {/* Send button */}
            <button
              id="send-btn"
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-semibold text-sm transition-all hover:from-sky-400 hover:to-cyan-400 hover:shadow-lg hover:shadow-sky-500/30 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
