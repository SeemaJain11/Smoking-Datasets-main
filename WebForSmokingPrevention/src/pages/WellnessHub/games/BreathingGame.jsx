import { useState, useEffect, useRef } from 'react';
import { Trophy, RotateCcw, Wind } from 'lucide-react';

const PHASE_MS = 4000;
const TOTAL_PHASES = 20; // 10 inhale + 10 exhale

export default function BreathingGame() {
  const [gameState, setGameState] = useState('idle'); // idle | running | done
  const [phase, setPhase] = useState('inhale');
  const [phaseNum, setPhaseNum] = useState(0);
  const [timeLeft, setTimeLeft] = useState(4);
  const [circleScale, setCircleScale] = useState(1);
  const [score, setScore] = useState(0);
  const [tapped, setTapped] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem('breathgame_best') || 0));

  const scoreRef = useRef(0);
  const tappedRef = useRef(false);
  const intervalRef = useRef(null);

  // One effect drives each phase via phaseNum
  useEffect(() => {
    if (gameState !== 'running') return;
    let elapsed = 0;
    const id = setInterval(() => {
      elapsed += 200;
      const p = elapsed / PHASE_MS;
      setTimeLeft(Math.max(1, Math.ceil((PHASE_MS - elapsed) / 1000)));
      setCircleScale(phase === 'inhale' ? 1 + p * 0.5 : 1.5 - p * 0.5);

      if (elapsed >= PHASE_MS) {
        clearInterval(id);
        const next = phaseNum + 1;
        if (next >= TOTAL_PHASES) {
          const fs = scoreRef.current;
          setGameState('done');
          if (fs > Number(localStorage.getItem('breathgame_best') || 0)) {
            setBest(fs);
            localStorage.setItem('breathgame_best', fs);
          }
        } else {
          const nextPhase = next % 2 === 0 ? 'inhale' : 'exhale';
          tappedRef.current = false;
          setTapped(false);
          setPhaseNum(next);
          setPhase(nextPhase);
          setTimeLeft(4);
          setCircleScale(nextPhase === 'inhale' ? 1 : 1.5);
        }
      }
    }, 200);
    intervalRef.current = id;
    return () => clearInterval(id);
  }, [gameState, phase, phaseNum]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const handleTap = () => {
    if (gameState !== 'running' || tappedRef.current) return;
    tappedRef.current = true;
    setTapped(true);
    scoreRef.current += 1;
    setScore(s => s + 1);
  };

  const start = () => {
    clearInterval(intervalRef.current);
    scoreRef.current = 0;
    tappedRef.current = false;
    setScore(0); setPhaseNum(0); setPhase('inhale');
    setTapped(false); setTimeLeft(4); setCircleScale(1);
    setGameState('running');
  };

  const isInhale = phase === 'inhale';
  const phaseColor = isInhale ? '#34d399' : '#38bdf8';
  const round = Math.min(Math.floor(phaseNum / 2) + 1, 10);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-white">
            Round {gameState === 'idle' ? '—' : round}/10
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-sky-400">
            Score: {score}/{phaseNum}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-bold text-amber-400">
            <Trophy size={13} /> {best}
          </span>
        </div>
        <button onClick={start}
          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-sm transition-colors">
          <RotateCcw size={14} /> {gameState === 'idle' ? 'Start' : 'Restart'}
        </button>
      </div>

      <div onClick={handleTap}
        className="relative flex items-center justify-center h-72 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden cursor-pointer select-none">

        {/* Background glow */}
        <div className="absolute rounded-full opacity-10 transition-all duration-300"
          style={{ width: 300, height: 300, background: phaseColor, transform: `scale(${circleScale})` }} />

        {/* Main circle */}
        <div className="relative flex flex-col items-center justify-center rounded-full border-4 transition-all duration-300"
          style={{
            width: 160 * (gameState === 'running' ? circleScale : 1),
            height: 160 * (gameState === 'running' ? circleScale : 1),
            borderColor: gameState === 'running' ? phaseColor : '#334155',
            background: gameState === 'running'
              ? `radial-gradient(circle, ${phaseColor}22, transparent)`
              : 'transparent',
          }}>
          <Wind size={26} style={{ color: gameState === 'running' ? phaseColor : '#475569' }} />
          {gameState === 'running' && (
            <>
              <p className="text-sm font-bold mt-1" style={{ color: phaseColor }}>
                {isInhale ? 'INHALE' : 'EXHALE'}
              </p>
              <p className="text-xs text-slate-400">{timeLeft}s</p>
            </>
          )}
        </div>

        {tapped && gameState === 'running' && (
          <div className="absolute top-4 right-4 bg-emerald-500 text-slate-950 text-xs font-bold px-2 py-1 rounded-full">
            ✓ Tapped!
          </div>
        )}

        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/80">
            <p className="text-slate-400 font-semibold text-center px-8 text-sm">
              Tap once each time you inhale or exhale. Follow the circle.
            </p>
            <button onClick={(e) => { e.stopPropagation(); start(); }}
              className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-sm">
              Begin
            </button>
          </div>
        )}

        {gameState === 'done' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/90">
            <Trophy size={36} className="text-amber-400" />
            <p className="text-2xl font-black text-white">Score: {score}/{TOTAL_PHASES}</p>
            {score >= TOTAL_PHASES * 0.8 && (
              <p className="text-emerald-400 font-bold text-sm">Excellent breathing! 🎉</p>
            )}
            <button onClick={(e) => { e.stopPropagation(); start(); }}
              className="px-6 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-sm">
              Play Again
            </button>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-500 text-center">
        Tap once as you inhale, once as you exhale. 10 rounds. Synchronise with the animation.
      </p>
    </div>
  );
}
