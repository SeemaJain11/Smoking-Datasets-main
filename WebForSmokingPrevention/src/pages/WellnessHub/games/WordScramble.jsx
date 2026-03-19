import { useState, useEffect, useCallback } from 'react';
import { RotateCcw, CheckCircle, XCircle, Trophy } from 'lucide-react';

const WORDS = [
  { word: 'BREATHE',   hint: 'What you do with your lungs' },
  { word: 'CRAVING',   hint: 'An intense urge to smoke' },
  { word: 'HEALTHY',   hint: 'State of good wellbeing' },
  { word: 'NICOTINE',  hint: 'Addictive substance in cigarettes' },
  { word: 'FREEDOM',   hint: 'What you gain when you quit' },
  { word: 'MINDFUL',   hint: 'Being aware and present' },
  { word: 'WELLNESS',  hint: 'Overall health and happiness' },
  { word: 'COURAGE',   hint: 'Bravery to make changes' },
  { word: 'SUPPORT',   hint: 'Help from others on your journey' },
  { word: 'BALANCE',   hint: 'Stability in life' },
];

function scramble(word) {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const result = arr.join('');
  return result === word ? scramble(word) : result;
}

export default function WordScramble() {
  const [idx, setIdx] = useState(0);
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [score, setScore] = useState(0);
  const [skips, setSkips] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('wordscramble_best') || 0));
  const [done, setDone] = useState(false);

  const loadWord = useCallback((i) => {
    setScrambled(scramble(WORDS[i].word));
    setInput('');
    setFeedback(null);
  }, []);

  useEffect(() => { loadWord(0); }, [loadWord]);

  const advance = (nextIdx, currentScore) => {
    if (nextIdx >= WORDS.length) {
      if (currentScore > best) {
        setBest(currentScore);
        localStorage.setItem('wordscramble_best', currentScore);
      }
      setDone(true);
    } else {
      setIdx(nextIdx);
      loadWord(nextIdx);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (input.trim().toUpperCase() === WORDS[idx].word) {
      const next = score + 1;
      setScore(next);
      setFeedback('correct');
      setTimeout(() => advance(idx + 1, next), 600);
    } else {
      setFeedback('wrong');
    }
  };

  const skip = () => {
    setSkips(s => s + 1);
    advance(idx + 1, score);
  };

  const restart = () => {
    setIdx(0); setScore(0); setSkips(0); setDone(false);
    loadWord(0);
  };

  const current = WORDS[idx];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            {idx + 1}/{WORDS.length}
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-emerald-400">
            Score: {score}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-amber-400">
            <Trophy size={13} /> {best}
          </span>
        </div>
        <button onClick={restart}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-colors">
          <RotateCcw size={14} /> Restart
        </button>
      </div>

      {!done ? (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-5">
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">Unscramble this word</p>
            <p className="text-4xl font-black text-white tracking-[0.3em]">{scrambled}</p>
            <p className="text-xs text-slate-500 mt-4">Hint: {current.hint}</p>
          </div>

          <form onSubmit={submit} className="flex gap-2">
            <input
              value={input}
              onChange={e => { setInput(e.target.value.toUpperCase()); setFeedback(null); }}
              placeholder="Type your answer…"
              autoFocus
              className={`flex-1 bg-slate-800 border rounded-xl px-4 py-3 text-white text-sm font-bold tracking-widest focus:outline-none uppercase ${
                feedback === 'correct'
                  ? 'border-emerald-500'
                  : feedback === 'wrong'
                  ? 'border-rose-500'
                  : 'border-slate-700 focus:border-teal-500'
              }`}
            />
            <button type="submit"
              className="px-5 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-colors">
              {feedback === 'correct' ? <CheckCircle size={18} className="text-emerald-300" /> : 'Go'}
            </button>
          </form>

          {feedback === 'wrong' && (
            <div className="flex items-center gap-2 text-rose-400 text-sm">
              <XCircle size={15} /> Not quite — try again!
            </div>
          )}
          {feedback === 'correct' && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
              <CheckCircle size={15} /> Correct! +1
            </div>
          )}

          <button onClick={skip} className="text-xs text-slate-500 hover:text-slate-400 underline transition-colors">
            Skip this word →
          </button>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 text-center space-y-3">
          <Trophy size={40} className="text-amber-400 mx-auto" />
          <p className="text-2xl font-black text-white">Score: {score}/{WORDS.length}</p>
          <p className="text-slate-400 text-sm">Skipped: {skips}</p>
          {score > best && <p className="text-emerald-400 font-bold">New Personal Best! 🎉</p>}
          <button onClick={restart}
            className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm">
            Play Again
          </button>
        </div>
      )}
      <p className="text-xs text-slate-500 text-center">
        Unscramble wellness & quit-smoking related words to sharpen your focus.
      </p>
    </div>
  );
}
