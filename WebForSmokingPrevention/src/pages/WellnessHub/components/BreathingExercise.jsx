import { useState, useEffect, useRef } from 'react';
import { Wind, Play, Square } from 'lucide-react';

const TECHNIQUES = [
  { name: '4-7-8 Relaxing',  pattern: [4, 7, 8],    tip: 'Inhale 4s → Hold 7s → Exhale 8s. Great for anxiety and cravings.' },
  { name: 'Box Breathing',   pattern: [4, 4, 4, 4],  tip: 'Inhale 4s → Hold 4s → Exhale 4s → Hold 4s. Clears the mind.' },
  { name: '5-5 Calm',        pattern: [5, 5],         tip: 'Inhale 5s → Exhale 5s. Simple and deeply soothing.' },
];

const PHASE_LABELS = ['Inhale', 'Hold', 'Exhale', 'Hold'];
const PHASE_COLORS = ['#34d399', '#a78bfa', '#38bdf8', '#a78bfa'];

export default function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [techIdx, setTechIdx] = useState(0);
  const [phase, setPhase] = useState(0);
  const [secs, setSecs] = useState(0);
  const [cycles, setCycles] = useState(0);

  const intervalRef = useRef(null);
  const phaseRef = useRef(0);
  const secsRef = useRef(0);

  const tech = TECHNIQUES[techIdx];
  const pattern = tech.pattern;

  const stop = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setPhase(0); setSecs(0);
    phaseRef.current = 0; secsRef.current = 0;
  };

  const start = () => {
    clearInterval(intervalRef.current);
    phaseRef.current = 0;
    secsRef.current = pattern[0];
    setRunning(true);
    setPhase(0); setSecs(pattern[0]); setCycles(0);

    intervalRef.current = setInterval(() => {
      secsRef.current -= 1;
      if (secsRef.current <= 0) {
        const next = (phaseRef.current + 1) % pattern.length;
        if (next === 0) setCycles(c => c + 1);
        phaseRef.current = next;
        secsRef.current = pattern[next];
        setPhase(next);
      }
      setSecs(secsRef.current);
    }, 1000);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const currentPhaseSecs = pattern[phase];
  const progress = running ? 1 - secs / currentPhaseSecs : 0;
  const size = 200;
  const r = 82;
  const C = 2 * Math.PI * r;
  const dash = C - progress * C;
  const phaseColor = PHASE_COLORS[phase % 4];
  const phaseLabel = PHASE_LABELS[phase % PHASE_LABELS.length];

  return (
    <div className="space-y-5">
      {/* Technique selector */}
      <div className="flex flex-wrap gap-2">
        {TECHNIQUES.map((t, i) => (
          <button key={t.name} onClick={() => { stop(); setTechIdx(i); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
              techIdx === i
                ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">{tech.tip}</p>

      {/* Circle */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e293b" strokeWidth="14" />
            <circle
              cx={size / 2} cy={size / 2} r={r} fill="none"
              stroke={phaseColor} strokeWidth="14"
              strokeDasharray={C} strokeDashoffset={running ? dash : C}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.4s' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {running ? (
              <>
                <p className="text-4xl font-black text-white tabular-nums">{secs}</p>
                <p className="text-sm font-bold mt-1" style={{ color: phaseColor }}>{phaseLabel}</p>
              </>
            ) : (
              <Wind size={36} className="text-slate-600" />
            )}
          </div>
        </div>

        {running && (
          <p className="text-sm text-slate-500">Cycles completed: <span className="text-white font-bold">{cycles}</span></p>
        )}

        <div className="flex gap-3">
          {!running ? (
            <button onClick={start}
              className="inline-flex items-center gap-2 px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-colors">
              <Play size={16} /> Start
            </button>
          ) : (
            <button onClick={stop}
              className="inline-flex items-center gap-2 px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition-colors">
              <Square size={16} /> Stop
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
