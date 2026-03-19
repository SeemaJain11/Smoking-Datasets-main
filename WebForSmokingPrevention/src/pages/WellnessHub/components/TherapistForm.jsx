import { useState, useEffect } from 'react';
import { Phone, Send, CheckCircle } from 'lucide-react';
import { apiFetch } from '../../../utils/api';
import { useFirebase } from '../../../contexts/FirebaseContext';

export default function TherapistForm() {
  const { currentUser } = useFirebase();
  const [form, setForm] = useState({ name: '', email: '', preferredTime: 'Evening', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm(p => ({
      ...p,
      name: currentUser?.username || p.name,
      email: currentUser?.email || p.email,
    }));
  }, [currentUser]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await apiFetch('/contacts', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          subject: 'Therapist consultation request',
          message: `Preferred time: ${form.preferredTime}\n\n${form.message}`,
        }),
      });
      setStatus('success');
      setForm(p => ({ ...p, message: '' }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to send. Please try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="text-center space-y-4 py-6">
        <CheckCircle size={48} className="text-emerald-400 mx-auto" />
        <p className="text-lg font-bold text-white">Request Sent!</p>
        <p className="text-slate-400 text-sm">Our counseling team will contact you at your preferred time.</p>
        <button onClick={() => setStatus('idle')}
          className="px-5 py-2 border border-slate-600 hover:border-slate-400 text-slate-300 font-semibold rounded-xl text-sm transition-colors">
          Send Another
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
          placeholder="Your name" required
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500" />
        <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
          placeholder="Your email" required
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500" />
        <select value={form.preferredTime} onChange={e => set('preferredTime', e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500">
          <option>Morning (9am–12pm)</option>
          <option>Afternoon (12pm–5pm)</option>
          <option>Evening (5pm–9pm)</option>
        </select>
        <textarea value={form.message} onChange={e => set('message', e.target.value)}
          rows={4} required placeholder="Tell us what support you need…"
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500 resize-none" />
        <button type="submit" disabled={status === 'sending'}
          className="inline-flex items-center gap-2 w-full justify-center px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-colors">
          <Send size={15} />
          {status === 'sending' ? 'Sending…' : 'Request Therapist Call'}
        </button>
      </form>

      {status === 'error' && (
        <p className="text-rose-400 text-sm text-center">{errorMsg}</p>
      )}

      <div className="rounded-xl bg-slate-800 border border-slate-700 p-4 space-y-2">
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Immediate Help</p>
        <a href="tel:18001112356" className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
          <Phone size={14} /> 1800-11-2356 (National Quitline)
        </a>
        <p className="text-xs text-slate-500">Free · Confidential · 24/7</p>
      </div>
    </div>
  );
}
