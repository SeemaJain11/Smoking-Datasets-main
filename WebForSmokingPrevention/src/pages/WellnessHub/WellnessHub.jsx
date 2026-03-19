import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../../contexts/FirebaseContext';
import {
  LayoutDashboard, CalendarCheck, Wind, Phone,
  ChevronRight, Gamepad2, BookOpen,
} from 'lucide-react';
import StatsCards from './components/StatsCards';
import CheckInForm from './components/CheckInForm';
import CheckInHistory from './components/CheckInHistory';
import BreathingExercise from './components/BreathingExercise';
import TherapistForm from './components/TherapistForm';

const STORAGE_KEY = 'wellness_progress_entries';

const TABS = [
  { id: 'overview',  label: 'Overview',   icon: LayoutDashboard },
  { id: 'checkin',   label: 'Check-In',   icon: CalendarCheck },
  { id: 'breathing', label: 'Breathing',  icon: Wind },
  { id: 'therapist', label: 'Therapist',  icon: Phone },
];

export default function WellnessHub() {
  const { currentUser } = useFirebase();
  const [tab, setTab] = useState('overview');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setEntries(Array.isArray(parsed) ? parsed : []);
    } catch { setEntries([]); }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const handleSave = (entry) => {
    setEntries(prev => {
      const without = prev.filter(e => e.date !== entry.date);
      return [...without, entry];
    });
    setTab('overview');
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen">

      {/* Page header */}
      <div className="border-b border-slate-800 bg-slate-900/80">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-white">Wellness Hub</h1>
            <p className="text-xs text-slate-400 mt-0.5">Track · Breathe · Play · Connect</p>
          </div>
          <Link to="/wellness/games"
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl text-sm transition-colors">
            <Gamepad2 size={15} /> Craving Games <ChevronRight size={14} />
          </Link>
        </div>

        {/* Tab bar */}
        <div className="max-w-5xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                tab === id
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-white">
                {currentUser?.username ? `Good work, ${currentUser.username}! 👋` : 'Your Progress'}
              </h2>
              <p className="text-sm text-slate-400 mt-1">Here's your wellness summary.</p>
            </div>

            <StatsCards entries={entries} />

            {/* Quick action cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              <button onClick={() => setTab('checkin')}
                className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 text-left hover:border-emerald-500/50 transition-colors">
                <CalendarCheck size={22} className="text-emerald-400 mb-2" />
                <p className="font-bold text-white text-sm">Log Today</p>
                <p className="text-xs text-slate-400 mt-1">Record your daily check-in</p>
              </button>
              <button onClick={() => setTab('breathing')}
                className="rounded-2xl border border-sky-500/25 bg-sky-500/10 p-5 text-left hover:border-sky-500/50 transition-colors">
                <Wind size={22} className="text-sky-400 mb-2" />
                <p className="font-bold text-white text-sm">Breathing Exercise</p>
                <p className="text-xs text-slate-400 mt-1">Calm a craving in 3 minutes</p>
              </button>
              <Link to="/wellness/games"
                className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-5 text-left hover:border-orange-500/50 transition-colors block">
                <Gamepad2 size={22} className="text-orange-400 mb-2" />
                <p className="font-bold text-white text-sm">Craving Games</p>
                <p className="text-xs text-slate-400 mt-1">4 games to beat urges</p>
              </Link>
            </div>

            {/* Recent check-ins */}
            {entries.length > 0 ? (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-white text-sm">Recent Check-Ins</h3>
                  <button onClick={() => setTab('checkin')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                    View all →
                  </button>
                </div>
                <CheckInHistory entries={entries.slice(-5)} />
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-6 text-center">
                <p className="text-amber-300 font-semibold text-sm mb-1">No check-ins yet</p>
                <p className="text-amber-200/60 text-xs mb-4">
                  Start tracking your daily progress to see streaks and stats here.
                </p>
                <button onClick={() => setTab('checkin')}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors">
                  Add First Check-In
                </button>
              </div>
            )}

            {/* Blog link */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-white text-sm">Expert Advice</p>
                <p className="text-xs text-slate-400 mt-0.5">Science-backed articles on quitting, cravings, and mental health</p>
              </div>
              <Link to="/blog"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-sm transition-colors flex-shrink-0">
                <BookOpen size={14} /> Read Blog
              </Link>
            </div>
          </>
        )}

        {/* ── CHECK-IN ── */}
        {tab === 'checkin' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-white">Daily Check-In</h2>
              <p className="text-sm text-slate-400 mt-1">Log how you're feeling today to track patterns over time.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <CheckInForm onSave={handleSave} />
            </div>
            {entries.length > 0 && (
              <div>
                <h3 className="font-bold text-white text-sm mb-3">History ({entries.length} entries)</h3>
                <CheckInHistory entries={entries} />
              </div>
            )}
          </>
        )}

        {/* ── BREATHING ── */}
        {tab === 'breathing' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-white">Guided Breathing</h2>
              <p className="text-sm text-slate-400 mt-1">
                Evidence-based techniques to calm cravings and reduce stress.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <BreathingExercise />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { title: 'Reduces cravings',  desc: 'Deep breathing activates the parasympathetic nervous system, reducing nicotine urges.' },
                { title: 'Lowers stress',     desc: 'Controlled breathing reduces cortisol — a key trigger for smoking relapse.' },
                { title: 'Takes 3 minutes',   desc: 'Even one complete 4-7-8 cycle is enough to noticeably shift your mental state.' },
              ].map(({ title, desc }) => (
                <div key={title} className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                  <p className="text-sm font-bold text-white mb-1">{title}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-orange-500/20 bg-orange-500/8 p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-white text-sm">Want a game instead?</p>
                <p className="text-xs text-slate-400 mt-0.5">The Breathing Rhythm game combines breathing with a point-scoring challenge.</p>
              </div>
              <Link to="/wellness/games"
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl text-sm transition-colors flex-shrink-0">
                <Gamepad2 size={14} /> Play
              </Link>
            </div>
          </>
        )}

        {/* ── THERAPIST ── */}
        {tab === 'therapist' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-white">Talk to a Therapist</h2>
              <p className="text-sm text-slate-400 mt-1">
                Request a callback from our counseling team at a time that suits you.
              </p>
            </div>
            <div className="grid lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <TherapistForm />
              </div>
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">What to expect</p>
                  {[
                    'A certified quit-smoking counsellor will call you',
                    'Completely confidential — no judgement',
                    'Sessions last 20–30 minutes',
                    'Free for all QuitWise users',
                  ].map(item => (
                    <div key={item} className="flex items-start gap-2 mb-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                      <p className="text-xs text-slate-300">{item}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Other Resources</p>
                  <Link to="/blog" className="block text-sm text-sky-400 hover:text-sky-300 transition-colors">
                    → Expert blog articles
                  </Link>
                  <Link to="/wellness/games" className="block text-sm text-orange-400 hover:text-orange-300 transition-colors">
                    → Craving games
                  </Link>
                  <button onClick={() => setTab('breathing')} className="block text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
                    → Guided breathing
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

