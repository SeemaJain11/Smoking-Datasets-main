import { useState } from 'react';
import { Save } from 'lucide-react';

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export default function CheckInForm({ onSave }) {
  const [form, setForm] = useState({
    date: getTodayDate(),
    mood: 'Okay',
    smokedToday: 'No',
    cravingLevel: '4',
    note: '',
  });

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, cravingLevel: Number(form.cravingLevel), createdAt: new Date().toISOString() });
    set('note', '');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide block mb-1">Date</label>
          <input
            type="date" value={form.date} onChange={e => set('date', e.target.value)} required
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide block mb-1">Mood</label>
          <select value={form.mood} onChange={e => set('mood', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500">
            <option>Great</option><option>Good</option><option>Okay</option><option>Low</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide block mb-1">Smoked Today?</label>
          <select value={form.smokedToday} onChange={e => set('smokedToday', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500">
            <option value="No">No — Smoke-Free 🎉</option>
            <option value="Yes">Yes — I Smoked</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide block mb-1">Craving Level (0–10)</label>
          <input
            type="number" min="0" max="10" value={form.cravingLevel}
            onChange={e => set('cravingLevel', e.target.value)}
            placeholder="0 = no craving, 10 = intense"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide block mb-1">Notes</label>
        <textarea
          value={form.note} onChange={e => set('note', e.target.value)} rows={3}
          placeholder="Triggers, wins, what helped you today…"
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 resize-none"
        />
      </div>
      <button type="submit"
        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-colors text-sm">
        <Save size={16} /> Save Check-In
      </button>
    </form>
  );
}
