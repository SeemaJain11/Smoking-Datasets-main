import { useState, useEffect, useCallback } from 'react';
import {
  Save, User, MapPin, Cigarette, Heart, Activity,
  Target, Bell, CheckCircle2, Circle, ChevronRight,
  Loader2, AlertCircle
} from 'lucide-react';
import { useFirebase } from '../../../contexts/FirebaseContext';

// ── helpers ──────────────────────────────────────────────────────────────────
function calcBMI(heightCm, weightKg) {
  const h = Number(heightCm), w = Number(weightKg);
  if (!h || !w) return null;
  return Math.round((w / ((h / 100) ** 2)) * 10) / 10;
}
function bmiCategory(bmi) {
  if (!bmi) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}
function bmiColor(bmi) {
  if (!bmi) return { bg: '#f8fafc', text: '#94a3b8', border: '#e2e8f0' };
  if (bmi < 18.5 || bmi >= 30) return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
  if (bmi < 25) return { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' };
  return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' };
}

// ── Primitive components ──────────────────────────────────────────────────────
function Label({ children, hint }) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        {children}
      </label>
      {hint && <span style={{ fontSize: 11, color: '#94a3b8' }}>{hint}</span>}
    </div>
  );
}

const inputStyle = {
  width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10,
  padding: '10px 13px', fontSize: 14, color: '#1e293b',
  background: '#fff', outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
  fontFamily: 'inherit',
};

