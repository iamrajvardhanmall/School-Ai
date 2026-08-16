import { useEffect, useState } from 'react';

function StatCard({ label, value, sub, color, icon }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    let start = 0;
    const numVal = parseFloat(value);
    if (isNaN(numVal)) { setDisplayed(value); return; }
    const duration = 1000;
    const step = numVal / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= numVal) { setDisplayed(numVal); clearInterval(timer); }
      else setDisplayed(Math.floor(start * 10) / 10);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className={`glass p-4 rounded-2xl border ${color} animate-slide-up`}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {sub && (
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium bg-white/5 px-2 py-0.5 rounded-full">
            {sub}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-white font-display">{displayed}{typeof value === 'number' && value < 200 ? '%' : ''}</p>
      <p className="text-xs text-slate-400 mt-1">{label}</p>
    </div>
  );
}

function ClassBar({ cls, attendance, maxVal = 100, index }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(attendance), 200 + index * 60);
    return () => clearTimeout(timer);
  }, [attendance, index]);

  const color =
    attendance >= 85 ? '#34d399' :
    attendance >= 70 ? '#fbbf24' :
    '#f87171';

  return (
    <div className="flex items-center gap-3 group">
      <div className="w-20 text-right">
        <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors truncate block">
          {cls.replace('Class ', '')}
        </span>
      </div>
      <div className="flex-1 relative h-6 bg-white/5 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full flex items-center justify-end pr-2"
          style={{
            width: `${(width / maxVal) * 100}%`,
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
            boxShadow: `0 0 8px ${color}50`,
          }}
        >
          <span className="text-[10px] font-bold text-white/90 whitespace-nowrap">{attendance}%</span>
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsDashboard({ data }) {
  if (!data) return null;
  const { overall, present_today, total_students, low_attendance_classes, class_stats } = data;
  const absent_today = total_students - present_today;

  return (
    <div className="mt-3 space-y-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-2 px-1">
        <span className="text-lg">📊</span>
        <p className="text-sm font-semibold text-white">School Analytics Dashboard</p>
        <div className="ml-auto text-[10px] text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">Live Data</div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon="🏫" label="Overall Attendance" value={overall} sub="Today"
          color="border-emerald-500/20"
        />
        <StatCard
          icon="✅" label="Students Present" value={present_today} sub={`of ${total_students}`}
          color="border-sky-500/20"
        />
        <StatCard
          icon="❌" label="Students Absent" value={absent_today} sub="Today"
          color="border-rose-500/20"
        />
        <StatCard
          icon="⚠️" label="Low Attendance Classes" value={low_attendance_classes?.length ?? 0} sub="Below 75%"
          color="border-amber-500/20"
        />
      </div>

      {/* Class-wise bar chart */}
      {class_stats && class_stats.length > 0 && (
        <div className="glass p-4 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Class-wise Attendance</p>
            <div className="flex items-center gap-3 text-[10px] text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />≥85%</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />70–84%</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />&lt;70%</span>
            </div>
          </div>
          <div className="space-y-2">
            {class_stats.map((cs, i) => (
              <ClassBar key={cs.class} cls={cs.class} attendance={cs.attendance} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Low attendance alert */}
      {low_attendance_classes && low_attendance_classes.length > 0 && (
        <div className="glass rounded-2xl p-3 border border-amber-500/20 bg-amber-500/5">
          <p className="text-xs font-semibold text-amber-400 mb-1">⚠️ Attention Required</p>
          <p className="text-xs text-slate-400">
            {low_attendance_classes.join(', ')} — attendance below 75%
          </p>
        </div>
      )}
    </div>
  );
}
