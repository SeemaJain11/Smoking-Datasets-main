import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Wind, Grid3x3, BookType, ChevronLeft, Trophy, Gamepad2 } from 'lucide-react';
import TapDot from './TapDot';
import BreathingGame from './BreathingGame';
import MemoryMatch from './MemoryMatch';
import WordScramble from './WordScramble';

const GAMES = [
  {
    id: 'tapdot',
    name: 'Tap the Dot',
    icon: Target,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10 border-orange-500/25',
    accent: 'bg-orange-500',
    desc: '30-second reflex game. Tap the moving dot as many times as you can. Beats cravings fast.',
    tags: ['Quick', 'Reflex'],
    component: TapDot,
  },
  {
    id: 'breathing',
    name: 'Breathing Rhythm',
    icon: Wind,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10 border-sky-500/25',
    accent: 'bg-sky-500',
    desc: 'Follow the animated circle — tap once when you inhale and once when you exhale. 10 rounds.',
    tags: ['Calm', 'Breathing'],
    component: BreathingGame,
  },
  {
    id: 'memory',
    name: 'Memory Match',
    icon: Grid3x3,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10 border-violet-500/25',
    accent: 'bg-violet-500',
    desc: 'Flip wellness-themed cards to find matching pairs. Fewer moves = better score.',
    tags: ['Memory', 'Focus'],
    component: MemoryMatch,
  },
  {
    id: 'wordscramble',
    name: 'Word Scramble',
    icon: BookType,
    color: 'text-teal-400',
    bg: 'bg-teal-500/10 border-teal-500/25',
    accent: 'bg-teal-500',
    desc: 'Unscramble 10 quit-wellness words. Keeps the mind sharp while cravings pass.',
    tags: ['Word', 'Mindful'],
    component: WordScramble,
  },
];

export default function GamesHub() {
  const [activeId, setActiveId] = useState(null);
  const active = GAMES.find(g => g.id === activeId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

        {/* Breadcrumb */}
        <Link to="/wellness"
          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm transition-colors">
          <ChevronLeft size={16} /> Wellness Hub
        </Link>

        {!active ? (
          <>
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
                <Gamepad2 size={22} className="text-emerald-400" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Craving Games</h1>
                <p className="text-slate-400 text-sm mt-1">
                  Short, engaging games proven to shift attention away from cravings. Play 2–3 minutes and feel the difference.
                </p>
              </div>
            </div>

            {/* Game cards */}
            <div className="grid sm:grid-cols-2 gap-5">
              {GAMES.map((game) => {
                const { id, name, color, bg, desc, tags } = game;
                const GameIcon = game.icon;
                return (
                <button key={id} onClick={() => setActiveId(id)}
                  className={`text-left group rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900 ${bg}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/60 flex items-center justify-center">
                        <GameIcon size={20} className={color} />
                    </div>
                    <div className="flex gap-1.5">
                      {tags.map(t => (
                        <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400">{t}</span>
                      ))}
                    </div>
                  </div>
                  <h3 className="font-bold text-white text-base mb-1">{name}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                <p className={`mt-4 text-sm font-bold ${color} flex items-center gap-1`}>
                    Play Now →
                  </p>
                </button>
                );
              })}
            </div>

            {/* Science note */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Trophy size={18} className="text-amber-400" />
                <p className="font-bold text-white text-sm">Why games help beat cravings</p>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Research shows that playing a visually engaging game for as little as 2–3 minutes can significantly reduce craving intensity. It works by redirecting attention and occupying the working memory that drives urges — the same mental resource that sustains cravings.
              </p>
            </div>
          </>
        ) : (
          <>
            {/* Back to list */}
            <button onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm transition-colors">
              <ChevronLeft size={16} /> All Games
            </button>

            {/* Active game header */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-slate-900 border border-slate-700`}>
                <active.icon size={20} className={active.color} />
              </div>
              <div>
                <h1 className="text-xl font-black text-white">{active.name}</h1>
                <p className="text-slate-400 text-xs">{active.desc}</p>
              </div>
            </div>

            {/* Game container */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <active.component />
            </div>

            {/* Other games */}
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-3">Other Games</p>
              <div className="grid grid-cols-3 gap-3">
                {GAMES.filter(g => g.id !== activeId).map((game) => {
                  const { id, name, color, bg } = game;
                  const SmallIcon = game.icon;
                  return (
                  <button key={id} onClick={() => setActiveId(id)}
                    className={`rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 ${bg}`}>
                    <SmallIcon size={16} className={`${color} mb-1.5`} />
                    <p className="text-xs font-bold text-white">{name}</p>
                  </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
