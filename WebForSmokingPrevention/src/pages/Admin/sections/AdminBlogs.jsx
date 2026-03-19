import { useEffect, useState, useCallback } from 'react';
import {
  Plus, Pencil, Trash2, Eye, EyeOff, ChevronLeft, ChevronRight,
  BookOpen, Search, Tag
} from 'lucide-react';
import { apiFetch } from '../../../utils/api';

const STATUS_BADGE = {
  published: 'bg-emerald-100 text-emerald-700',
  draft: 'bg-amber-100 text-amber-700',
  archived: 'bg-gray-100 text-gray-500',
};

const CATEGORIES = [
  '', 'Health Tips', 'Quit Methods', 'Success Stories',
  'Research', 'Mental Health', 'Nutrition', 'Exercise', 'Support', 'General',
];

const BLANK = {
  title: '', excerpt: '', content: '', category: 'General', tags: '',
  status: 'draft', featured: false,
  seo: { metaTitle: '', metaDescription: '', keywords: '', ogImage: '' },
  coverImage: { url: '', alt: '' },
};

export default function AdminBlogs() {
  const [blogs, setBlogs]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [form, setForm]       = useState(null); // null = list, BLANK = new, {...} = edit
  const [saving, setSaving]   = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [seoOpen, setSeoOpen] = useState(false);
  const LIMIT = 10;

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page, limit: LIMIT, ...(search && { search }) });
    apiFetch(`/admin/blogs?${qs}`, { auth: true })
      .then(res => { setBlogs(res.data?.blogs || res.data || []); setTotal(res.data?.total || res.total || 0); })
      .catch(() => setError('Failed to load blogs'))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { if (!form) load(); }, [form, load]);

  const del = async (id) => {
    if (!confirm('Delete this blog post?')) return;
    await apiFetch(`/admin/blogs/${id}`, { auth: true, method: 'DELETE' });
    load();
  };

  const openEdit = async (id) => {
    const res = await apiFetch(`/admin/blogs/${id}`, { auth: true });
    const b = res.data;
    setForm({
      id: b._id, title: b.title, excerpt: b.excerpt || '', content: b.content || '',
      category: b.category || 'General', tags: (b.tags || []).join(', '),
      status: b.status || 'draft', featured: b.featured || false,
      seo: { metaTitle: b.seo?.metaTitle || '', metaDescription: b.seo?.metaDescription || '', keywords: (b.seo?.keywords || []).join(', '), ogImage: b.seo?.ogImage || '' },
      coverImage: { url: b.coverImage?.url || '', alt: b.coverImage?.alt || '' },
    });
  };

  const save = async () => {
    setSaving(true); setSaveMsg('');
    try {
      const payload = {
        title: form.title, excerpt: form.excerpt, content: form.content,
        category: form.category, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        status: form.status, featured: form.featured,
        coverImage: form.coverImage,
        seo: { ...form.seo, keywords: form.seo.keywords.split(',').map(k => k.trim()).filter(Boolean) },
      };
      if (form.id) {
        await apiFetch(`/admin/blogs/${form.id}`, { auth: true, method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/admin/blogs', { auth: true, method: 'POST', body: JSON.stringify(payload) });
      }
      setSaveMsg('Saved!');
      setTimeout(() => setForm(null), 800);
    } catch (e) {
      setSaveMsg(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const setSeo = (field, val) => setForm(f => ({ ...f, seo: { ...f.seo, [field]: val } }));
  const setCover = (field, val) => setForm(f => ({ ...f, coverImage: { ...f.coverImage, [field]: val } }));

  const pages = Math.ceil(total / LIMIT);

  if (form) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => setForm(null)} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <ChevronLeft size={16} /> Back
          </button>
          <h2 className="text-xl font-bold text-gray-800">{form.id ? 'Edit Post' : 'New Post'}</h2>
        </div>

        <div className="grid xl:grid-cols-3 gap-5">
          {/* Main editor */}
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Title *</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Post title" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Excerpt</label>
                <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" rows={3} value={form.excerpt} onChange={e => set('excerpt', e.target.value)} placeholder="Short summary shown in listing pages" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Content *</label>
                <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none font-mono" rows={16} value={form.content} onChange={e => set('content', e.target.value)} placeholder="Write your full blog post here (Markdown supported)" />
              </div>
            </div>

            {/* SEO */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <button onClick={() => setSeoOpen(o => !o)} className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                <span>SEO Settings</span>
                <span className="text-gray-400">{seoOpen ? '▲' : '▼'}</span>
              </button>
              {seoOpen && (
                <div className="px-5 pb-5 space-y-3 border-t border-gray-100">
                  <div className="pt-3">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Meta Title</label>
                    <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.seo.metaTitle} onChange={e => setSeo('metaTitle', e.target.value)} placeholder="Defaults to post title" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Meta Description</label>
                    <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" rows={2} value={form.seo.metaDescription} onChange={e => setSeo('metaDescription', e.target.value)} placeholder="Max 160 characters — defaults to excerpt" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Keywords (comma-separated)</label>
                    <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.seo.keywords} onChange={e => setSeo('keywords', e.target.value)} placeholder="quit smoking, nicotine, cessation" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">OG Image URL</label>
                    <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.seo.ogImage} onChange={e => setSeo('ogImage', e.target.value)} placeholder="https://…" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar settings */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.filter(Boolean).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Tags (comma-separated)</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="health, tips, nicotine" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="featured" checked={form.featured} onChange={e => set('featured', e.target.checked)} className="accent-emerald-500" />
                <label htmlFor="featured" className="text-sm text-gray-700">Featured post</label>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-semibold text-gray-600">Cover Image</h4>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.coverImage.url} onChange={e => setCover('url', e.target.value)} placeholder="Image URL" />
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={form.coverImage.alt} onChange={e => setCover('alt', e.target.value)} placeholder="Alt text" />
              {form.coverImage.url && <img src={form.coverImage.url} alt={form.coverImage.alt} className="w-full h-28 object-cover rounded-lg" onError={e => { e.target.style.display = 'none'; }} />}
            </div>

            {saveMsg && <p className={`text-sm px-4 py-2 rounded-lg ${saveMsg === 'Saved!' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{saveMsg}</p>}

            <button onClick={save} disabled={saving || !form.title || !form.content} className="w-full py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow">
              {saving ? 'Saving…' : (form.id ? 'Update Post' : 'Create Post')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Blog Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} posts</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 w-56" placeholder="Search posts…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <button onClick={() => setForm(BLANK)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow">
            <Plus size={16} /> New Post
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading…</div>
        ) : blogs.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <BookOpen size={32} className="mx-auto mb-2 text-gray-300" />
            <p>No blog posts yet. Create your first post!</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {blogs.map(b => (
              <li key={b._id} className="p-4 hover:bg-gray-50 transition-colors flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-medium text-gray-800 text-sm">{b.title}</p>
                    {b.featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full font-medium">Featured</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[b.status] || ''}`}>{b.status}</span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-1">{b.excerpt}</p>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-gray-400"><Tag size={11} />{b.category}</span>
                    <span className="text-xs text-gray-400">{b.readTimeMinutes} min read</span>
                    <span className="text-xs text-gray-400">{b.views} views</span>
                    <span className="text-xs text-gray-400">{new Date(b.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {b.status === 'published' ? (
                    <a href={`/blog/${b.slug}`} target="_blank" rel="noreferrer" className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View post">
                      <Eye size={15} />
                    </a>
                  ) : (
                    <span className="p-1.5 text-gray-300" title="Not published"><EyeOff size={15} /></span>
                  )}
                  <button onClick={() => openEdit(b._id)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Edit">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => del(b._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    <Trash2 size={15} />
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
    </div>
  );
}
