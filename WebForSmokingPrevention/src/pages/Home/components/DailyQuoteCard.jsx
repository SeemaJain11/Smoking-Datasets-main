import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

export default function DailyQuoteCard() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadQuote = async (random = false) => {
    setLoading(true);
    try {
      const res = await apiFetch(random ? '/quotes/random' : '/quotes/daily');
      setQuote(res.data);
    } catch {
      // quote is optional, fail silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadQuote(); }, []);

  return (
    <div className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-200 rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-violet-600 uppercase tracking-wide mb-2">✨ Daily Inspiration</p>
          {loading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-4 bg-violet-100 rounded w-5/6" />
              <div className="h-4 bg-violet-100 rounded w-3/4" />
              <div className="h-3 bg-violet-100 rounded w-1/3 ml-auto mt-2" />
            </div>
          ) : quote ? (
            <>
              <p className="text-gray-800 italic leading-relaxed">"{quote.quote_text || quote.text}"</p>
              <p className="text-right text-sm text-gray-500 mt-2 font-medium">— {quote.author || 'QuitWise'}</p>
            </>
          ) : (
            <p className="text-sm text-gray-400">No quote available right now.</p>
          )}
        </div>
        <button
          onClick={() => loadQuote(true)}
          disabled={loading}
          className="p-2 rounded-xl bg-violet-100 text-violet-600 hover:bg-violet-200 transition-colors disabled:opacity-40 flex-shrink-0"
          title="Get new quote"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
    </div>
  );
}
