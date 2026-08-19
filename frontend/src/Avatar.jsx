const PERSONA_META = {
  student:   { emoji: '🎓', label: 'Academic Assistant',    color: 'from-emerald-400 via-teal-500 to-cyan-600',    glow: 'rgba(52,211,153,0.35)' },
  parent:    { emoji: '💙', label: 'Parent Support',        color: 'from-sky-400 via-blue-500 to-indigo-600',      glow: 'rgba(56,189,248,0.35)' },
  teacher:   { emoji: '📋', label: 'Teaching Assistant',    color: 'from-amber-400 via-orange-500 to-rose-500',    glow: 'rgba(251,191,36,0.35)' },
  principal: { emoji: '📊', label: 'Management Assistant',  color: 'from-violet-400 via-purple-500 to-fuchsia-600', glow: 'rgba(167,139,250,0.35)' },
};

export default function Avatar({ role, isSpeaking, isListening }) {
  const meta = PERSONA_META[role] || PERSONA_META.student;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Avatar circle */}
      <div className="relative">
        {/* Outer glow ring */}
        <div
          className={`absolute inset-[-4px] rounded-full transition-all duration-300 ${
            isListening
              ? 'animate-pulse-ring-listening'
              : isSpeaking
              ? 'animate-pulse-ring'
              : ''
          }`}
          style={{ borderRadius: '50%' }}
        />

        {/* Main avatar */}
        <div
          className={`relative w-28 h-28 rounded-full bg-gradient-to-br ${meta.color} flex items-center justify-center shadow-xl animate-float`}
          style={{ boxShadow: `0 0 32px ${meta.glow}, 0 12px 24px rgba(0,0,0,0.4)` }}
        >
          {/* Inner glass layer */}
          <div className="absolute inset-1.5 rounded-full bg-black/20 backdrop-blur-sm" />

          {/* Border ring */}
          <div
            className={`absolute inset-0 rounded-full border-2 transition-all duration-300 ${
              isListening ? 'border-rose-400' : 'border-white/25'
            }`}
          />

          <span className="relative text-4xl select-none" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}>
            {meta.emoji}
          </span>
        </div>

        {/* Sound bars (speaking indicator) */}
        {isSpeaking && (
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-end gap-[3px] bg-slate-900/90 px-2 py-1 rounded-full border border-sky-400/40 shadow-lg">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`w-1 rounded-full bg-sky-400 animate-sound-bar-${i}`}
                style={{ height: '3px' }}
              />
            ))}
          </div>
        )}

        {/* Listening mic pulse */}
        {isListening && (
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-rose-950/90 px-2.5 py-0.5 rounded-full border border-rose-500/50 shadow-lg">
            <span className="text-[10px] text-rose-400 font-bold tracking-widest animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              LIVE
            </span>
          </div>
        )}
      </div>

      {/* Label */}
      <div className="text-center space-y-0.5">
        <p className="text-[9px] uppercase tracking-[0.25em] text-sky-400 font-semibold">AI Assistant</p>
        <p className="text-sm font-bold text-white tracking-tight">{meta.label}</p>
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
            isListening ? 'bg-rose-400 animate-ping' :
            isSpeaking  ? 'bg-sky-400 animate-pulse' :
            'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
          }`} />
          <p className="text-[11px] font-medium text-slate-400">
            {isListening ? 'Listening to voice…' : isSpeaking ? 'Speaking response…' : 'Online & Ready'}
          </p>
        </div>
      </div>
    </div>
  );
}
