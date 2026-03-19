import { useEffect, useState, useCallback } from 'react';
import { Mail, CheckCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [replyTarget, setReply] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending]   = useState(false);
  const [msg, setMsg]           = useState('');
  const LIMIT = 10;

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page, limit: LIMIT });
    apiFetch(`/contacts?${qs}`, { auth: true })
      .then(res => { setContacts(res.data || []); setTotal(res.total || res.count || (res.data?.length ?? 0)); })
      .catch(() => setError('Failed to load contacts'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const openReply = (c) => { setReply(c); setReplyText(''); setMsg(''); };

  const sendReply = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await apiFetch(`/admin/contacts/${replyTarget._id}/reply`, {
        auth: true,
        method: 'POST',
        body: JSON.stringify({ message: replyText })
      });
      setMsg('Reply sent successfully!');
      setTimeout(() => { setReply(null); load(); }, 1500);
    } catch {
      setMsg('Failed to send reply.');
    } finally {
      setSending(false);
    }
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Contact Submissions</h2>
        <p className="text-sm text-gray-500 mt-0.5">{total} total messages</p>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading…</div>
        ) : contacts.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No contact submissions yet</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {contacts.map(c => (
              <li key={c._id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-800 text-sm">{c.name}</p>
                      <span className="text-xs text-gray-400">{c.email}</span>
                      {c.subject && (
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{c.subject}</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {c.status === 'resolved' ? <span className="flex items-center gap-1"><CheckCircle size={10} /> Resolved</span> : <span className="flex items-center gap-1"><Clock size={10} /> Pending</span>}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{c.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(c.createdAt).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => openReply(c)}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors"
                  >
                    <Mail size={13} /> Reply
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50">
                <ChevronLeft size={14} />
              </button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reply modal */}
      {replyTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Reply to {replyTarget.name}</h3>
              <button onClick={() => setReply(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
                <p className="font-medium text-gray-700 mb-1">{replyTarget.message}</p>
              </div>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
                rows={4}
                placeholder="Type your reply…"
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
              />
              {msg && <p className={`text-sm ${msg.includes('success') ? 'text-emerald-600' : 'text-red-600'}`}>{msg}</p>}
              <div className="flex justify-end gap-3">
                <button onClick={() => setReply(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button
                  onClick={sendReply}
                  disabled={sending || !replyText.trim()}
                  className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {sending ? 'Sending…' : 'Send Reply'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
