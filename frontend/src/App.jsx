import { useState, useRef, useEffect } from 'react';
import Avatar from './Avatar';
import VoiceButton from './VoiceButton';
import AttendanceCard from './AttendanceCard';
import AnalyticsDashboard from './AnalyticsDashboard';
import LoginPage from './LoginPage';
import './styles.css';

/* ── Config ──────────────────────────────────────────────────────────────── */
const DEMO_USERS = [
  { label: 'Student',   value: 'student',   userId: 1, icon: '🎓', defaultId: '101001' },
  { label: 'Parent',    value: 'parent',    userId: 2, icon: '💙', defaultId: '101001P' },
  { label: 'Teacher',   value: 'teacher',   userId: 3, icon: '📋', defaultId: '50001' },
  { label: 'Principal', value: 'principal', userId: 4, icon: '📊', defaultId: '1001' },
];

const QUICK_REPLIES = {
  student:   ['📊 My Attendance', "📅 Today's Timetable", '📢 School Notices', '💳 Fee Status', '📝 Upcoming Exams', '🆘 Talk to Teacher'],
  parent:    ["💙 Child's Attendance", "📅 Today's Timetable", '📢 School Notices', '💳 Fee Status', '📝 Upcoming Exams', '🆘 Contact Teacher'],
  teacher:   ['✅ Mark Present', '❌ Mark Absent', "📅 Today's Timetable", '📢 School Notices', '📝 Upcoming Exams'],
  principal: ['📊 Overall Attendance', '📢 School Notices', '📅 Exam Schedule', '❓ What can you do?'],
};

const ROLE_FEATURE_CARDS = {
  teacher: [
    { icon: '✅', title: 'Mark Present', desc: 'Record attendance by Student Name or 6-digit ID', prompt: 'Mark [Name/ID] present today', isTemplate: true, gradient: 'from-emerald-500 to-teal-600' },
    { icon: '❌', title: 'Mark Absent', desc: 'Record absent status for today', prompt: 'Mark [Name/ID] absent today', isTemplate: true, gradient: 'from-rose-500 to-pink-600' },
    { icon: '📅', title: "Today's Schedule", desc: 'View your consolidated periods across assigned classes', prompt: "Today's timetable", isTemplate: false, gradient: 'from-sky-500 to-blue-600' },
    { icon: '📢', title: 'School Notices', desc: 'Browse latest announcements, circulars & events', prompt: 'School notices', isTemplate: false, gradient: 'from-amber-500 to-orange-600' },
  ],
  student: [
    { icon: '📊', title: 'My Attendance', desc: 'Check your overall presence percentage & streak', prompt: 'What is my attendance?', isTemplate: false, gradient: 'from-emerald-500 to-teal-600' },
    { icon: '📅', title: "Today's Timetable", desc: 'Check your daily subjects, teachers & class periods', prompt: "Today's timetable", isTemplate: false, gradient: 'from-sky-500 to-blue-600' },
    { icon: '📢', title: 'School Notices', desc: 'Stay updated with school events and circulars', prompt: 'School notices', isTemplate: false, gradient: 'from-amber-500 to-orange-600' },
    { icon: '💳', title: 'Fee Status', desc: 'Check tuition fee payments & upcoming due dates', prompt: 'Is my fee paid?', isTemplate: false, gradient: 'from-purple-500 to-indigo-600' },
  ],
  parent: [
    { icon: '💙', title: "Child's Attendance", desc: "View your child's daily presence and percentage", prompt: "How much attendance does my child have?", isTemplate: false, gradient: 'from-sky-500 to-cyan-600' },
    { icon: '📅', title: 'Class Timetable', desc: "See your child's daily school schedule & subjects", prompt: "Today's timetable", isTemplate: false, gradient: 'from-emerald-500 to-teal-600' },
    { icon: '📢', title: 'School Circulars', desc: 'Read notifications from school administration', prompt: 'School notices', isTemplate: false, gradient: 'from-amber-500 to-orange-600' },
    { icon: '🆘', title: 'Contact Teacher', desc: 'Request a direct call or support from assigned teacher', prompt: 'I want to talk to the teacher', isTemplate: false, gradient: 'from-rose-500 to-red-600' },
  ],
  principal: [
    { icon: '📊', title: 'School Analytics', desc: 'Overall school attendance and class breakdown', prompt: 'What is the overall school attendance?', isTemplate: false, gradient: 'from-violet-500 to-fuchsia-600' },
    { icon: '📢', title: 'School Notices', desc: 'Inspect published circulars and school events', prompt: 'School notices', isTemplate: false, gradient: 'from-amber-500 to-orange-600' },
    { icon: '📅', title: 'Class Schedules', desc: 'Inspect timetables across grade levels', prompt: "Today's timetable", isTemplate: false, gradient: 'from-sky-500 to-blue-600' },
    { icon: '📝', title: 'Exam Schedules', desc: 'View upcoming school-wide examinations', prompt: 'Upcoming exams', isTemplate: false, gradient: 'from-teal-500 to-emerald-600' },
  ],
};

