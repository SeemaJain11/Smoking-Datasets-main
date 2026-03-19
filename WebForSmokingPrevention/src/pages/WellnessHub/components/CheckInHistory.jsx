import { useMemo } from 'react';

const MOOD_EMOJI = { Great: '😄', Good: '🙂', Okay: '😐', Low: '😔' };

export default function CheckInHistory({ entries }) {
  const sorted = useMemo(
    () => [...entries].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [entries]
  );

  if (sorted.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-6 text-center">
        No check-ins yet. Add your first entry above.
      </p>
    );
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
      {sorted.map(entry => (
        <div key={entry.date} className="flex items-start gap-3 bg-slate-800 rounded-xl p-3 border border-slate-700">
          <span className="text-xl flex-shrink-0">{MOOD_EMOJI[entry.mood] || '😐'}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white">{entry.date}</p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                entry.smokedToday === 'No'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/20 text-rose-400'
              }`}>
                {entry.smokedToday === 'No' ? 'Smoke-free ✓' : 'Smoked'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Mood: {entry.mood} · Craving: {entry.cravingLevel}/10
            </p>
            {entry.note && <p className="text-xs text-slate-300 mt-1">{entry.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
