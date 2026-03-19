import { useState, useEffect } from 'react';
import { CheckCircle2, Clock, Target, Save, Flame, TrendingUp, Loader2, Settings2, AlertCircle, X } from 'lucide-react';
import { useFirebase } from '../../../contexts/FirebaseContext';
import DailyQuoteCard from './DailyQuoteCard';
import { apiFetch } from '../../../utils/api';

// ── constants ─────────────────────────────────────────────────────────────────
const MILESTONES = [
  { hours: 0.33,  label: '20 minutes', benefit: 'Heart rate & blood pressure begin dropping toward normal.' },
  { hours: 12,    label: '12 hours',   benefit: 'Carbon monoxide in blood returns to normal — oxygen improves.' },
  { hours: 48,    label: '48 hours',   benefit: 'Nicotine fully cleared; taste and smell start sharpening.' },
  { hours: 72,    label: '72 hours',   benefit: 'Bronchial tubes relax; breathing feels noticeably easier.' },
  { hours: 336,   label: '2 weeks',    benefit: 'Circulation improves; physical activity becomes easier.' },
  { hours: 720,   label: '1 month',    benefit: 'Coughing and shortness of breath decrease.' },
  { hours: 2160,  label: '3 months',   benefit: 'Lung function and overall stamina improve significantly.' },
  { hours: 4380,  label: '6 months',   benefit: 'Stress-induced cravings reduce substantially.' },
  { hours: 8760,  label: '1 year',     benefit: 'Heart disease risk is half that of a continuing smoker.' },
];

// ── helpers ───────────────────────────────────────────────────────────────────
function formatDuration(ms) {
  if (ms <= 0) return { main: '0', sub: 'days' };
  const days = Math.floor(ms / 86400000);
  const hrs  = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  if (days > 0)  return { main: String(days), sub: `days  ${hrs}h ${mins}m` };
  if (hrs > 0)   return { main: String(hrs),  sub: `hours  ${mins}m` };
  return { main: String(mins), sub: 'minutes' };
}

function formatTimeAway(ms) {
  const days = Math.floor(ms / 86400000);
  const hrs  = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  if (days > 0) return `${days}d ${hrs}h away`;
  if (hrs > 0)  return `${hrs}h ${mins}m away`;
  return 'very soon';
}

// ── Input primitive ────────────────────────────────────────────────────────────
function Field({ label, hint, children }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</label>
        {hint && <span style={{ fontSize: 11, color: '#94a3b8' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Inp({ focused, setFocused, ...props }) {
  return (
    <input
      {...props}
      style={{ width: '100%', border: `1.5px solid ${focused ? '#10b981' : '#e2e8f0'}`, borderRadius: 10, padding: '10px 13px', fontSize: 14, color: '#1e293b', background: '#fff', outline: 'none', boxSizing: 'border-box', boxShadow: focused ? '0 0 0 3px rgba(16,185,129,0.12)' : 'none', fontFamily: 'inherit', transition: 'border-color 0.15s, box-shadow 0.15s' }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function TrackerInput({ label, hint, ...props }) {
  const [focused, setFocused] = useState(false);
  return <Field label={label} hint={hint}><Inp focused={focused} setFocused={setFocused} {...props} /></Field>;
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, mainValue, subValue, accent, empty }) {
  return (
    <div style={{ background: '#fff', border: `1.5px solid ${empty ? '#e2e8f0' : accent + '33'}`, borderRadius: 14, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: empty ? '#f8fafc' : accent + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} color={empty ? '#cbd5e1' : accent} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: empty ? '#cbd5e1' : '#0f172a', lineHeight: 1, letterSpacing: '-0.02em' }}>
          {mainValue}
        </p>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 500, color: empty ? '#cbd5e1' : accent, marginTop: 4 }}>
          {subValue}
        </p>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{label}</p>
    </div>
  );
}

// ── Milestone Timeline ────────────────────────────────────────────────────────
function MilestoneRow({ m, done, isCurrent, isNext }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 10, background: done ? '#f0fdf4' : isCurrent ? '#fffbeb' : '#fafafa', border: `1px solid ${done ? '#bbf7d0' : isCurrent ? '#fde68a' : '#f1f5f9'}`, transition: 'all 0.15s' }}>
      {/* icon */}
      <div style={{ flexShrink: 0, width: 28, height: 28, borderRadius: '50%', background: done ? '#dcfce7' : isCurrent ? '#fef3c7' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {done
          ? <CheckCircle2 size={15} color="#16a34a" />
          : isCurrent
          ? <Target size={14} color="#d97706" />
          : <Clock size={14} color="#cbd5e1" />}
      </div>
      {/* text */}
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: done ? '#15803d' : isCurrent ? '#92400e' : '#94a3b8' }}>
          {m.label}
          {isCurrent && !done && <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 500, color: '#d97706', background: '#fef3c7', padding: '1px 7px', borderRadius: 20 }}>Next goal</span>}
        </p>
        <p style={{ margin: 0, fontSize: 12, color: done ? '#16a34a' : isCurrent ? '#b45309' : '#94a3b8', marginTop: 2 }}>{m.benefit}</p>
      </div>
      {done && <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', flexShrink: 0, marginTop: 2 }}>✓</span>}
    </div>
  );
}