function Input({ label, hint, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      {label && <Label hint={hint}>{label}</Label>}
      <input
        {...props}
        style={{ ...inputStyle, borderColor: focused ? '#10b981' : '#e2e8f0', boxShadow: focused ? '0 0 0 3px rgba(16,185,129,0.12)' : 'none' }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}

function Select({ label, hint, children, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      {label && <Label hint={hint}>{label}</Label>}
      <select
        {...props}
        style={{ ...inputStyle, borderColor: focused ? '#10b981' : '#e2e8f0', boxShadow: focused ? '0 0 0 3px rgba(16,185,129,0.12)' : 'none', cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: 36 }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {children}
      </select>
    </div>
  );
}

function ScaleInput({ label, name, value, onChange, min = 1, max = 10 }) {
  const pct = ((value - min) / (max - min)) * 100;
  const color = value <= 3 ? '#10b981' : value <= 6 ? '#f59e0b' : '#ef4444';
  return (
    <div>
      <Label hint={`${value} / ${max}`}>{label}</Label>
      <div style={{ position: 'relative', paddingTop: 4 }}>
        <input
          type="range" name={name} min={min} max={max} value={value || min}
          onChange={onChange}
          style={{ width: '100%', height: 6, cursor: 'pointer', accentColor: color }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          {[min, Math.round((min + max) / 2), max].map(v => (
            <span key={v} style={{ fontSize: 11, color: '#94a3b8' }}>{v}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function TagsInput({ label, value, onChange }) {
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const tags = Array.isArray(value) ? value : [];
  const add = () => { const t = input.trim(); if (t && !tags.includes(t)) onChange([...tags, t]); setInput(''); };
  const remove = t => onChange(tags.filter(x => x !== t));
  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <Label>{label}</Label>
      <div style={{ border: `1.5px solid ${focused ? '#10b981' : '#e2e8f0'}`, borderRadius: 10, padding: '8px 10px', background: '#fff', boxShadow: focused ? '0 0 0 3px rgba(16,185,129,0.12)' : 'none', transition: 'all 0.15s' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: tags.length ? 8 : 0 }}>
          {tags.map(t => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
              {t}
              <button type="button" onClick={() => remove(t)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#86efac', fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            placeholder="Type and press Enter…"
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 13, color: '#1e293b', background: 'transparent', fontFamily: 'inherit' }}
          />
          <button type="button" onClick={add} style={{ padding: '4px 12px', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Add</button>
        </div>
      </div>
    </div>
  );
}

// ── Section completion scoring ────────────────────────────────────────────────
function sectionScore(form, key) {
  const checks = {
    basic: ['age', 'gender', 'phone', 'occupation'],
    location: ['city', 'state', 'country'],
    smoking: ['tobaccoType', 'startedSmokingAge', 'smokingCigarettesPerDay', 'smokingFrequency'],
    health: ['height', 'weight', 'bloodGroup', 'bloodPressure'],
    lifestyle: ['sleepHoursPerNight', 'exerciseFrequency', 'dietQuality', 'alcoholConsumption'],
    quit: ['targetQuitDate', 'quitMethod'],
    prefs: ['reminderTime', 'language'],
  };
  const fields = checks[key] || [];
  const filled = fields.filter(f => {
    const v = form[f];
    return v !== '' && v !== null && v !== undefined && v !== false;
  }).length;
  return { filled, total: fields.length };
}

// ── Nav items config ──────────────────────────────────────────────────────────
const NAV = [
  { key: 'basic',     label: 'Basic Info',       icon: User,      accent: '#10b981' },
  { key: 'location',  label: 'Location',         icon: MapPin,    accent: '#3b82f6' },
  { key: 'smoking',   label: 'Smoking History',  icon: Cigarette, accent: '#ef4444' },
  { key: 'health',    label: 'Health Vitals',    icon: Heart,     accent: '#ec4899' },
  { key: 'lifestyle', label: 'Lifestyle',        icon: Activity,  accent: '#14b8a6' },
  { key: 'quit',      label: 'Quit Journey',     icon: Target,    accent: '#f59e0b' },
  { key: 'prefs',     label: 'Preferences',      icon: Bell,      accent: '#6366f1' },
];

// ── Individual panels ─────────────────────────────────────────────────────────
function BasicPanel({ form, handle }) {
  return (
    <div style={panelGrid}>
      <Input label="Age" type="number" name="age" value={form.age} onChange={handle} placeholder="e.g. 28" min="10" max="120" />
      <Input label="Date of Birth" type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handle} />
      <Select label="Gender" name="gender" value={form.gender} onChange={handle}>
        <option value="">Select gender</option>
        {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}
      </Select>
      <Input label="Phone Number" type="tel" name="phone" value={form.phone} onChange={handle} placeholder="+91 XXXXX XXXXX" />
      <Input label="Occupation" name="occupation" value={form.occupation} onChange={handle} placeholder="e.g. Software Engineer" />
    </div>
  );
}

function LocationPanel({ form, handle }) {
  return (
    <div style={panelGrid}>
      <Input label="City" name="city" value={form.city} onChange={handle} placeholder="e.g. Mumbai" />
      <Input label="State" name="state" value={form.state} onChange={handle} placeholder="e.g. Maharashtra" />
      <Input label="Country" name="country" value={form.country} onChange={handle} placeholder="e.g. India" />
      <Input label="Display Location" name="location" value={form.location} onChange={handle} placeholder="e.g. Mumbai, Maharashtra" style={{ gridColumn: '1 / -1' }} />
    </div>
  );
}

function SmokingPanel({ form, handle, setForm }) {
  return (
    <div style={panelGrid}>
      <Select label="Tobacco Type" name="tobaccoType" value={form.tobaccoType} onChange={handle}>
        <option value="">Select type</option>
        {['Cigarettes', 'Bidis', 'Hookah', 'Chewing Tobacco', 'E-cigarettes', 'Multiple', 'Other'].map(t => <option key={t}>{t}</option>)}
      </Select>
      <Input label="Brand Preference" name="brandPreference" value={form.brandPreference} onChange={handle} placeholder="e.g. Marlboro" />
      <Input label="Age Started" type="number" name="startedSmokingAge" value={form.startedSmokingAge} onChange={handle} placeholder="e.g. 18" min="5" max="80" />
      <Input label="Years Smoked" type="number" name="yearsSmoked" value={form.yearsSmoked} onChange={handle} placeholder="e.g. 10" min="0" />
      <Input label="Cigarettes Per Day" type="number" name="smokingCigarettesPerDay" value={form.smokingCigarettesPerDay} onChange={handle} placeholder="e.g. 15" min="0" />
      <Select label="Smoking Frequency" name="smokingFrequency" value={form.smokingFrequency} onChange={handle}>
        <option value="">Select frequency</option>
        {['Social', 'Occasional', 'Daily', 'Chain smoker'].map(f => <option key={f}>{f}</option>)}
      </Select>
      <Input label="Previous Quit Attempts" type="number" name="previousAttempts" value={form.previousAttempts} onChange={handle} placeholder="e.g. 3" min="0" />
      <Input label="Longest Quit Period" type="number" name="longestQuitPeriodDays" value={form.longestQuitPeriodDays} onChange={handle} placeholder="days" min="0" hint="days" />
      <TagsInput label="Trigger Factors" value={form.triggerFactors} onChange={v => setForm(f => ({ ...f, triggerFactors: v }))} />
    </div>
  );
}

function HealthPanel({ form, handle, setForm, bmi }) {
  const bmiStyle = bmiColor(bmi);
  return (
    <div style={panelGrid}>
      <Input label="Height" type="number" name="height" value={form.height} onChange={handle} placeholder="e.g. 170" min="50" max="250" hint="cm" />
      <Input label="Weight" type="number" name="weight" value={form.weight} onChange={handle} placeholder="e.g. 70" min="10" max="300" hint="kg" />
      {/* BMI display */}
      <div>
        <Label>BMI</Label>
        <div style={{ border: `1.5px solid ${bmiStyle.border}`, borderRadius: 10, padding: '10px 13px', background: bmiStyle.bg, fontSize: 14, fontWeight: 600, color: bmiStyle.text }}>
          {bmi ? `${bmi} kg/m² — ${bmiCategory(bmi)}` : <span style={{ fontWeight: 400, color: '#94a3b8' }}>Enter height & weight</span>}
        </div>
      </div>
      <Select label="Blood Group" name="bloodGroup" value={form.bloodGroup} onChange={handle}>
        <option value="">Select</option>
        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Unknown'].map(g => <option key={g}>{g}</option>)}
      </Select>
      <Input label="Blood Pressure" name="bloodPressure" value={form.bloodPressure} onChange={handle} placeholder="120/80 mmHg" />
      <Input label="Heart Rate" type="number" name="heartRate" value={form.heartRate} onChange={handle} placeholder="e.g. 72" min="30" max="250" hint="bpm" />
      <Input label="Last Doctor Visit" type="date" name="lastDoctorVisit" value={form.lastDoctorVisit} onChange={handle} />
      <TagsInput label="Chronic Conditions" value={form.chronicConditions} onChange={v => setForm(f => ({ ...f, chronicConditions: v }))} />
      <TagsInput label="Current Medications" value={form.currentMedications} onChange={v => setForm(f => ({ ...f, currentMedications: v }))} />
      <TagsInput label="Allergies" value={form.allergies} onChange={v => setForm(f => ({ ...f, allergies: v }))} />
    </div>
  );
}

function LifestylePanel({ form, handle }) {
  return (
    <div style={panelGrid}>
      <ScaleInput label="Stress Level" name="stressLevel" value={form.stressLevel} onChange={handle} />
      <ScaleInput label="Support System" name="supportSystem" value={form.supportSystem} onChange={handle} />
      <ScaleInput label="Motivation Level" name="motivationLevel" value={form.motivationLevel} onChange={handle} />
      <Input label="Sleep Hours" type="number" name="sleepHoursPerNight" value={form.sleepHoursPerNight} onChange={handle} placeholder="e.g. 7" min="1" max="24" step="0.5" hint="per night" />
      <Select label="Exercise Frequency" name="exerciseFrequency" value={form.exerciseFrequency} onChange={handle}>
        <option value="">Select</option>
        {['Sedentary', 'Light (1-2/week)', 'Moderate (3-4/week)', 'Active (5+/week)'].map(e => <option key={e}>{e}</option>)}
      </Select>
      <Select label="Diet Quality" name="dietQuality" value={form.dietQuality} onChange={handle}>
        <option value="">Select</option>
        {['Poor', 'Fair', 'Good', 'Excellent'].map(q => <option key={q}>{q}</option>)}
      </Select>
      <Select label="Alcohol Consumption" name="alcoholConsumption" value={form.alcoholConsumption} onChange={handle}>
        <option value="">Select</option>
        {['None', 'Occasional', 'Moderate', 'Heavy'].map(a => <option key={a}>{a}</option>)}
      </Select>
    </div>
  );
}

function QuitPanel({ form, handle }) {
  return (
    <div style={panelGrid}>
      <div>
        <Input label="Target Quit Date" type="date" name="targetQuitDate" value={form.targetQuitDate} onChange={handle} />
        {form.targetQuitDate && (
          <p style={{ marginTop: 6, fontSize: 12, color: '#059669' }}>
            🎯 {Math.max(0, Math.ceil((new Date(form.targetQuitDate) - new Date()) / 86400000))} days from today
          </p>
        )}
      </div>
      <Select label="Quit Method" name="quitMethod" value={form.quitMethod} onChange={handle}>
        <option value="">Select method</option>
        {['Cold Turkey', 'NRT', 'Medication', 'Counselling', 'App-based', 'Combined', 'Other'].map(m => <option key={m}>{m}</option>)}
      </Select>
    </div>
  );
}

function PrefsPanel({ form, handle }) {
  return (
    <div style={panelGrid}>
      <Input label="Daily Reminder Time" type="time" name="reminderTime" value={form.reminderTime} onChange={handle} />
      <Select label="Language" name="language" value={form.language} onChange={handle}>
        {['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Gujarati', 'Punjabi'].map(l => <option key={l}>{l}</option>)}
      </Select>
      <div style={{ gridColumn: '1 / -1' }}>
        <Label>Notifications</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { name: 'receiveReminders', label: 'Receive email reminders', desc: 'Daily motivation & tips to your inbox' },
            { name: 'notificationsEnabled', label: 'Enable push notifications', desc: 'Real-time alerts on your device' },
          ].map(({ name, label, desc }) => (
            <label key={name} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', border: `1.5px solid ${form[name] ? '#a7f3d0' : '#e2e8f0'}`, borderRadius: 10, cursor: 'pointer', background: form[name] ? '#f0fdf4' : '#fafafa', transition: 'all 0.15s' }}>
              <input type="checkbox" name={name} checked={form[name]} onChange={handle} style={{ marginTop: 2, accentColor: '#10b981', width: 16, height: 16, cursor: 'pointer' }} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', margin: 0 }}>{label}</p>
                <p style={{ fontSize: 12, color: '#64748b', margin: 0, marginTop: 2 }}>{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

const panelGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 };

// ── Completion Ring ────────────────────────────────────────────────────────────
function CompletionRing({ pct, size = 56 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={5} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#10b981" strokeWidth={5}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.5s ease' }}
      />
    </svg>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ProfileTab() {
  const { currentUser, updateUserData } = useFirebase();
  const [active, setActive] = useState('basic');
  const [form, setForm] = useState({
    phone: '', age: '', dateOfBirth: '', gender: '', occupation: '',
    location: '', city: '', state: '', country: '',
    tobaccoType: '', startedSmokingAge: '', yearsSmoked: '', smokingCigarettesPerDay: '',
    smokingFrequency: '', brandPreference: '', triggerFactors: [], previousAttempts: '', longestQuitPeriodDays: '',
    height: '', weight: '', bloodPressure: '', heartRate: '', bloodGroup: '',
    chronicConditions: [], currentMedications: [], allergies: [], lastDoctorVisit: '',
    stressLevel: 5, sleepHoursPerNight: '', exerciseFrequency: '', dietQuality: '',
    alcoholConsumption: '', supportSystem: 5, motivationLevel: 5,
    targetQuitDate: '', quitMethod: '',
    receiveReminders: false, reminderTime: '', language: 'English', notificationsEnabled: true,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: true });
  const [bmi, setBmi] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    const p = currentUser.profile || {};
    const sh = p.smokingHistory || {};
    const h = p.health || {};
    const ls = p.lifestyle || {};
    const qt = p.quitTracking || {};
    const pr = p.preferences || {};
    setForm({
      phone: p.phone || '', age: p.age ? String(p.age) : '',
      dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().slice(0, 10) : '',
      gender: p.gender || '', occupation: p.occupation || '',
      location: p.location || '', city: p.city || '', state: p.state || '', country: p.country || '',
      tobaccoType: sh.tobaccoType || '', startedSmokingAge: sh.startedSmokingAge ? String(sh.startedSmokingAge) : '',
      yearsSmoked: sh.yearsSmoked ? String(sh.yearsSmoked) : '',
      smokingCigarettesPerDay: sh.cigarettesPerDay ? String(sh.cigarettesPerDay) : '',
      smokingFrequency: sh.smokingFrequency || '', brandPreference: sh.brandPreference || '',
      triggerFactors: sh.triggerFactors || [],
      previousAttempts: sh.previousAttempts ? String(sh.previousAttempts) : '',
      longestQuitPeriodDays: sh.longestQuitPeriodDays ? String(sh.longestQuitPeriodDays) : '',
      height: h.height ? String(h.height) : '', weight: h.weight ? String(h.weight) : '',
      bloodPressure: h.bloodPressure || '', heartRate: h.heartRate ? String(h.heartRate) : '',
      bloodGroup: h.bloodGroup || '',
      chronicConditions: h.chronicConditions || [], currentMedications: h.currentMedications || [],
      allergies: h.allergies || [],
      lastDoctorVisit: h.lastDoctorVisit ? new Date(h.lastDoctorVisit).toISOString().slice(0, 10) : '',
      stressLevel: ls.stressLevel || 5, sleepHoursPerNight: ls.sleepHoursPerNight ? String(ls.sleepHoursPerNight) : '',
      exerciseFrequency: ls.exerciseFrequency || '', dietQuality: ls.dietQuality || '',
      alcoholConsumption: ls.alcoholConsumption || '',
      supportSystem: ls.supportSystem || 5, motivationLevel: ls.motivationLevel || 5,
      targetQuitDate: qt.targetQuitDate ? new Date(qt.targetQuitDate).toISOString().slice(0, 10) : '',
      quitMethod: qt.quitMethod || '',
      receiveReminders: pr.receiveReminders ?? false, reminderTime: pr.reminderTime || '',
      language: pr.language || 'English', notificationsEnabled: pr.notificationsEnabled ?? true,
    });
  }, [currentUser]);

  useEffect(() => { setBmi(calcBMI(form.height, form.weight)); }, [form.height, form.weight]);

  const handle = useCallback(e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }, []);

  const save = async () => {
    setSaving(true); setMsg({ text: '', ok: true });
    try {
      await updateUserData(form);
      setMsg({ text: '✓ Profile saved successfully', ok: true });
      setTimeout(() => setMsg({ text: '', ok: true }), 3000);
    } catch (err) {
      setMsg({ text: err.message || 'Failed to save', ok: false });
    } finally { setSaving(false); }
  };

  // Global completion %
  const totalScore = NAV.reduce((acc, { key }) => {
    const s = sectionScore(form, key);
    return { filled: acc.filled + s.filled, total: acc.total + s.total };
  }, { filled: 0, total: 0 });
  const globalPct = Math.round((totalScore.filled / totalScore.total) * 100);

  const activeNav = NAV.find(n => n.key === active);

  const renderPanel = () => {
    switch (active) {
      case 'basic':     return <BasicPanel form={form} handle={handle} />;
      case 'location':  return <LocationPanel form={form} handle={handle} />;
      case 'smoking':   return <SmokingPanel form={form} handle={handle} setForm={setForm} />;
      case 'health':    return <HealthPanel form={form} handle={handle} setForm={setForm} bmi={bmi} />;
      case 'lifestyle': return <LifestylePanel form={form} handle={handle} />;
      case 'quit':      return <QuitPanel form={form} handle={handle} />;
      case 'prefs':     return <PrefsPanel form={form} handle={handle} />;
      default:          return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, fontFamily: '"DM Sans", "Segoe UI", sans-serif', minHeight: '100%' }}>
      {/* Google Font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      {/* ── Top header ── */}
      <div style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)', borderRadius: 16, padding: '20px 24px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        {/* Avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {currentUser?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#fff' }}>{currentUser?.username}</p>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{currentUser?.email}</p>
            <p style={{ margin: 0, fontSize: 11, color: '#6ee7b7', marginTop: 2 }}>
              Member since {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}
            </p>
          </div>
        </div>

        {/* Completion */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ position: 'relative', width: 56, height: 56 }}>
            <CompletionRing pct={globalPct} />
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>{globalPct}%</span>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#fff' }}>Profile complete</p>
            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{totalScore.filled} of {totalScore.total} fields</p>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={save} disabled={saving}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: saving ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.3)', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: saving ? 'default' : 'pointer', backdropFilter: 'blur(4px)', transition: 'all 0.15s', fontFamily: 'inherit' }}
        >
          {saving ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={15} />}
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>

      {/* ── Body: sidebar + panel ── */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>

        {/* Sidebar nav */}
        <nav style={{ flexShrink: 0, width: 210, display: 'flex', flexDirection: 'column', gap: 2, position: 'sticky', top: 16 }}>
          {NAV.map(({ key, label, icon: Icon, accent }) => {
            const { filled, total } = sectionScore(form, key);
            const done = filled === total;
            const isActive = active === key;
            return (
              <button
                key={key}
                onClick={() => setActive(key)}
                type="button"
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  borderRadius: 10, border: isActive ? `1.5px solid ${accent}22` : '1.5px solid transparent',
                  background: isActive ? `${accent}10` : 'transparent',
                  cursor: 'pointer', width: '100%', textAlign: 'left',
                  transition: 'all 0.15s', fontFamily: 'inherit',
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 8, background: isActive ? accent : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                  <Icon size={15} color={isActive ? '#fff' : '#94a3b8'} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: isActive ? 600 : 500, color: isActive ? '#1e293b' : '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</p>
                  <p style={{ margin: 0, fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{filled}/{total} fields</p>
                </div>
                {done
                  ? <CheckCircle2 size={14} color="#10b981" style={{ flexShrink: 0 }} />
                  : isActive ? <ChevronRight size={14} color={accent} style={{ flexShrink: 0 }} /> : <Circle size={14} color="#e2e8f0" style={{ flexShrink: 0 }} />
                }
              </button>
            );
          })}
        </nav>

        {/* Content panel */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            {/* Panel header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <span style={{ width: 38, height: 38, borderRadius: 10, background: activeNav?.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {activeNav && <activeNav.icon size={17} color="#fff" />}
              </span>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{activeNav?.label}</h3>
                {(() => {
                  const s = sectionScore(form, active);
                  return <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', marginTop: 1 }}>{s.filled} of {s.total} key fields completed</p>;
                })()}
              </div>

              {/* Section progress bar */}
              <div style={{ flex: 1, marginLeft: 8 }}>
                {(() => {
                  const s = sectionScore(form, active);
                  const pct = (s.filled / s.total) * 100;
                  return (
                    <div style={{ height: 4, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: activeNav?.accent, borderRadius: 10, transition: 'width 0.4s ease' }} />
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Fields */}
            {renderPanel()}

            {/* Panel footer nav */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
              {NAV.findIndex(n => n.key === active) > 0 ? (
                <button type="button" onClick={() => setActive(NAV[NAV.findIndex(n => n.key === active) - 1].key)}
                  style={{ fontSize: 13, fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontFamily: 'inherit' }}>
                  ← Previous
                </button>
              ) : <div />}
              {NAV.findIndex(n => n.key === active) < NAV.length - 1 ? (
                <button type="button" onClick={() => setActive(NAV[NAV.findIndex(n => n.key === active) + 1].key)}
                  style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: activeNav?.accent, border: 'none', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontFamily: 'inherit' }}>
                  Next →
                </button>
              ) : (
                <button type="button" onClick={save} disabled={saving}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#fff', background: '#10b981', border: 'none', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontFamily: 'inherit' }}>
                  <Save size={14} /> Save Profile
                </button>
              )}
            </div>
          </div>

          {/* Toast */}
          {msg.text && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: msg.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${msg.ok ? '#bbf7d0' : '#fecaca'}` }}>
              {msg.ok ? <CheckCircle2 size={15} color="#16a34a" /> : <AlertCircle size={15} color="#dc2626" />}
              <span style={{ fontSize: 13, fontWeight: 500, color: msg.ok ? '#15803d' : '#dc2626' }}>{msg.text}</span>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}