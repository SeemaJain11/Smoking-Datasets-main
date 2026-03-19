import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

export default function AdminBroadcast() {
  const [form, setForm]     = useState({ subject: '', message: '', targetRole: 'all' });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const send = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    setSending(true); setResult(null);
    try {
      const res = await apiFetch('/admin/broadcast', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setResult({ ok: true, msg: res.message || `Broadcast sent to ${res.data?.sent ?? 'all'} users.` });
      setForm({ subject: '', message: '', targetRole: 'all' });
    } catch (err) {
      setResult({ ok: false, msg: err.message || 'Failed to send broadcast' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Email Broadcast</h2>
        <p className="text-sm text-gray-500 mt-0.5">Send an email to all users or a specific group</p>
      </div>

      <form onSubmit={send} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Target Audience</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            value={form.targetRole}
            onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))}
          >
            <option value="all">All Users</option>
            <option value="user">Regular Users Only</option>
            <option value="admin">Admins Only</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject *</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            placeholder="Email subject line"
            value={form.subject}
            onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message *</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
            rows={8}
            placeholder="Write your message here…"
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            required
          />
        </div>

        {result && (
          <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${result.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {result.ok ? <Send size={16} className="mt-0.5 flex-shrink-0" /> : <Mail size={16} className="mt-0.5 flex-shrink-0" />}
            {result.msg}
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow"
        >
          <Send size={16} />
          {sending ? 'Sending…' : 'Send Broadcast'}
        </button>
      </form>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <p className="font-semibold mb-1">⚠ Important</p>
        <ul className="list-disc ml-4 space-y-1 text-amber-700">
          <li>Emails will be sent to all users matching the target audience.</li>
          <li>This action cannot be undone — double check the subject and message before sending.</li>
          <li>Rate limits may apply depending on your email provider configuration.</li>
        </ul>
      </div>
    </div>
  );
}
