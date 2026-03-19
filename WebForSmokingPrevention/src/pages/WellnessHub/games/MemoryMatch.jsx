import { useState, useEffect, useCallback } from 'react';
import { Trophy, RotateCcw, Timer } from 'lucide-react';

const EMOJIS = ['🌿', '💚', '🏃', '🧘', '💪', '🫁', '❤️', '⭐'];
const PAIRS = [...EMOJIS, ...EMOJIS];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MemoryMatch() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('memory_best') || 0));
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [locked, setLocked] = useState(false);

  const init = useCallback(() => {
    setCards(shuffle(PAIRS).map((e, i) => ({ id: i, emoji: e })));
    setFlipped([]); setMatched([]); setMoves(0); setSecs(0);
    setRunning(false); setDone(false); setLocked(false);
  }, []);

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running, done]);

  const flip = (id) => {
    if (locked || flipped.includes(id) || matched.includes(id)) return;
    if (!running) setRunning(true);
    const next = [...flipped, id];
    setFlipped(next);
    if (next.length === 2) {
      const newMoves = moves + 1;
      setMoves(newMoves);
      setLocked(true);
      const [a, b] = next.map(i => cards[i]);
      if (a.emoji === b.emoji) {
        const newMatched = [...matched, ...next];
        setMatched(newMatched);
        setFlipped([]);
        setLocked(false);
        if (newMatched.length === cards.length) {
          setDone(true);
          setRunning(false);
          if (!best || newMoves < best) {
            setBest(newMoves);
            localStorage.setItem('memory_best', newMoves);
          }
        }
      } else {
        setTimeout(() => { setFlipped([]); setLocked(false); }, 900);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            <Timer size={13} className="text-sky-400" /> {secs}s
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            Moves: {moves}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-amber-400">
            <Trophy size={13} /> Best: {best || '—'}
          </span>
        </div>
        <button onClick={init}
          className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-sm transition-colors">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {cards.map(card => {
          const isFlipped = flipped.includes(card.id) || matched.includes(card.id);
          const isMatched = matched.includes(card.id);
          return (
            <button key={card.id} onClick={() => flip(card.id)}
              className={`aspect-square rounded-xl text-2xl font-bold border-2 transition-all duration-200 flex items-center justify-center ${
                isMatched
                  ? 'bg-emerald-500/20 border-emerald-500/40 scale-95'
                  : isFlipped
                  ? 'bg-slate-700 border-slate-500'
                  : 'bg-slate-800 border-slate-700 hover:border-slate-500 hover:bg-slate-700'
              }`}>
              {isFlipped ? card.emoji : '?'}
            </button>
          );
        })}
      </div>

      {done && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5 text-center space-y-2">
          <Trophy size={32} className="text-amber-400 mx-auto" />
          <p className="text-xl font-black text-white">Done in {moves} moves & {secs}s!</p>
          {moves === best && moves > 0 && (
            <p className="text-emerald-400 text-sm font-bold">New Best! 🎉</p>
          )}
          <button onClick={init}
            className="px-6 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-sm">
            Play Again
          </button>
        </div>
      )}
      <p className="text-xs text-slate-500 text-center">
        Flip cards to find matching pairs. Fewer moves = better score.
      </p>
    </div>
  );
}
