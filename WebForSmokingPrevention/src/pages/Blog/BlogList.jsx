import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Eye, Tag, Bookmark } from 'lucide-react';
import { apiFetch } from '../../utils/api';

const CATEGORIES = ['All', 'Health Tips', 'Quit Methods', 'Success Stories', 'Research', 'Mental Health', 'Nutrition', 'Exercise', 'Support', 'General'];

function BlogCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      {post.coverImage?.url ? (
        <img src={post.coverImage.url} alt={post.coverImage.alt || post.title} className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
      ) : (
        <div className="w-full h-44 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
          <Bookmark size={32} className="text-emerald-400" />
        </div>
      )}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium">{post.category}</span>
          {post.featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">Featured</span>}
        </div>
        <h3 className="font-bold text-gray-800 text-base leading-snug group-hover:text-emerald-600 transition-colors line-clamp-2">{post.title}</h3>
        <p className="text-sm text-gray-500 line-clamp-3 flex-1">{post.excerpt}</p>
        <div className="flex items-center justify-between text-xs text-gray-400 pt-1 border-t border-gray-100">
          <span className="flex items-center gap-1"><Clock size={12} />{post.readTimeMinutes} min read</span>
          <span className="flex items-center gap-1"><Eye size={12} />{post.views}</span>
          <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span>
        </div>
      </div>
    </Link>
  );
}

export default function BlogList() {
  const [posts, setPosts]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [category, setCategory] = useState('All');
  const [search, setSearch]   = useState('');
  const [query, setQuery]     = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const LIMIT = 9;

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({
      page, limit: LIMIT,
      ...(category !== 'All' && { category }),
      ...(query && { search: query }),
    });
    apiFetch(`/blogs?${qs}`)
      .then(res => {
        setPosts(res.data?.posts || res.data || []);
        setTotal(res.data?.total || 0);
      })
      .catch(() => setError('Failed to load posts'))
      .finally(() => setLoading(false));
  }, [page, category, query]);

  useEffect(() => { load(); }, [load]);

  // Load featured posts once
  useEffect(() => {
    apiFetch('/blogs?featured=true&limit=3')
      .then(res => setFeatured(res.data?.posts || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(search);
    setPage(1);
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <>
      {/* Hero */}
      <div className="bg-gradient-to-br from-emerald-700 to-teal-600 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">QuitWise Blog</h1>
          <p className="text-emerald-100 text-lg mb-8">Science-backed insights and stories to support your journey to a smoke-free life</p>
          <form onSubmit={handleSearch} className="flex max-w-xl mx-auto">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="w-full pl-12 pr-4 py-3.5 rounded-l-xl text-gray-800 text-sm focus:outline-none"
                placeholder="Search articles…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="px-6 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-semibold text-sm rounded-r-xl transition-colors">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Featured */}
        {featured.length > 0 && !query && category === 'All' && page === 1 && (
          <section className="mb-12">
            <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="text-yellow-500">★</span> Featured Posts
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map(p => <BlogCard key={p._id} post={p} />)}
            </div>
          </section>
        )}

        {/* Category filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => { setCategory(c); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${category === c ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-300 hover:border-emerald-400'}`}
            >
              {c}
            </button>
          ))}
        </div>

        {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">{error}</div>}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Bookmark size={48} className="mx-auto mb-3 text-gray-200" />
            <p className="text-lg font-medium">No posts found</p>
            {(query || category !== 'All') && (
              <button className="mt-3 text-sm text-emerald-600 hover:underline" onClick={() => { setQuery(''); setSearch(''); setCategory('All'); setPage(1); }}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map(p => <BlogCard key={p._id} post={p} />)}
            </div>

            {pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">
                  ← Previous
                </button>
                <span className="text-sm text-gray-500">Page {page} of {pages}</span>
                <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
