import { useState, useEffect, useRef } from 'react';
import { Trophy, Timer, RotateCcw } from 'lucide-react';

export default function TapDot() {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('tapdot_best') || 0));
  const [secs, setSecs] = useState(30);
  const [pos, setPos] = useState({ top: 45, left: 45 });
  const timerRef = useRef(null);
  const scoreRef = useRef(0);

  const start = () => {
    clearInterval(timerRef.current);
    scoreRef.current = 0;
    setRunning(true); setScore(0); setSecs(30);
    setPos({ top: 45, left: 45 });
    timerRef.current = setInterval(() => {
      setSecs(s => {
        if (s <= 1) { clearInterval(timerRef.current); setRunning(false); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const hit = () => {
    if (!running) return;
    const next = scoreRef.current + 1;
    scoreRef.current = next;
    setScore(next);
    if (next > best) { setBest(next); localStorage.setItem('tapdot_best', next); }
    setPos({
      top: Math.floor(Math.random() * 76) + 7,
      left: Math.floor(Math.random() * 76) + 7,
    });
  };

  const gameOver = !running && secs === 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            <Timer size={14} className="text-sky-400" /> {secs}s
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            Score: {score}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-amber-400">
            <Trophy size={14} /> {best}
          </span>
        </div>
        <button onClick={start}
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl text-sm transition-colors">
          <RotateCcw size={14} /> {running ? 'Restart' : 'Start'}
        </button>
      </div>

      <div className="relative h-72 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900 overflow-hidden select-none">
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
            {gameOver ? (
              <>
                <Trophy size={36} className="text-amber-400" />
                <p className="text-3xl font-black text-white">{score}</p>
                <p className="text-slate-400 text-sm">
                  {score >= best && score > 0 ? '🎉 New Best!' : `Best: ${best}`}
                </p>
                <button onClick={start}
                  className="px-6 py-2 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl text-sm">
                  Play Again
                </button>
              </>
            ) : (
              <>
                <p className="text-slate-400 font-semibold">Tap the moving dot as fast as you can</p>
                <button onClick={start}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl text-sm">
                  Start Game
                </button>
              </>
            )}
          </div>
        )}
        {running && (
          <button
            onClick={hit}
            className="absolute w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/40 active:scale-90 transition-transform"
            style={{ top: `${pos.top}%`, left: `${pos.left}%`, transform: 'translate(-50%,-50%)' }}
          />
        )}
      </div>
      <p className="text-xs text-slate-500 text-center">30-second reflexes game — beat your high score!</p>
    </div>
  );
}
