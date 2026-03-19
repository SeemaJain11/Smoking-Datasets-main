import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Eye, Tag, ArrowLeft, Share2, BookOpen } from 'lucide-react';
import { apiFetch } from '../../utils/api';

// Very lightweight Markdown → HTML renderer (no external deps)
function renderMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Headings
    .replace(/^### (.+)$/gm, '<h3 class="text-xl font-bold text-gray-800 mt-6 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold text-gray-800 mt-8 mb-3">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold text-gray-800 mt-8 mb-4">$1</h1>')
    // Bold / italic
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-emerald-600 underline hover:text-emerald-700" target="_blank" rel="noopener noreferrer">$1</a>')
    // Blockquotes
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-emerald-400 pl-4 italic text-gray-600 my-3">$1</blockquote>')
    // Unordered lists
    .replace(/^\* (.+)$/gm, '<li class="ml-5 list-disc mb-1">$1</li>')
    .replace(/^- (.+)$/gm, '<li class="ml-5 list-disc mb-1">$1</li>')
    // Ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-5 list-decimal mb-1">$1</li>')
    // Inline code
    .replace(/`(.+?)`/g, '<code class="bg-gray-100 text-emerald-700 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    // Paragraphs
    .replace(/\n\n/g, '</p><p class="mb-4 text-gray-700 leading-relaxed">')
    .replace(/\n/g, '<br/>');
}

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost]   = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch(`/blogs/${slug}`)
      .then(res => {
        const p = res.data;
        setPost(p);
        // Update document meta for SEO
        document.title = p.seo?.metaTitle || p.title;
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) { metaDesc = document.createElement('meta'); metaDesc.name = 'description'; document.head.appendChild(metaDesc); }
        metaDesc.content = p.seo?.metaDescription || p.excerpt || '';
        // Fetch related by category
        if (p.category) {
          apiFetch(`/blogs?category=${encodeURIComponent(p.category)}&limit=3`)
            .then(r => setRelated((r.data?.posts || []).filter(x => x._id !== p._id).slice(0, 3)))
            .catch(() => {});
        }
      })
      .catch(() => setError('Post not found'))
      .finally(() => setLoading(false));

    return () => { document.title = 'QuitWise'; };
  }, [slug]);

  const share = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent" />
    </div>
  );

  if (error || !post) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
      <BookOpen size={48} className="text-gray-300" />
      <p className="text-xl font-semibold">Post not found</p>
      <Link to="/blog" className="text-emerald-600 hover:underline flex items-center gap-1">
        <ArrowLeft size={16} /> Back to Blog
      </Link>
    </div>
  );

  return (
    <>
      {/* Cover */}
      {post.coverImage?.url && (
        <div className="w-full h-64 sm:h-80 overflow-hidden">
          <img src={post.coverImage.url} alt={post.coverImage.alt || post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Back + share */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/blog" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition-colors">
            <ArrowLeft size={16} /> All Posts
          </Link>
          <button onClick={share} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition-colors">
            <Share2 size={15} /> Share
          </button>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium">{post.category}</span>
          {post.featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">Featured</span>}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight mb-4">{post.title}</h1>

        {post.excerpt && <p className="text-lg text-gray-500 mb-6 border-l-4 border-emerald-400 pl-4 italic">{post.excerpt}</p>}

        <div className="flex items-center gap-4 text-sm text-gray-400 pb-6 border-b border-gray-200 flex-wrap">
          {post.authorName && <span className="font-medium text-gray-600">By {post.authorName}</span>}
          <span className="flex items-center gap-1"><Clock size={14} />{post.readTimeMinutes} min read</span>
          <span className="flex items-center gap-1"><Eye size={14} />{post.views} views</span>
          {post.publishedAt && <span>{new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
        </div>

        {/* Content */}
        <article
          className="prose prose-emerald max-w-none mt-8 text-gray-700"
          dangerouslySetInnerHTML={{ __html: `<p class="mb-4 text-gray-700 leading-relaxed">${renderMarkdown(post.content)}</p>` }}
        />

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mt-10 pt-6 border-t border-gray-200">
            <Tag size={15} className="text-gray-400" />
            {post.tags.map(t => (
              <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="text-xs bg-gray-100 text-gray-600 hover:bg-emerald-100 hover:text-emerald-700 px-3 py-1 rounded-full transition-colors">
                #{t}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Related posts */}
      {related.length > 0 && (
        <div className="bg-gray-50 py-12 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Related Posts</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map(p => (
                <Link key={p._id} to={`/blog/${p.slug}`} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow group">
                  {p.coverImage?.url && <img src={p.coverImage.url} alt={p.title} className="w-full h-32 object-cover rounded-lg mb-3" />}
                  <h3 className="font-semibold text-gray-800 text-sm group-hover:text-emerald-600 transition-colors line-clamp-2">{p.title}</h3>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={11} />{p.readTimeMinutes} min</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
