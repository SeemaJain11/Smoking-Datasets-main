import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useFirebase } from '../../contexts/FirebaseContext';
import { apiFetch } from '../../utils/api';
import {
  Brain, FileText, TrendingUp, Shield, Heart, BookOpen,
  ArrowRight, CheckCircle, Star, Quote, ChevronDown,
  Cigarette, DollarSign, Clock, Award, Users, Zap,
  BarChart2, MessageCircle, Smartphone, Lock
} from 'lucide-react';

// ── Data ─────────────────────────────────────────────────────────────────────

const FEATURES = [
  { icon: Brain,      color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', title: 'AI-Powered Analysis',   desc: 'ML model analyses 11+ health & lifestyle factors to predict your personal quit-success probability.' },
  { icon: FileText,   color: 'text-sky-400',     bg: 'bg-sky-500/10 border-sky-500/20',         title: 'Personalised PDF Reports', desc: 'Download a bespoke cessation plan with step-by-step actions tailored to your history and profile.' },
  { icon: TrendingUp, color: 'text-violet-400',  bg: 'bg-violet-500/10 border-violet-500/20',   title: 'Live Progress Dashboard', desc: 'Real-time smoke-free counter, money saved, cigarettes avoided, and 9-stage health recovery timeline.' },
  { icon: Heart,      color: 'text-pink-400',    bg: 'bg-pink-500/10 border-pink-500/20',       title: 'Wellness Hub',            desc: 'Breathing exercises, meditation routines, and craving-management techniques — all in one place.' },
  { icon: BookOpen,   color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20',     title: 'Expert Blog',             desc: 'Science-backed articles covering quit methods, mental health, nutrition, and success stories.' },
  { icon: Shield,     color: 'text-teal-400',    bg: 'bg-teal-500/10 border-teal-500/20',       title: 'Secure & Private',        desc: 'Your health data is encrypted at rest and never shared. Delete your account and data any time.' },
  { icon: BarChart2,  color: 'text-rose-400',    bg: 'bg-rose-500/10 border-rose-500/20',       title: 'Report History',          desc: 'All your past reports stored securely — compare progress over multiple quit attempts.' },
  { icon: Smartphone, color: 'text-indigo-400',  bg: 'bg-indigo-500/10 border-indigo-500/20',   title: 'Mobile-First Design',     desc: 'Works flawlessly on any device. Track your journey from your phone wherever you are.' },
  { icon: Lock,       color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/20',   title: 'Admin & Support',         desc: 'Dedicated admin panel allows support staff to assist, broadcast messages, and moderate content.' },
];

const STEPS = [
  { num: '01', color: 'from-emerald-500 to-teal-500', icon: FileText,   title: 'Build Your Profile',  desc: 'Fill a 2-minute questionnaire covering your smoking history, health vitals, and lifestyle habits.' },
  { num: '02', color: 'from-sky-500 to-blue-500',     icon: Brain,      title: 'Get Your AI Report',  desc: 'Our model calculates your quit-success probability and generates a personalised cessation plan PDF.' },
  { num: '03', color: 'from-violet-500 to-purple-500',icon: TrendingUp, title: 'Track & Improve',     desc: 'Monitor smoke-free days, cigarettes avoided, money saved, and health milestones in real time.' },
];

const TESTIMONIALS = [
  { name: 'Priya S.', location: 'Pune', stars: 5, text: 'The AI report was shockingly accurate. It identified stress as my main trigger and the plan it created helped me stay smoke-free for over 3 months now.' },
  { name: 'Rohan M.', location: 'Bangalore', stars: 5, text: "I've tried quitting 4 times before. The progress dashboard showing my money saved was the motivation I never had. ₹6,200 saved in 40 days!" },
  { name: 'Anjali K.', location: 'Mumbai', stars: 5, text: 'The wellness hub exercises genuinely helped with cravings. And the daily quotes kept me going on tough days. Highly recommend to anyone serious about quitting.' },
  { name: 'Vikram T.', location: 'Delhi', stars: 4, text: 'Clean, fast, and actually useful. The PDF report gave me something concrete to share with my doctor. No other app I tried did that.' },
];

const FAQ = [
  { q: 'Is QuitWise completely free?', a: 'Yes. Account creation, report generation, progress tracking, and the wellness hub are all completely free with no hidden charges.' },
  { q: 'How accurate is the AI quit-probability?', a: 'Our model is trained on smoking cessation datasets and accounts for 11+ personal factors. It gives a reliable estimate, though individual results vary. Even a low score just means you need extra support — which we provide.' },
  { q: 'Can I download my cessation report?', a: 'Yes. Every report is generated as a professionally formatted PDF that you can download, print, or share with your doctor immediately after generation.' },
  { q: 'Is my health data private?', a: 'Absolutely. All health data is encrypted. We never sell or share your information with third parties. You can delete your account and all associated data at any time.' },
  { q: 'What happens after I quit? Can I still use the app?', a: 'Yes! The dashboard tracks your complete quit journey — smoke-free days, health milestones (from 20 minutes to 1 year), health recovery progress, and money saved.' },
  { q: 'Does the app work on mobile?', a: 'QuitWise is a mobile-first progressive web app. It works on any modern smartphone or tablet browser with no installation required.' },
];

const COMPARISON = [
  { feature: 'AI quit-probability score',   qw: true,  nicoApp: false, generic: false },
  { feature: 'Personalised PDF report',     qw: true,  nicoApp: true,  generic: false },
  { feature: 'Live smoke-free dashboard',   qw: true,  nicoApp: true,  generic: true  },
  { feature: 'Health milestone timeline',   qw: true,  nicoApp: false, generic: true  },
  { feature: 'Money & cigarettes counter',  qw: true,  nicoApp: true,  generic: true  },
  { feature: 'Wellness hub & exercises',    qw: true,  nicoApp: false, generic: false },
  { feature: 'Expert blog library',         qw: true,  nicoApp: false, generic: false },
  { feature: 'Report history archive',      qw: true,  nicoApp: false, generic: false },
  { feature: 'Fully free',                  qw: true,  nicoApp: false, generic: true  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function useCountUp(target, duration = 1800) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        setVal(Math.floor(p * target));
        if (p < 1) requestAnimationFrame(tick);
        else setVal(target);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);
  return [val, ref];
}

function StarRow({ n }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className={i < n ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
      ))}
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white hover:bg-slate-800/60 transition-colors"
      >
        {q}
        <ChevronDown size={16} className={`text-slate-400 flex-shrink-0 ml-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed border-t border-slate-800 pt-3">
          {a}
        </div>
      )}
    </div>
  );
}

// Inline SVG illustrations
function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-lg opacity-90">
      {/* Phone frame */}
      <rect x="140" y="20" width="200" height="340" rx="24" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
      <rect x="152" y="34" width="176" height="312" rx="16" fill="#0f172a"/>
      {/* Screen content – smoke free card */}
      <rect x="162" y="50" width="156" height="60" rx="10" fill="#064e3b"/>
      <text x="240" y="75" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">🗓 Smoke-Free</text>
      <text x="240" y="95" textAnchor="middle" fill="white" fontSize="20" fontWeight="900">42 days</text>
      {/* Money card */}
      <rect x="162" y="120" width="72" height="55" rx="8" fill="#1e3a5f"/>
      <text x="198" y="142" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="600">💰 Saved</text>
      <text x="198" y="161" textAnchor="middle" fill="white" fontSize="13" fontWeight="900">₹5,460</text>
      {/* Cigarettes card */}
      <rect x="246" y="120" width="72" height="55" rx="8" fill="#3b1f29"/>
      <text x="282" y="142" textAnchor="middle" fill="#f9a8d4" fontSize="8" fontWeight="600">🚭 Avoided</text>
      <text x="282" y="161" textAnchor="middle" fill="white" fontSize="13" fontWeight="900">840</text>
      {/* Progress bar section */}
      <rect x="162" y="186" width="156" height="70" rx="8" fill="#1e293b"/>
      <text x="172" y="202" fill="#94a3b8" fontSize="8">Health Recovery</text>
      <text x="295" y="202" fill="#34d399" fontSize="8">7 / 9 milestones</text>
      <rect x="172" y="208" width="136" height="6" rx="3" fill="#334155"/>
      <rect x="172" y="208" width="106" height="6" rx="3" fill="url(#bar)"/>
      <text x="172" y="230" fill="#86efac" fontSize="7.5">✓ 20 min  ✓ 12h  ✓ 48h  ✓ 72h</text>
      <text x="172" y="242" fill="#86efac" fontSize="7.5">✓ 2 weeks  ✓ 1 month  ✓ 3 months</text>
      <text x="172" y="254" fill="#94a3b8" fontSize="7.5">○ 6 months  ○ 1 year</text>
      {/* Quote card */}
      <rect x="162" y="268" width="156" height="48" rx="8" fill="#2e1065"/>
      <text x="172" y="284" fill="#a78bfa" fontSize="7.5" fontWeight="600">✨ Daily Inspiration</text>
      <text x="172" y="298" fill="#e2e8f0" fontSize="7">"Every cigarette not smoked</text>
      <text x="172" y="308" fill="#e2e8f0" fontSize="7">is a victory."</text>
      {/* Glow effects */}
      <circle cx="240" cy="190" r="120" fill="rgba(16,185,129,0.04)"/>
      <defs>
        <linearGradient id="bar" x1="172" y1="0" x2="308" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399"/>
          <stop offset="100%" stopColor="#2dd4bf"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function ReportIllustration() {
  return (
    <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-md">
      {/* Paper */}
      <rect x="60" y="20" width="300" height="280" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
      <rect x="60" y="20" width="300" height="44" rx="12" fill="#065f46"/>
      <rect x="60" y="52" width="300" height="12" rx="0" fill="#065f46"/>
      <text x="210" y="47" textAnchor="middle" fill="white" fontSize="11" fontWeight="900">SMOKING CESSATION REPORT</text>
      {/* Probability ring */}
      <circle cx="140" cy="130" r="40" fill="none" stroke="#334155" strokeWidth="8"/>
      <circle cx="140" cy="130" r="40" fill="none" stroke="#34d399" strokeWidth="8"
        strokeDasharray="188" strokeDashoffset="47" strokeLinecap="round"
        transform="rotate(-90 140 130)"/>
      <text x="140" y="126" textAnchor="middle" fill="white" fontSize="16" fontWeight="900">75%</text>
      <text x="140" y="140" textAnchor="middle" fill="#94a3b8" fontSize="7">Quit Success</text>
      {/* Right side info */}
      <text x="220" y="100" fill="#94a3b8" fontSize="8">Name</text>
      <text x="220" y="112" fill="white" fontSize="9" fontWeight="600">Ravi Kumar, 34 · Male</text>
      <text x="220" y="126" fill="#94a3b8" fontSize="8">Smoking History</text>
      <text x="220" y="138" fill="white" fontSize="9">12 cigs/day · 8 years</text>
      <text x="220" y="152" fill="#94a3b8" fontSize="8">Generated By</text>
      <text x="220" y="164" fill="#34d399" fontSize="9" fontWeight="600">AI Model</text>
      {/* Divider */}
      <line x1="80" y1="180" x2="340" y2="180" stroke="#334155" strokeWidth="1"/>
      {/* Plan lines */}
      <text x="80" y="198" fill="#64748b" fontSize="8" fontWeight="700">RECOMMENDED ACTIONS</text>
      {['Set a quit date within 2 weeks', 'Try NRT patches — low nicotine dependence detected', 'Avoid stress triggers: work deadlines & social events', 'Join the QuitWise wellness program', 'Track daily progress on the dashboard'].map((line, i) => (
        <g key={i}>
          <circle cx="88" cy={215 + i * 16} r="3" fill="#34d399"/>
          <text x="96" y={219 + i * 16} fill="#cbd5e1" fontSize="8">{line}</text>
        </g>
      ))}
    </svg>
  );
}

function LiveReportCard({ user }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/reports/user', { auth: true })
      .then(res => {
        const list = res.data || res.reports || [];
        // pick the most recent
        const sorted = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setReport(sorted[0] || null);
      })
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, []);

  const sh = user?.profile?.smokingHistory || {};
  const name = user?.username || 'You';
  const age  = user?.age  || '—';
  const gender = user?.gender || '';

  // Use report data if available, otherwise fall back to profile
  const prob      = report?.prediction?.quit_probability;
  const probStr   = prob != null ? `${prob.toFixed(1)}%` : '—';
  const cpd       = report?.userData?.cigarettes_per_day ?? sh.cigarettesPerDay ?? '—';
  const yrs       = report?.userData?.years_smoking     ?? sh.yearsSmoked       ?? '—';
  const genBy     = report?.prediction?.generated_by    ?? (report ? 'AI Model' : null);
  const reportDate = report?.createdAt
    ? new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  // Probability ring maths (circumference of r=40 circle ≈ 251.3)
  const C = 2 * Math.PI * 40;
  const offset = prob != null ? C - (prob / 100) * C : C;
  const ringColor = prob == null ? '#475569' : prob >= 60 ? '#34d399' : prob >= 40 ? '#fbbf24' : '#f87171';

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-800 px-5 py-3 flex items-center justify-between">
        <span className="text-white font-black text-sm tracking-wider uppercase">Smoking Cessation Report</span>
        {reportDate && <span className="text-emerald-300 text-xs">{reportDate}</span>}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
          <span className="animate-pulse">Loading your report…</span>
        </div>
      ) : (
        <div className="p-5 space-y-4">
          {/* Probability + user info row */}
          <div className="flex items-center gap-5">
            {/* Ring */}
            <div className="relative flex-shrink-0">
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#1e293b" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={ringColor} strokeWidth="10"
                  strokeDasharray={C}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
                <text x="50" y="46" textAnchor="middle" fill="white" fontSize="16" fontWeight="900">{probStr}</text>
                <text x="50" y="60" textAnchor="middle" fill="#94a3b8" fontSize="8">Quit Success</text>
              </svg>
            </div>
            {/* Info */}
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Name</p>
                <p className="text-white font-semibold">{name}{age !== '—' ? `, ${age}` : ''}{gender ? ` · ${gender}` : ''}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Smoking History</p>
                <p className="text-white font-semibold">
                  {cpd !== '—' ? `${cpd} cigs/day` : '—'}
                  {yrs !== '—' ? ` · ${yrs} yr` : ''}
                </p>
              </div>
              {genBy && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Generated By</p>
                  <p className="text-emerald-400 font-semibold capitalize">{genBy}</p>
                </div>
              )}
            </div>
          </div>

          {/* No report yet prompt */}
          {!report && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 text-center">
              <p className="text-amber-300 text-sm font-semibold mb-1">No report generated yet</p>
              <p className="text-amber-200/60 text-xs mb-3">Generate your first AI cessation report to see personalised recommendations here.</p>
              <Link to="/dashboard" className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-colors">
                Generate Report <ArrowRight size={12} />
              </Link>
            </div>
          )}

          {/* Actions from latest report */}
          {report?.cessationPlan?.actions?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Recommended Actions</p>
              <ul className="space-y-1.5">
                {report.cessationPlan.actions.slice(0, 4).map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="mt-0.5 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report && (
            <Link
              to="/dashboard"
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
            >
              View Full Report <ArrowRight size={13} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

// ── User stats helpers ────────────────────────────────────────────────────────

const MILESTONES = [
  { hours: 0.33,  label: '20 minutes' },
  { hours: 12,    label: '12 hours'   },
  { hours: 48,    label: '48 hours'   },
  { hours: 72,    label: '72 hours'   },
  { hours: 336,   label: '2 weeks'    },
  { hours: 720,   label: '1 month'    },
  { hours: 2160,  label: '3 months'   },
  { hours: 4320,  label: '6 months'   },
  { hours: 8760,  label: '1 year'     },
];

function UserHeroCard({ user }) {
  const tracker = user?.profile?.quitTracking || {};
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const parsedQuit = tracker.quitStartDate ? new Date(tracker.quitStartDate) : null;
  const valid = parsedQuit && !isNaN(parsedQuit.getTime());
  const ms = valid ? Math.max(0, now - parsedQuit) : 0;
  const hours = ms / 3600000;
  const days = Math.floor(ms / 86400000);
  const cpd = Math.max(0, Number(tracker.cigarettesPerDay) || 0);
  const cost = Math.max(0, Number(tracker.costPerCigarette) || 0);
  const cigsAvoided = Math.round(days * cpd);
  const saved = Math.round(cigsAvoided * cost);
  const completed = MILESTONES.filter(m => hours >= m.hours).length;
  const next = MILESTONES.find(m => hours < m.hours);

  if (!valid) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
        <p className="text-amber-300 font-bold mb-2">Quit tracker not set up yet</p>
        <p className="text-amber-200/70 text-sm mb-4">Set your quit date to see live stats here.</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm transition-colors">
          Set Up Now <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/80 backdrop-blur p-6 space-y-5">
      {/* Smoke-free days hero */}
      <div className="text-center py-3">
        <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">🗓 Smoke-Free</p>
        <p className="text-6xl font-black text-white tabular-nums">{days}</p>
        <p className="text-slate-400 text-sm mt-1">{days === 1 ? 'day' : 'days'} without a cigarette</p>
      </div>

      {/* Three stat chips */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-4 text-center">
          <p className="text-xs text-sky-400 font-semibold mb-1">💰 Money Saved</p>
          <p className="text-xl font-black text-white">₹{saved.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-center">
          <p className="text-xs text-rose-400 font-semibold mb-1">🚭 Avoided</p>
          <p className="text-xl font-black text-white">{cigsAvoided.toLocaleString()} cigs</p>
        </div>
      </div>

      {/* Milestone progress */}
      <div className="bg-slate-800/60 rounded-xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-slate-400 font-semibold">Health Milestones</span>
          <span className="text-xs text-emerald-400 font-bold">{completed} / {MILESTONES.length}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
            style={{ width: `${(completed / MILESTONES.length) * 100}%` }}
          />
        </div>
        {next && (
          <p className="text-xs text-slate-500 mt-2">Next: <span className="text-slate-300">{next.label}</span></p>
        )}
        {!next && (
          <p className="text-xs text-emerald-400 mt-2 font-semibold">🏆 All milestones reached!</p>
        )}
      </div>

      <Link
        to="/dashboard"
        className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl transition-colors text-sm"
      >
        Open Full Dashboard <ArrowRight size={15} />
      </Link>
    </div>
  );
}

function UserStatsBar({ user }) {
  const tracker = user?.profile?.quitTracking || {};
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const parsedQuit = tracker.quitStartDate ? new Date(tracker.quitStartDate) : null;
  const valid = parsedQuit && !isNaN(parsedQuit.getTime());
  const ms = valid ? Math.max(0, now - parsedQuit) : 0;
  const hours = ms / 3600000;
  const days = Math.floor(ms / 86400000);
  const cpd = Math.max(0, Number(tracker.cigarettesPerDay) || 0);
  const cost = Math.max(0, Number(tracker.costPerCigarette) || 0);
  const cigsAvoided = Math.round(days * cpd);
  const saved = Math.round(cigsAvoided * cost);
  const completed = MILESTONES.filter(m => hours >= m.hours).length;

  return (
    <>
      <div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <TrendingUp size={18} className="text-emerald-400" />
          <p className="text-3xl font-black text-white tabular-nums">{valid ? days : '—'}</p>
        </div>
        <p className="text-sm text-slate-400">Smoke-Free Days</p>
      </div>
      <div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <Cigarette size={18} className="text-rose-400" />
          <p className="text-3xl font-black text-white tabular-nums">{valid ? cigsAvoided.toLocaleString() : '—'}</p>
        </div>
        <p className="text-sm text-slate-400">Cigarettes Avoided</p>
      </div>
      <div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <DollarSign size={18} className="text-amber-400" />
          <p className="text-3xl font-black text-white tabular-nums">{valid ? `₹${saved.toLocaleString('en-IN')}` : '—'}</p>
        </div>
        <p className="text-sm text-slate-400">Money Saved</p>
      </div>
      <div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <Award size={18} className="text-violet-400" />
          <p className="text-3xl font-black text-white tabular-nums">{valid ? `${completed}/9` : '—'}</p>
        </div>
        <p className="text-sm text-slate-400">Milestones Reached</p>
      </div>
    </>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  const { currentUser } = useFirebase();

  const [reports, reportsRef]     = useCountUp(1240);
  const [users, usersRef]         = useCountUp(680);
  const [cigarettes, cigRef]      = useCountUp(890000);
  const [moneySaved, moneyRef]    = useCountUp(53000000);

  return (
    <div className="bg-slate-950 text-slate-100 overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        {/* Animated gradient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[55vw] h-[55vw] rounded-full bg-emerald-600/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] rounded-full bg-sky-600/10 blur-[100px]" />
          <div className="absolute top-[40%] left-[50%] w-[30vw] h-[30vw] rounded-full bg-violet-600/8 blur-[90px]" />
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-20 w-full grid lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div>
            {currentUser ? (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold mb-8 border border-emerald-500/25 tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                Welcome back, {currentUser.username}!
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold mb-8 border border-emerald-500/25 tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                Free · AI-Powered · Made for India
              </span>
            )}

            {currentUser ? (
              <h1 className="text-5xl md:text-6xl lg:text-[4.25rem] font-black leading-[1.04] tracking-tight">
                Your journey<br />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                  continues
                </span>{' '}today
              </h1>
            ) : (
              <h1 className="text-5xl md:text-6xl lg:text-[4.25rem] font-black leading-[1.04] tracking-tight">
                Quit Smoking<br />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                  with Science
                </span>{' '}
                &amp; Support
              </h1>
            )}

            <p className="mt-6 text-lg text-slate-400 max-w-xl leading-relaxed">
              {currentUser
                ? 'Your live stats are right here. Keep going — every smoke-free hour counts.'
                : 'Get a personalised AI cessation report, track your health recovery in real time, and access expert wellness resources — completely free.'}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to={currentUser ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition-all shadow-[0_0_32px_rgba(16,185,129,0.35)] hover:shadow-[0_0_45px_rgba(16,185,129,0.5)] text-base"
              >
                {currentUser ? 'Open Full Dashboard' : 'Start Free Today'}
                <ArrowRight size={18} />
              </Link>
              {!currentUser && (
                <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-slate-700 hover:border-emerald-500/50 text-slate-300 font-bold transition-all text-base hover:text-white">
                  Log in
                </Link>
              )}
              {currentUser && (
                <Link to="/reports" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-slate-700 hover:border-sky-500/50 text-slate-300 font-bold transition-all text-base hover:text-white">
                  <FileText size={16} /> View Reports
                </Link>
              )}
            </div>

            {!currentUser && (
              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
                {['No credit card', 'Free forever', 'PDF reports', 'Works on mobile'].map(t => (
                  <span key={t} className="flex items-center gap-2 text-sm text-slate-400">
                    <CheckCircle size={14} className="text-emerald-500 flex-shrink-0" /> {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right panel: real stats for logged-in, illustration for guests */}
          <div className="flex justify-center lg:justify-end">
            {currentUser ? <UserHeroCard user={currentUser} /> : <HeroIllustration />}
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500 animate-bounce">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <ChevronDown size={16} />
        </div>
      </section>

      {/* ── LIVE STATS ───────────────────────────────────────────────────── */}
      <section className="border-y border-slate-800 bg-slate-900/60 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {currentUser ? (
            // Logged-in: show the user's own real stats across all 4 cells
            <UserStatsBar user={currentUser} />
          ) : (
            // Guest: show platform-wide animated counters
            <>
              <div ref={reportsRef}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <FileText size={18} className="text-emerald-400" />
                  <p className="text-3xl font-black text-white tabular-nums">{reports.toLocaleString()}+</p>
                </div>
                <p className="text-sm text-slate-400">Reports Generated</p>
              </div>
              <div ref={usersRef}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Users size={18} className="text-sky-400" />
                  <p className="text-3xl font-black text-white tabular-nums">{users.toLocaleString()}+</p>
                </div>
                <p className="text-sm text-slate-400">Active Users</p>
              </div>
              <div ref={cigRef}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Cigarette size={18} className="text-rose-400" />
                  <p className="text-3xl font-black text-white tabular-nums">{(cigarettes / 1000).toFixed(0)}K+</p>
                </div>
                <p className="text-sm text-slate-400">Cigarettes Avoided</p>
              </div>
              <div ref={moneyRef}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <DollarSign size={18} className="text-amber-400" />
                  <p className="text-3xl font-black text-white tabular-nums">₹{(moneySaved / 1000000).toFixed(1)}M+</p>
                </div>
                <p className="text-sm text-slate-400">Money Saved</p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em]">How It Works</span>
          <h2 className="mt-3 text-3xl md:text-5xl font-black">Three steps to a smoke-free life</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-16 left-[31%] w-[38%] h-0.5 bg-gradient-to-r from-emerald-500/40 via-sky-500/40 to-violet-500/40" />

          {STEPS.map((s) => (
            <div key={s.num} className="group bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl p-8 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900">
              <div className={`absolute -top-6 -right-6 w-28 h-28 rounded-full bg-gradient-to-br ${s.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} mb-5 shadow-lg`}>
                <s.icon size={22} className="text-white" />
              </div>
              <span className={`text-5xl font-black bg-gradient-to-r ${s.color} bg-clip-text text-transparent block mb-3 leading-none`}>{s.num}</span>
              <h3 className="text-lg font-bold text-white mb-3">{s.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── REPORT PREVIEW ───────────────────────────────────────────────── */}
      <section className="bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-xs font-bold text-sky-400 uppercase tracking-[0.2em]">Your Personalised Report</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-black leading-tight">
              More than a probability —<br />
              <span className="text-sky-400">a full action plan</span>
            </h2>
            <p className="mt-5 text-slate-400 leading-relaxed">
              Every report includes your quit-success probability, identified risk factors, and a concrete step-by-step cessation strategy — all generated in seconds and downloadable as a professional PDF you can share with your doctor.
            </p>
            <ul className="mt-8 space-y-3">
              {[
                'Quit-success probability score (0–100%)',
                'Identified personal risk & support factors',
                'Personalised NRT & medication recommendations',
                'Trigger-specific coping strategies',
                'Shareable, printable PDF format',
                'Stored in your private report history',
              ].map(item => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                  <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to={currentUser ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl transition-colors shadow-lg"
            >
              Generate My Report <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex justify-center">
            {currentUser ? <LiveReportCard user={currentUser} /> : <ReportIllustration />}
          </div>
        </div>
      </section>

      {/* ── HEALTH MILESTONES ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-violet-400 uppercase tracking-[0.2em]">Real-Time Health Recovery</span>
          <h2 className="mt-3 text-3xl md:text-4xl font-black">Your body heals — we track it</h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">From the moment you quit, QuitWise shows your progress through 9 evidence-based health milestones in real time.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { time: '20 minutes',  icon: '❤️', benefit: 'Heart rate & blood pressure drop toward normal.' },
            { time: '12 hours',    icon: '🫁', benefit: 'Carbon monoxide level in blood returns to normal.' },
            { time: '48 hours',    icon: '👃', benefit: 'Nicotine fully cleared; taste & smell improve.' },
            { time: '72 hours',    icon: '🌬️', benefit: 'Bronchial tubes relax; breathing is easier.' },
            { time: '2 weeks',     icon: '🏃', benefit: 'Circulation improves; physical activity gets easier.' },
            { time: '1 month',     icon: '💪', benefit: 'Coughing & shortness of breath decrease.' },
            { time: '3 months',    icon: '🫀', benefit: 'Lung function and stamina improve significantly.' },
            { time: '6 months',    icon: '🧠', benefit: 'Stress-induced cravings reduce substantially.' },
            { time: '1 year',      icon: '🏆', benefit: 'Heart disease risk is halved versus a continuing smoker.' },
          ].map(({ time, icon, benefit }) => (
            <div key={time} className="flex items-start gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-violet-500/30 transition-colors">
              <span className="text-2xl flex-shrink-0">{icon}</span>
              <div>
                <p className="text-sm font-bold text-violet-300">{time}</p>
                <p className="text-xs text-slate-400 mt-0.5">{benefit}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES GRID ────────────────────────────────────────────────── */}
      <section className="bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-[0.2em]">Features</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-black">Everything you need to quit — for real</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, color, bg, title, desc }) => (
              <div key={title} className={`group rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${bg}`}>
                <div className={`mb-4 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900/60`}>
                  <Icon size={20} className={color} />
                </div>
                <h3 className="font-bold text-white mb-2 text-base">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ─────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em]">Why QuitWise</span>
          <h2 className="mt-3 text-3xl md:text-4xl font-black">How we compare</h2>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900">
                <th className="text-left px-5 py-4 font-semibold text-slate-400">Feature</th>
                <th className="px-5 py-4 text-center font-bold text-emerald-400">QuitWise</th>
                <th className="px-5 py-4 text-center font-medium text-slate-400">Other Quit Apps</th>
                <th className="px-5 py-4 text-center font-medium text-slate-400">Generic Trackers</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(({ feature, qw, nicoApp, generic }, i) => (
                <tr key={feature} className={`border-b border-slate-800 ${i % 2 === 0 ? '' : 'bg-slate-900/40'}`}>
                  <td className="px-5 py-3.5 text-slate-300">{feature}</td>
                  <td className="px-5 py-3.5 text-center">{qw ? <span className="text-emerald-400 text-lg">✓</span> : <span className="text-slate-700">—</span>}</td>
                  <td className="px-5 py-3.5 text-center">{nicoApp ? <span className="text-slate-400">✓</span> : <span className="text-slate-700">—</span>}</td>
                  <td className="px-5 py-3.5 text-center">{generic ? <span className="text-slate-400">✓</span> : <span className="text-slate-700">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-bold text-pink-400 uppercase tracking-[0.2em]">Testimonials</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-black">Real people. Real results.</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map(({ name, location, stars, text }) => (
              <div key={name} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4 hover:border-slate-600 transition-colors">
                <Quote size={20} className="text-emerald-500/50" />
                <p className="text-sm text-slate-300 leading-relaxed flex-1">"{text}"</p>
                <div>
                  <StarRow n={stars} />
                  <p className="text-sm font-bold text-white mt-2">{name}</p>
                  <p className="text-xs text-slate-500">{location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HEALTH IMPACT BANNER ─────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-8 md:p-12 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <Zap size={32} className="text-yellow-400 mx-auto mb-3" />
            <p className="text-2xl font-black text-white">20 minutes</p>
            <p className="text-slate-400 text-sm mt-1">Time after quitting when your heart rate drops</p>
          </div>
          <div>
            <Award size={32} className="text-emerald-400 mx-auto mb-3" />
            <p className="text-2xl font-black text-white">50% lower</p>
            <p className="text-slate-400 text-sm mt-1">Heart disease risk after just 1 year smoke-free</p>
          </div>
          <div>
            <Clock size={32} className="text-sky-400 mx-auto mb-3" />
            <p className="text-2xl font-black text-white">10+ years</p>
            <p className="text-slate-400 text-sm mt-1">Added life expectancy for long-term quitters</p>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-3xl mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-[0.2em]">FAQ</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-black">Common questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map(item => <FaqItem key={item.q} {...item} />)}
          </div>
          <p className="text-center text-slate-500 text-sm mt-8">
            Still have questions?{' '}
            <Link to="/contact" className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium">Contact our support team →</Link>
          </p>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-700 via-teal-600 to-sky-700" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.08),transparent_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
          <div className="relative px-8 md:px-16 py-16 text-center">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
              Ready to finally quit?<br />
              <span className="text-emerald-100">Your plan is one click away.</span>
            </h2>
            <p className="text-emerald-100/80 text-lg mb-10 max-w-xl mx-auto">
              Join hundreds of people using QuitWise to take control of their health. Free, personalised, and built for India.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to={currentUser ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 px-9 py-4 bg-white text-emerald-800 font-extrabold rounded-xl hover:bg-emerald-50 transition-colors shadow-xl text-base"
              >
                {currentUser ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight size={18} />
              </Link>
              <Link to="/blog" className="inline-flex items-center gap-2 px-9 py-4 border-2 border-white/40 text-white font-bold rounded-xl hover:border-white hover:bg-white/10 transition-all text-base">
                <BookOpen size={18} /> Read the Blog
              </Link>
            </div>
            <p className="text-emerald-100/60 text-xs mt-6">No credit card required · Free forever · Cancel any time</p>
          </div>
        </div>
      </section>

      {/* ── FLOATING CTA (Mobile) ─────────────────────────────────────────── */}
      {!currentUser && (
        <div className="fixed bottom-0 left-0 right-0 md:hidden bg-slate-900/95 backdrop-blur border-t border-slate-800 px-4 py-3 z-40">
          <Link
            to="/register"
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl transition-colors shadow-lg shadow-emerald-500/30"
          >
            Start Free Today <ArrowRight size={16} />
          </Link>
        </div>
      )}

    </div>
  );
}

