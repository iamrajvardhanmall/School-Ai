import { useEffect, useRef, useState } from 'react';

function CircularProgress({ percentage, status }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  const strokeColor =
    status === 'good'
      ? '#34d399'  // emerald
      : percentage >= 60
      ? '#fbbf24'  // amber
      : '#f87171'; // red

  const bgColor =
    status === 'good' ? 'rgba(52,211,153,0.12)' :
    percentage >= 60  ? 'rgba(251,191,36,0.12)'  :
                        'rgba(248,113,113,0.12)';

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (percentage / 100) * circumference);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage, circumference]);

  return (
    <div className="relative flex items-center justify-center">
      <svg width="110" height="110" viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          cx="50" cy="50" r={radius}
          fill={bgColor}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Progress arc */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="progress-ring-circle"
          style={{ filter: `drop-shadow(0 0 6px ${strokeColor})` }}
        />
        {/* Percentage text */}
        <text
          x="50" y="46"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="white"
          fontSize="16"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        >
          {percentage}%
        </text>
        <text
          x="50" y="62"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize="7"
          fontFamily="Inter, sans-serif"
          letterSpacing="1"
        >
          ATTENDANCE
        </text>
      </svg>
    </div>
  );
}

function RecentDots({ recent }) {
  const sorted = [...(recent || [])].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="flex flex-col gap-1 w-full">
      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Recent days</p>
      <div className="flex flex-wrap gap-1.5">
        {sorted.map((day, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <div
              title={`${day.date}: ${day.status}`}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                day.status === 'present'
                  ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                  : 'bg-rose-400 shadow-sm shadow-rose-400/50'
              }`}
            />
            <span className="text-[9px] text-slate-600">
              {day.date.slice(8)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AttendanceCard({ data }) {
  if (!data) return null;
  const { student_name, percentage, recent, status, total_days, present_days } = data;

  const statusConfig = {
    good: { label: 'On Track ✓', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
    low:  { label: 'Needs Attention ⚠', color: 'text-rose-400', bg: 'bg-rose-400/10 border-rose-400/20' },
  };
  const sc = statusConfig[status] || statusConfig.good;

  return (
    <div className="glass mt-3 p-4 animate-slide-up" style={{ borderRadius: '16px', maxWidth: '340px' }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-sky-500/15 flex items-center justify-center text-sm">📊</div>
        <div>
          <p className="text-xs text-slate-400">Attendance Report</p>
          <p className="text-sm font-semibold text-white">{student_name}</p>
        </div>
        <div className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-semibold border ${sc.bg} ${sc.color}`}>
          {sc.label}
        </div>
      </div>

      {/* Content */}
      <div className="flex items-start gap-4">
        <CircularProgress percentage={percentage} status={status} />
        <div className="flex-1 space-y-3 pt-1">
          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/5 p-2 text-center">
              <p className="text-lg font-bold text-white">{present_days ?? '—'}</p>
              <p className="text-[9px] uppercase text-slate-500 tracking-wider">Present</p>
            </div>
            <div className="rounded-xl bg-white/5 p-2 text-center">
              <p className="text-lg font-bold text-white">{total_days ? total_days - (present_days ?? 0) : '—'}</p>
              <p className="text-[9px] uppercase text-slate-500 tracking-wider">Absent</p>
            </div>
          </div>

          {/* Min 75% indicator */}
          <div>
            <div className="flex justify-between text-[10px] text-slate-500 mb-1">
              <span>0%</span>
              <span className="text-sky-400">Min 75%</span>
              <span>100%</span>
            </div>
            <div className="relative h-1.5 rounded-full bg-white/10">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400"
                style={{ width: `${percentage}%`, transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }}
              />
              {/* 75% marker */}
              <div className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3 bg-sky-400/70" style={{ left: '75%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent dots */}
      {recent && recent.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/6">
          <RecentDots recent={recent} />
        </div>
      )}
    </div>
  );
}