// ── Setup Banner ──────────────────────────────────────────────────────────────
function SetupBanner({ onSetup }) {
  return (
    <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fef3c7)', border: '1.5px solid #fde68a', borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fef3c7', border: '1.5px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <AlertCircle size={19} color="#d97706" />
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#92400e' }}>Tracker not set up</p>
          <p style={{ margin: 0, fontSize: 12, color: '#b45309', marginTop: 2 }}>Add your quit date to start tracking your smoke-free journey.</p>
        </div>
      </div>
      <button
        onClick={onSetup}
        style={{ padding: '8px 16px', background: '#d97706', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
      >
        Set up now →
      </button>
    </div>
  );
}

// ── Tracker Settings Panel ────────────────────────────────────────────────────
function TrackerPanel({ quitDate, setQuitDate, cpd, setCpd, cost, setCost, saving, saveMsg, onSave, onClose }) {
  return (
    <div style={{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '20px 22px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Settings2 size={16} color="#64748b" />
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Tracker Settings</p>
            <p style={{ margin: 0, fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Keep these accurate for precise stats</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}>
            <X size={16} />
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
        <TrackerInput label="Quit Start Date" type="date" value={quitDate} onChange={e => setQuitDate(e.target.value)} />
        <TrackerInput label="Cigarettes Per Day" hint="before quitting" type="number" min="0" value={cpd} onChange={e => setCpd(e.target.value)} placeholder="e.g. 15" />
        <TrackerInput label="Cost Per Cigarette" hint="₹" type="number" min="0" step="0.5" value={cost} onChange={e => setCost(e.target.value)} placeholder="e.g. 12" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
        <button
          onClick={onSave} disabled={saving}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.7 : 1, fontFamily: 'inherit', transition: 'opacity 0.15s' }}
        >
          {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
        {saveMsg && (
          <span style={{ fontSize: 13, fontWeight: 500, color: saveMsg.includes('aved') ? '#16a34a' : '#dc2626', display: 'flex', alignItems: 'center', gap: 5 }}>
            {saveMsg.includes('aved') ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />} {saveMsg}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Progress Ring ─────────────────────────────────────────────────────────────
function ProgressRing({ pct, size = 72, accent = '#10b981' }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={7} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={accent} strokeWidth={7}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }} />
    </svg>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function OverviewTab() {
  const { currentUser, updateUserData } = useFirebase();

  const tracker = currentUser?.profile?.quitTracking || {};
  const [quitDate, setQuitDate] = useState(
    tracker.quitStartDate ? new Date(tracker.quitStartDate).toISOString().slice(0, 10) : ''
  );
  const [cpd,  setCpd]  = useState(tracker.cigarettesPerDay  != null ? String(tracker.cigarettesPerDay)  : '');
  const [cost, setCost] = useState(tracker.costPerCigarette  != null ? String(tracker.costPerCigarette) : '');

  const [saving,        setSaving]       = useState(false);
  const [saveMsg,       setSaveMsg]      = useState('');
  const [trackerOpen,   setTrackerOpen]  = useState(false);
  const [totalReports,  setTotalReports] = useState(null);
  const [now,           setNow]          = useState(new Date());
  const [showMilestones, setShowMilestones] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = currentUser?.profile?.quitTracking;
    if (!t) return;
    if (t.quitStartDate) setQuitDate(new Date(t.quitStartDate).toISOString().slice(0, 10));
    if (t.cigarettesPerDay != null) setCpd(String(t.cigarettesPerDay));
    if (t.costPerCigarette != null) setCost(String(t.costPerCigarette));
  }, [currentUser]);

  useEffect(() => {
    apiFetch('/reports/user', { auth: true })
      .then(res => setTotalReports(res.count ?? res.data?.length ?? 0))
      .catch(() => setTotalReports(0));
  }, []);

  // Derived
  const parsedQuit     = quitDate ? new Date(quitDate) : null;
  const validQuit      = parsedQuit && !isNaN(parsedQuit.getTime());
  const smokeFreeMs    = validQuit ? Math.max(0, now - parsedQuit) : 0;
  const smokeFreeHours = smokeFreeMs / 3600000;
  const smokeFreeDays  = Math.floor(smokeFreeMs / 86400000);
  const cpdNum         = Math.max(0, Number(cpd)  || 0);
  const costNum        = Math.max(0, Number(cost) || 0);
  const cigarettesAvoided = Math.round(smokeFreeDays * cpdNum);
  const moneySaved        = Math.round(cigarettesAvoided * costNum);

  const completedCount = MILESTONES.filter(m => smokeFreeHours >= m.hours).length;
  const nextMilestone  = MILESTONES.find(m => smokeFreeHours < m.hours);
  const msToNextMs     = nextMilestone ? (nextMilestone.hours * 3600000) - smokeFreeMs : 0;
  const milestonePct   = Math.round((completedCount / MILESTONES.length) * 100);
  const duration       = formatDuration(smokeFreeMs);

  const saveTracker = async () => {
    setSaving(true);
    try {
      await updateUserData({ quitStartDate: quitDate, cigarettesPerDay: Number(cpd), costPerCigarette: Number(cost) });
      setSaveMsg('Saved!');
      setTimeout(() => setSaveMsg(''), 2500);
    } catch {
      setSaveMsg('Failed to save');
    } finally {
      setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: '"DM Sans", "Segoe UI", sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* ── Setup banner ── */}
      {!validQuit && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          <SetupBanner onSetup={() => setTrackerOpen(true)} />
        </div>
      )}

      {/* ── Hero banner: smoke-free duration ── */}
      {validQuit && (
        <div style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)', borderRadius: 16, padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, animation: 'fadeIn 0.4s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ position: 'relative', width: 72, height: 72 }}>
              <ProgressRing pct={milestonePct} />
              <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{milestonePct}%</span>
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: '#6ee7b7', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Smoke-free for</p>
              <p style={{ margin: 0, fontSize: 42, fontWeight: 800, color: '#fff', lineHeight: 1, letterSpacing: '-0.03em' }}>{duration.main}</p>
              <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>{duration.sub}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Flame size={20} color="#fbbf24" />
            <div>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>Milestones reached</p>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#fff' }}>{completedCount} <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.5)' }}>/ {MILESTONES.length}</span></p>
            </div>
            <div style={{ width: 1, height: 36, background: 'rgba(255,255,255,0.15)', margin: '0 4px' }} />
            <button
              onClick={() => setTrackerOpen(o => !o)}
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 9, padding: '8px 14px', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Settings2 size={13} /> Settings
            </button>
          </div>
        </div>
      )}

      {/* ── Tracker settings inline panel ── */}
      {trackerOpen && (
        <div style={{ animation: 'fadeIn 0.2s ease' }}>
          <TrackerPanel
            quitDate={quitDate} setQuitDate={setQuitDate}
            cpd={cpd} setCpd={setCpd}
            cost={cost} setCost={setCost}
            saving={saving} saveMsg={saveMsg}
            onSave={saveTracker}
            onClose={() => setTrackerOpen(false)}
          />
        </div>
      )}

      {/* ── 4 stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
        <StatCard
          icon={TrendingUp} label="Smoke-Free Days"
          mainValue={validQuit ? smokeFreeDays.toLocaleString() : '—'}
          subValue={validQuit ? `since ${new Date(quitDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'Set your quit date'}
          accent="#10b981" empty={!validQuit}
        />
        <StatCard
          icon={() => <span style={{ fontSize: 17 }}>🚭</span>} label="Cigarettes Avoided"
          mainValue={validQuit ? cigarettesAvoided.toLocaleString() : '—'}
          subValue={cpdNum ? `${cpdNum} per day` : 'Set cigarettes/day'}
          accent="#3b82f6" empty={!validQuit || !cpdNum}
        />
        <StatCard
          icon={() => <span style={{ fontSize: 17 }}>💰</span>} label="Money Saved"
          mainValue={validQuit && costNum ? `₹${moneySaved.toLocaleString('en-IN')}` : '—'}
          subValue={costNum ? `₹${costNum} per cigarette` : 'Set cost/cigarette'}
          accent="#f59e0b" empty={!validQuit || !costNum}
        />
        <StatCard
          icon={() => <span style={{ fontSize: 17 }}>📋</span>} label="Reports Generated"
          mainValue={totalReports ?? '—'}
          subValue="total all time"
          accent="#8b5cf6" empty={false}
        />
      </div>

      {/* ── Daily quote ── */}
      <DailyQuoteCard />

      {/* ── Health recovery ── */}
      <div style={{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 14, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '18px 20px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Health Recovery</h3>
              <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', marginTop: 2 }}>Physical milestones since you quit</p>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#059669', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '4px 12px', borderRadius: 20 }}>
              {completedCount} / {MILESTONES.length} reached
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ height: 6, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden', marginTop: 14 }}>
            <div style={{ height: '100%', width: `${milestonePct}%`, background: 'linear-gradient(90deg, #10b981, #14b8a6)', borderRadius: 10, transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>Start</span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>{milestonePct}% recovered</span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>1 year</span>
          </div>
        </div>

        {/* Next milestone callout */}
        {nextMilestone ? (
          <div style={{ padding: '12px 20px', background: '#fffbeb', borderBottom: '1px solid #fde68a', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <Target size={16} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#92400e' }}>
                Next milestone: <span style={{ color: '#b45309' }}>{nextMilestone.label}</span>
                <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 500, background: '#fef3c7', color: '#d97706', padding: '1px 8px', borderRadius: 20 }}>{formatTimeAway(msToNextMs)}</span>
              </p>
              <p style={{ margin: 0, fontSize: 12, color: '#a16207', marginTop: 2 }}>{nextMilestone.benefit}</p>
            </div>
          </div>
        ) : completedCount === MILESTONES.length ? (
          <div style={{ padding: '12px 20px', background: '#f0fdf4', borderBottom: '1px solid #bbf7d0', fontSize: 13, fontWeight: 600, color: '#15803d' }}>
            🎉 You've reached every health milestone. Incredible!
          </div>
        ) : null}

        {/* Milestone list - collapsed by default, expandable */}
        <div style={{ padding: '4px 20px 6px' }}>
          {/* Show first 3 always, rest toggled */}
          {(showMilestones ? MILESTONES : MILESTONES.slice(0, 4)).map((m, i) => (
            <div key={m.label} style={{ paddingTop: i === 0 ? 10 : 0, paddingBottom: 6 }}>
              <MilestoneRow
                m={m}
                done={smokeFreeHours >= m.hours}
                isCurrent={m === nextMilestone}
              />
            </div>
          ))}
        </div>

        {/* Toggle button */}
        <button
          onClick={() => setShowMilestones(o => !o)}
          style={{ width: '100%', padding: '12px', background: '#fafafa', border: 'none', borderTop: '1px solid #f1f5f9', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#64748b', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          {showMilestones ? '↑ Show less' : `↓ See all ${MILESTONES.length} milestones`}
        </button>
      </div>
    </div>
  );
}