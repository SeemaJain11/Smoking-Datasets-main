import { useMemo } from 'react';
import { Flame, CalendarCheck, TrendingDown, BarChart2 } from 'lucide-react';

export default function StatsCards({ entries }) {
  const stats = useMemo(() => {
    const smokeFreeTotal = entries.filter(e => e.smokedToday === 'No').length;
    const avgCraving = entries.length
      ? (entries.reduce((s, e) => s + Number(e.cravingLevel || 0), 0) / entries.length).toFixed(1)
      : '—';

    const map = new Map(entries.map(e => [e.date, e]));
    let streak = 0;
    const cursor = new Date();
    for (;;) {
      const key = cursor.toISOString().slice(0, 10);
      const e = map.get(key);
      if (!e || e.smokedToday !== 'No') break;
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    const now = new Date();
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      return d.toISOString().slice(0, 10);
    });
    const weeklyRate = Math.round(
      (last7.filter(d => map.get(d)?.smokedToday === 'No').length / 7) * 100
    );

    return { smokeFreeTotal, avgCraving, streak, weeklyRate };
  }, [entries]);

  const cards = [
    { icon: Flame,         label: 'Current Streak',      value: stats.streak,           suffix: 'days', color: 'text-orange-400',  bg: 'bg-orange-500/10 border-orange-500/20' },
    { icon: CalendarCheck, label: 'Smoke-Free Days',      value: stats.smokeFreeTotal,   suffix: '',     color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { icon: TrendingDown,  label: 'Avg Craving (0–10)',   value: stats.avgCraving,       suffix: '',     color: 'text-sky-400',     bg: 'bg-sky-500/10 border-sky-500/20' },
    { icon: BarChart2,     label: 'Weekly Success Rate',  value: `${stats.weeklyRate}%`, suffix: '',     color: 'text-violet-400',  bg: 'bg-violet-500/10 border-violet-500/20' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const CardIcon = card.icon;
        return (
        <div key={card.label} className={`rounded-2xl border p-4 ${card.bg}`}>
          <CardIcon size={20} className={`${card.color} mb-2`} />
          <p className="text-2xl font-black text-white">
            {card.value}
            {card.suffix && <span className="text-sm font-normal text-slate-400 ml-1">{card.suffix}</span>}
          </p>
          <p className="text-xs text-slate-400 mt-1">{card.label}</p>
        </div>
        );
      })}
    </div>
  );
}