const LANGUAGES = {
  en: '🇬🇧 English', hi: '🇮🇳 Hindi', ta: '🇮🇳 Tamil',
  te: '🇮🇳 Telugu', mr: '🇮🇳 Marathi', bn: '🇮🇳 Bengali',
};

const TTS_LOCALE_MAP = {
  en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN',
  mr: 'mr-IN', bn: 'bn-IN', gu: 'gu-IN', pa: 'pa-IN',
  kn: 'kn-IN', ml: 'ml-IN', ur: 'ur-PK',
};

const makeInitialMsg = (user) => ({
  sender: 'ai',
  text: user
    ? `👋 Hello ${user.name}! I am your ${user.role} assistant. You can speak or type to ask me anything!`
    : "👋 Hello! I'm School AI — your voice & chat school assistant. Select your role and ask me anything!",
  timestamp: new Date(),
});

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
      <div className="glass px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5 border border-white/10">
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-1" />
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-2" />
        <div className="w-2 h-2 rounded-full bg-sky-400 animate-typing-3" />
      </div>
    </div>
  );
}

function MessageBubble({ message, onSpeak }) {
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
        <div className="relative group">
          <div
            className={`px-4 py-3 whitespace-pre-wrap leading-relaxed text-sm ${
              isUser
                ? 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white font-medium rounded-2xl rounded-tr-sm shadow-lg shadow-sky-500/25 border border-sky-400/30'
                : 'glass text-slate-100 rounded-2xl rounded-tl-sm border border-white/10'
            }`}
            style={{ color: '#ffffff' }}
          >
            {message.text}
          </div>

          {/* Read aloud button for AI messages */}
          {!isUser && onSpeak && (
            <button
              type="button"
              onClick={() => onSpeak(message.text)}
              title="Listen to this message"
              className="absolute -right-8 top-2 p-1.5 rounded-lg text-slate-500 hover:text-sky-300 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            </button>
          )}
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
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('school_ai_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [selectedRole, setSelectedRole] = useState(() => currentUser?.role || 'student');
  const [userId, setUserId]             = useState(() => currentUser?.id || 1);
  const [messages, setMessages]         = useState(() => [makeInitialMsg(currentUser)]);
  const [input, setInput]               = useState('');
  const [interimSpeech, setInterimSpeech] = useState('');
  const [isLoading, setIsLoading]       = useState(false);
  const [isSpeaking, setIsSpeaking]     = useState(false);
  const [isListening, setIsListening]   = useState(false);
  const [isMuted, setIsMuted]           = useState(false);
  const [language, setLanguage]         = useState('en');
  const [sessionId, setSessionId]       = useState(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [toast, setToast]               = useState(null);

  const chatEndRef           = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef             = useRef(null);
  const langMenuRef          = useRef(null);
  const isInitialMount       = useRef(true);

  // Ensure window stays at top on mount/refresh
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // Scroll ONLY the chat messages container to bottom when new messages arrive (never scrolls the outer window!)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading, interimSpeech]);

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
    if (isMuted || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const targetLocale = TTS_LOCALE_MAP[lang] || 'en-US';
      const cleanText = text.replace(/[📊📅📢💳✅⚠️📝🎓💙📋🆘🏆•\n*#_`]/g, ' ').trim();
      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = targetLocale;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      // Select matching voice if available
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const langVoice = voices.find(v => v.lang.startsWith(targetLocale.slice(0, 2)) || v.lang === targetLocale);
        if (langVoice) {
          utterance.voice = langVoice;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('TTS error:', e);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  /* ── Handle Login Success ────────────────────────────────────────────────── */
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setSelectedRole(user.role);
    setUserId(user.id);
    setSessionId(null);
    setMessages([makeInitialMsg(user)]);
    try {
      localStorage.setItem('school_ai_user', JSON.stringify(user));
    } catch {}
    setToast({ type: 'success', text: `Welcome, ${user.name}! Logged in as ${user.role.toUpperCase()}` });
  };

  /* ── Handle Logout ───────────────────────────────────────────────────────── */
  const handleLogout = () => {
    try {
      localStorage.removeItem('school_ai_user');
    } catch {}
    setCurrentUser(null);
    setSessionId(null);
    stopSpeaking();
    setToast({ type: 'success', text: 'Logged out successfully.' });
  };

  /* ── Send message ───────────────────────────────────────────────────────── */
  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    const userMsg = { sender: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setInterimSpeech('');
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
      speak(aiMsg.text, data.language || language);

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

  /* ── Quick reply ────────────────────────────────────────────────────────── */
  const handleQuickReply = (text) => {
    if (text.includes('Mark Present')) {
      setInput('Mark [Name/ID] present today');
      inputRef.current?.focus();
      setTimeout(() => {
        const ta = inputRef.current;
        if (ta) ta.setSelectionRange(5, 14);
      }, 50);
      return;
    }
    if (text.includes('Mark Absent')) {
      setInput('Mark [Name/ID] absent today');
      inputRef.current?.focus();
      setTimeout(() => {
        const ta = inputRef.current;
        if (ta) ta.setSelectionRange(5, 14);
      }, 50);
      return;
    }
    if (text.includes('student_name') || text.includes('student_id')) {
      const isAbsent = text.includes('absent') || text.includes('adsent');
      setInput(isAbsent ? 'Mark [Name/ID] absent today' : 'Mark [Name/ID] present today');
      inputRef.current?.focus();
      setTimeout(() => {
        const ta = inputRef.current;
        if (ta) ta.setSelectionRange(5, 14);
      }, 50);
      return;
    }
    const cleanPrompt = text.replace(/^[^\w\s]+\s*/, '');
    setInput(cleanPrompt);
    handleSend(cleanPrompt);
  };

  const handleCardClick = (card) => {
    if (card.isTemplate) {
      setInput(card.prompt);
      inputRef.current?.focus();
      setTimeout(() => {
        const ta = inputRef.current;
        if (ta) ta.setSelectionRange(5, 14);
      }, 50);
    } else {
      handleSend(card.prompt);
    }
  };

  /* ── Clear chat ─────────────────────────────────────────────────────────── */
  const handleClear = () => {
    setMessages([makeInitialMsg(currentUser)]);
    setSessionId(null);
    stopSpeaking();
  };

  // If no user is logged in, show the sleek Login Page!
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const roleMeta = DEMO_USERS.find(u => u.value === selectedRole) || DEMO_USERS[0];

  /* ── Render Main Assistant ───────────────────────────────────────────────── */
  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: 'radial-gradient(ellipse at 50% 0%, #0d1e3d 0%, #060b18 70%)' }}>

      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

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
        className="sticky top-0 z-40 px-5 py-3 flex items-center justify-between gap-4 border-b border-white/6"
        style={{ background: 'rgba(6,11,24,0.85)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo & Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center text-lg shadow-lg shadow-sky-500/30">
            🎓
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] uppercase tracking-[0.25em] text-sky-400 font-bold leading-none">School ERP</p>
            <p className="text-base font-bold leading-tight gradient-text" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              School AI
            </p>
          </div>
        </div>

        {/* User Identity Pill & Role Badge */}
        <div className="flex items-center gap-2">
          {/* User profile card */}
          <div className="glass px-3.5 py-1.5 rounded-2xl flex items-center gap-2.5 border border-white/10 text-xs shadow-md">
            <span className="text-lg">{roleMeta.icon}</span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-white">{currentUser.name}</span>
                <span className="text-sky-300 font-mono text-[11px]">({currentUser.login_id})</span>
              </div>
              {currentUser.role === 'parent' && currentUser.child && (
                <p className="text-[10px] text-slate-400">Child: <span className="text-slate-200 font-medium">{currentUser.child.name}</span></p>
              )}
              {currentUser.role === 'student' && currentUser.class_id && (
                <p className="text-[10px] text-slate-400">Class: <span className="text-slate-200 font-medium">Class {currentUser.class_id}</span></p>
              )}
              {currentUser.role === 'teacher' && (
                <p className="text-[10px] text-slate-400">
                  Assigned: <span className="text-slate-200 font-medium">{currentUser.classes ? `Classes ${currentUser.classes.join(', ')}` : `Class ${currentUser.class_id}`}</span>
                </p>
              )}
            </div>
            <span className="ml-1 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/30 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Audio Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={() => {
              if (!isMuted) stopSpeaking();
              setIsMuted(v => !v);
            }}
            title={isMuted ? 'Unmute AI voice responses' : 'Mute AI voice responses'}
            className={`p-2.5 rounded-xl border transition-all ${
              isMuted
                ? 'bg-slate-800/80 border-rose-500/30 text-rose-400'
                : 'bg-white/5 border-white/8 text-sky-400 hover:bg-white/10'
            }`}
          >
            {isMuted ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          {/* Language selector */}
          <div className="relative" ref={langMenuRef}>
            <button
              id="language-selector-btn"
              onClick={() => setShowLangMenu(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all border border-white/8"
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

          {/* Logout / Switch Account */}
          <button
            id="logout-btn"
            onClick={handleLogout}
            title="Log out or switch account"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 transition-all cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* ── Main layout ─────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-4" style={{ minHeight: 'calc(100vh - 72px)' }}>

        {/* ── Sidebar ───────────────────────────────────────────────────────── */}
        <aside className="flex flex-col gap-3.5">
          {/* Avatar panel */}
          <div className="glass p-5 flex flex-col items-center gap-4">
            <Avatar role={selectedRole} isSpeaking={isSpeaking} isListening={isListening} />

            {/* Role card */}
            <div className="w-full rounded-2xl bg-white/5 border border-white/8 p-3 text-center">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-semibold">Active User</p>
              <p className="text-sm font-semibold text-white mt-0.5">{currentUser.name}</p>
              <p className="text-xs text-sky-400 font-mono mt-0.5">ID: {currentUser.login_id}</p>
            </div>

            {/* Speaking / Audio status & Stop button */}
            {isSpeaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold hover:bg-rose-500/30 transition-all animate-pulse cursor-pointer"
              >
                <span>⏹ Stop Audio</span>
              </button>
            )}

            {/* Voice Activation button */}
            <button
              id="sidebar-voice-btn"
              type="button"
              onClick={() => {
                const btn = document.getElementById('voice-input-btn');
                if (btn) btn.click();
              }}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm transition-all shadow-lg cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white shadow-rose-500/30 animate-pulse'
                  : 'bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white shadow-sky-500/25 hover:opacity-95 active:scale-95'
              }`}
            >
              <span>{isListening ? '⏹ Stop Speaking' : '🎙️ Tap to Speak (Alt+V)'}</span>
            </button>

            {/* Test voice response button */}
            <button
              id="test-voice-btn"
              type="button"
              onClick={() => speak(`Hello ${currentUser.name}! I am School AI. How can I help you today?`, language)}
              disabled={isSpeaking}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/10 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSpeaking ? (
                <>
                  <div className="flex items-end gap-0.5 h-3">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-1 rounded-full bg-sky-400 animate-sound-bar-${i}`} style={{ height: '3px' }} />
                    ))}
                  </div>
                  <span>Speaking…</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  <span>Test Voice Audio</span>
                </>
              )}
            </button>
          </div>

          {/* Quick stats widget (student/parent only) */}
          <SidebarStats role={selectedRole} userId={userId} />

          {/* Quick info */}
          <div className="glass p-4 rounded-2xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2.5">Quick Prompts</p>
            <div className="flex flex-wrap gap-1.5">
              {(QUICK_REPLIES[selectedRole] || []).map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleQuickReply(reply)}
                  className="chip text-left text-xs"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Chat area ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col glass overflow-hidden rounded-3xl border border-white/10 shadow-2xl" style={{ minHeight: '620px' }}>
          {/* Chat header */}
          <div className="px-5 py-3.5 border-b border-white/6 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">AI Assistant Workspace</h2>
                <p className="text-[11px] text-slate-400">Ask questions, manage attendance & view schedules</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 font-medium">
                <span>🎙️</span>
                <span>Voice & Speech Active</span>
              </span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll" style={{ maxHeight: 'calc(100vh - 270px)', minHeight: '400px' }}>
            {messages.map((msg, i) => (
              <MessageBubble
                key={i}
                message={msg}
                onSpeak={(t) => speak(t, language)}
              />
            ))}

            {/* Smart Feature Grid when on initial welcome screen */}
            {messages.length <= 1 && (
              <div className="my-6 pt-2 animate-fade-in">
                <div className="text-center space-y-1 mb-5">
                  <span className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[10px] uppercase tracking-widest text-sky-400 font-bold">
                    Quick Actions
                  </span>
                  <h3 className="text-base font-bold text-white pt-1">What would you like to do?</h3>
                  <p className="text-xs text-slate-400">Select any action below or tap the microphone to speak naturally.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                  {ROLE_FEATURE_CARDS[selectedRole]?.map((card, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleCardClick(card)}
                      className="feature-card group"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-lg flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                          {card.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors flex items-center justify-between">
                            <span>{card.title}</span>
                            <span className="text-xs text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-all">→</span>
                          </h4>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{card.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isLoading && <TypingIndicator />}
            <div ref={chatEndRef} />
          </div>

          {/* Real-time Voice Listening Banner with Animated Waveform */}
          {isListening && (
            <div className="px-5 py-3 bg-gradient-to-r from-rose-950/60 via-purple-950/40 to-slate-950/60 border-t border-rose-500/30 flex items-center justify-between gap-3 animate-slide-up backdrop-blur-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <span className="text-xs font-bold text-rose-300 uppercase tracking-widest flex items-center gap-1">
                  <span>LIVE MIC</span>
                </span>
                <span className="text-xs text-slate-200 font-medium italic truncate">
                  {interimSpeech ? `"${interimSpeech}"` : 'Listening... Speak naturally (e.g. "What is today\'s timetable?")'}
                </span>
              </div>

              {/* Dynamic Audio Visualizer Bars */}
              <div className="flex items-center gap-1 h-5 flex-shrink-0">
                <span className="w-1 h-3 bg-rose-400 rounded-full animate-sound-bar-1"></span>
                <span className="w-1 h-5 bg-rose-400 rounded-full animate-sound-bar-2"></span>
                <span className="w-1 h-4 bg-rose-400 rounded-full animate-sound-bar-3"></span>
                <span className="w-1 h-6 bg-rose-400 rounded-full animate-sound-bar-4"></span>
                <span className="w-1 h-3 bg-rose-400 rounded-full animate-sound-bar-5"></span>
              </div>
            </div>
          )}

          {/* Quick reply chips (above input) */}
          <div className="px-5 pt-3 pb-1 border-t border-white/5 flex gap-1.5 overflow-x-auto custom-scroll pb-2 bg-white/[0.01]">
            {(QUICK_REPLIES[selectedRole] || []).slice(0, 5).map((reply) => (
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
          <div className="p-4 border-t border-white/6 flex gap-2.5 items-end bg-black/20">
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
                placeholder={isListening ? "Listening to your voice..." : "Type or speak your question… (Enter to send)"}
                className="chat-input w-full resize-none rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-400 transition-all shadow-inner"
                style={{
                  minHeight: '50px',
                  maxHeight: '120px',
                  lineHeight: '1.5',
                  color: '#ffffff',
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                }}
              />
            </div>

            {/* Voice button with live speech auto-send */}
            <VoiceButton
              onTranscript={(finalText) => setInput(finalText)}
              onInterim={(interimText) => setInterimSpeech(interimText)}
              onListening={setIsListening}
              onAutoSend={(finalText) => handleSend(finalText)}
              language={language}
              autoSend={true}
            />

            {/* Send button */}
            <button
              id="send-btn"
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-semibold text-sm transition-all hover:from-sky-400 hover:to-indigo-500 hover:shadow-lg hover:shadow-sky-500/30 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 cursor-pointer"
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
