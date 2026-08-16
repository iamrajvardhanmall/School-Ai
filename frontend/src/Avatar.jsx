const PERSONA_META = {
  student:   { emoji: '🎓', label: 'Academic Assistant',    color: 'from-emerald-400 via-teal-500 to-cyan-600',    glow: 'rgba(52,211,153,0.35)' },
  parent:    { emoji: '💙', label: 'Parent Support',        color: 'from-sky-400 via-blue-500 to-indigo-600',      glow: 'rgba(56,189,248,0.35)' },
  teacher:   { emoji: '📋', label: 'Teaching Assistant',    color: 'from-amber-400 via-orange-500 to-rose-500',    glow: 'rgba(251,191,36,0.35)' },
  principal: { emoji: '📊', label: 'Management Assistant',  color: 'from-violet-400 via-purple-500 to-fuchsia-600', glow: 'rgba(167,139,250,0.35)' },
};

export default function Avatar({ role, isSpeaking, isListening }) {
  const meta = PERSONA_META[role] || PERSONA_META.student;

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Avatar circle */}
      <div className="relative">
        {/* Outer glow ring */}
        <div
          className={`absolute inset-[-6px] rounded-full ${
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
          className={`relative w-36 h-36 rounded-full bg-gradient-to-br ${meta.color} flex items-center justify-center shadow-2xl animate-float`}
          style={{ boxShadow: `0 0 40px ${meta.glow}, 0 20px 40px rgba(0,0,0,0.5)` }}
        >
          {/* Inner glass layer */}
          <div className="absolute inset-2 rounded-full bg-black/20 backdrop-blur-sm" />

          {/* Border ring */}
          <div
            className={`absolute inset-0 rounded-full border-2 transition-all duration-300 ${
              isListening ? 'border-rose-400' : 'border-white/25'
            }`}
          />

          <span className="relative text-5xl select-none" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))' }}>
            {meta.emoji}
          </span>
        </div>

        {/* Sound bars (speaking indicator) */}
        {isSpeaking && (
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-end gap-[3px]">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`w-1.5 rounded-full bg-white/80 animate-sound-bar-${i}`}
                style={{ height: '4px' }}
              />
            ))}
          </div>
        )}

        {/* Listening mic pulse */}
        {isListening && (
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
            <span className="text-xs text-rose-400 font-semibold tracking-wider animate-pulse">● REC</span>
          </div>
        )}
      </div>

      {/* Label */}
      <div className="text-center space-y-1">
        <p className="text-[10px] uppercase tracking-[0.3em] text-sky-400 font-medium">School AI Avatar</p>
        <p className="text-base font-semibold text-white">{meta.label}</p>
        <div className="flex items-center justify-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
            isListening ? 'bg-rose-400 animate-pulse' :
            isSpeaking  ? 'bg-emerald-400 animate-pulse' :
            'bg-emerald-400'
          }`} />
          <p className="text-xs text-slate-400">
            {isListening ? 'Listening…' : isSpeaking ? 'Speaking…' : 'Ready'}
          </p>
        </div>
      </div>
    </div>
  );
}
