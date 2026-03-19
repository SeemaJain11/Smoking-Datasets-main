import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

export default function AdminQuotes() {
  const [quotes, setQuotes]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [modal, setModal]     = useState(null); // null | { id?, text, author, category }
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState('');
  const LIMIT = 12;

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page, limit: LIMIT });
    apiFetch(`/quotes?${qs}`)
      .then(res => { setQuotes(res.data?.quotes || res.data || []); setTotal(res.data?.total || 0); })
      .catch(() => setError('Failed to load quotes'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { if (!modal) load(); }, [modal, load]);

  const del = async (id) => {
    if (!confirm('Delete this quote?')) return;
    await apiFetch(`/quotes/${id}`, { method: 'DELETE' });
    load();
  };

  const save = async () => {
    setSaving(true); setMsg('');
    try {
      const payload = { text: modal.text, author: modal.author, category: modal.category };
      if (modal.id) {
        await apiFetch(`/quotes/${modal.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/quotes', { method: 'POST', body: JSON.stringify(payload) });
      }
      setMsg('Saved!');
      setTimeout(() => setModal(null), 700);
    } catch {
      setMsg('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Daily Quotes</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} quotes</p>
        </div>
        <button
          onClick={() => setModal({ text: '', author: '', category: 'motivation' })}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow"
        >
          <Plus size={16} /> Add Quote
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" /></div>
      ) : quotes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
          <Quote size={32} className="mx-auto mb-2 text-gray-300" />
          <p>No quotes yet. Add one to get started!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quotes.map(q => (
            <div key={q._id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex-1">
                <Quote size={20} className="text-emerald-300 mb-2" />
                <p className="text-sm text-gray-700 italic line-clamp-4">"{q.text}"</p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  {q.author && <p className="text-xs font-medium text-gray-500">— {q.author}</p>}
                  {q.category && (
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{q.category}</span>
                  )}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setModal({ id: q._id, text: q.text, author: q.author || '', category: q.category || '' })} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => del(q._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">
            <ChevronLeft size={15} /> Prev
          </button>
          <span className="text-sm text-gray-500">Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">
            Next <ChevronRight size={15} />
          </button>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">{modal.id ? 'Edit Quote' : 'New Quote'}</h3>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Quote Text *</label>
                <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" rows={4} value={modal.text} onChange={e => setModal(m => ({ ...m, text: e.target.value }))} placeholder="Inspirational quote…" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Author</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={modal.author} onChange={e => setModal(m => ({ ...m, author: e.target.value }))} placeholder="e.g. Mark Twain" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={modal.category} onChange={e => setModal(m => ({ ...m, category: e.target.value }))} placeholder="motivation, health, …" />
              </div>
              {msg && <p className={`text-sm ${msg === 'Saved!' ? 'text-emerald-600' : 'text-red-600'}`}>{msg}</p>}
              <div className="flex justify-end gap-3">
                <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button onClick={save} disabled={saving || !modal.text.trim()} className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
