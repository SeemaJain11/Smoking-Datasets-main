import { useState, useEffect, useCallback } from 'react';
import {
  FileText, Download, Plus, ChevronDown, ChevronUp,
  TrendingUp, AlertCircle, Clock, CheckCircle
} from 'lucide-react';
import { apiFetch, getAuthToken, apiUrl } from '../../../utils/api';
import { useFirebase } from '../../../contexts/FirebaseContext';

const REASONS = ['Curiosity', 'Peer Pressure', 'Stress', 'Social Influence'];

const DEFAULT_FORM = {
  gender: 'Male', age: '', years_smoking: '', cigarettes_per_day: '',
  previous_attempts: '', craving_level: '5', stress_level: '5',
  physical_activity: '5', support_system: '5', nicotine_dependence: '5',
  reason_for_starting: 'Curiosity',
};

function ProbBadge({ prob }) {
  const p = Number(prob);
  if (isNaN(p)) return null;
  const color = p >= 60 ? 'bg-emerald-100 text-emerald-700' : p >= 40 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
  return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>{p.toFixed(1)}% success</span>;
}

function ScoreInput({ name, label, value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-semibold text-gray-600">{label}</label>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{value}/10</span>
      </div>
      <input
        type="range" name={name} min="1" max="10" value={value} onChange={onChange}
        className="w-full accent-emerald-500 h-2"
      />
    </div>
  );
}

export default function ReportsTab() {
  const { currentUser } = useFirebase();

  const [reports,     setReports]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [formOpen,    setFormOpen]    = useState(false);
  const [formData,    setFormData]    = useState(DEFAULT_FORM);
  const [submitting,  setSubmitting]  = useState(false);
  const [submitMsg,   setSubmitMsg]   = useState('');
  const [result,      setResult]      = useState(null);
  const [expanded,    setExpanded]    = useState(null); // expanded report id

  const loadReports = useCallback(() => {
    setLoading(true);
    apiFetch('/reports/user', { auth: true })
      .then(res => setReports(res.data || []))
      .catch(() => setError('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  // Pre-fill form from user profile
  useEffect(() => {
    if (!currentUser) return;
    const p = currentUser.profile || {};
    const sh = p.smokingHistory || {};
    const qt = p.quitTracking || {};
    setFormData(prev => ({
      ...prev,
      gender: p.gender || prev.gender,
      age: p.age != null ? String(p.age) : prev.age,
      years_smoking: sh.yearsSmoked != null ? String(sh.yearsSmoked) : prev.years_smoking,
      cigarettes_per_day: qt.cigarettesPerDay != null
        ? String(qt.cigarettesPerDay)
        : sh.cigarettesPerDay != null
        ? String(sh.cigarettesPerDay)
        : prev.cigarettes_per_day,
      previous_attempts: sh.previousAttempts != null ? String(sh.previousAttempts) : prev.previous_attempts,
      stress_level: p.lifestyle?.stressLevel != null ? String(p.lifestyle.stressLevel) : prev.stress_level,
      support_system: p.lifestyle?.supportSystem != null ? String(p.lifestyle.supportSystem) : prev.support_system,
    }));
  }, [currentUser]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    // Validate required numeric fields (browser `required` only checks non-empty)
    const numericRequired = ['age', 'years_smoking', 'cigarettes_per_day'];
    for (const f of numericRequired) {
      if (formData[f] === '' || formData[f] === null || formData[f] === undefined) {
        setSubmitMsg(`Please fill in: ${f.replace(/_/g, ' ')}`);
        return;
      }
    }

    setSubmitting(true);
    setSubmitMsg('Generating your personalised report…');
    setResult(null);

    try {
      const res = await apiFetch('/reports/generate', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          ...formData,
          location: currentUser?.profile?.location || currentUser?.profile?.city || 'Not provided',
          age: Number(formData.age),
          years_smoking: Number(formData.years_smoking),
          cigarettes_per_day: Number(formData.cigarettes_per_day),
          previous_attempts: Number(formData.previous_attempts),
          craving_level: Number(formData.craving_level),
          stress_level: Number(formData.stress_level),
          physical_activity: Number(formData.physical_activity),
          support_system: Number(formData.support_system),
          nicotine_dependence: Number(formData.nicotine_dependence),
        }),
      });

      if (res.success) {
        setResult(res.data);
        setSubmitMsg('');
        setFormOpen(false);
        loadReports(); // refresh list
      } else {
        setSubmitMsg('Failed to generate report. Please try again.');
      }
    } catch (err) {
      setSubmitMsg(err.message || 'Failed to generate report.');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPDF = async (report) => {
    if (report.report?.pdfUrl) {
      window.open(report.report.pdfUrl, '_blank');
      return;
    }
    try {
      const token = getAuthToken();
      const response = await fetch(apiUrl(`/reports/${report._id}/download`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `report_${report._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('Could not download PDF. Try again later.');
    }
  };

  const avg = reports.length
    ? (reports.reduce((s, r) => s + (r.prediction?.quit_probability || 0), 0) / reports.length).toFixed(1)
    : null;

  return (
    <div className="space-y-5">
      {/* Summary bar */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm text-center">
          <p className="text-2xl font-black text-gray-800">{reports.length}</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Total Reports</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm text-center">
          <p className="text-2xl font-black text-emerald-600">{avg ? `${avg}%` : '—'}</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Avg Success Rate</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm text-center">
          <p className="text-2xl font-black text-blue-600">
            {reports[0] ? new Date(reports[0].createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Last Generated</p>
        </div>
      </div>

      {/* Latest result banner (after generation) */}
      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
            <div className="flex items-center gap-2">
              <CheckCircle size={20} className="text-emerald-600" />
              <span className="font-semibold text-emerald-800">Report Generated Successfully!</span>
            </div>
            <ProbBadge prob={result.prediction?.quit_probability} />
          </div>
          <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-white border border-emerald-100 rounded-xl p-4 max-h-60 overflow-y-auto">
            {result.report?.text}
          </pre>
          {result._id && (
            <button
              onClick={() => downloadPDF(result)}
              className="mt-3 flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <Download size={15} /> Download PDF
            </button>
          )}
        </div>
      )}

      {/* Generate new report toggle */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <button
          onClick={() => setFormOpen(o => !o)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
        >
          <span className="font-semibold text-gray-800 flex items-center gap-2">
            <Plus size={18} className="text-emerald-600" />
            Generate New Report
          </span>
          {formOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
        </button>

        {formOpen && (
          <form onSubmit={handleSubmit} className="px-5 pb-6 border-t border-gray-100 space-y-5 pt-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Text/number inputs */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Age</label>
                <input type="number" name="age" value={formData.age} onChange={handleChange} required min="10" max="100" placeholder="e.g. 28" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Years Smoking</label>
                <input type="number" name="years_smoking" value={formData.years_smoking} onChange={handleChange} required min="0" placeholder="e.g. 5" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Cigarettes Per Day</label>
                <input type="number" name="cigarettes_per_day" value={formData.cigarettes_per_day} onChange={handleChange} required min="0" placeholder="e.g. 10" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Previous Quit Attempts</label>
                <input type="number" name="previous_attempts" value={formData.previous_attempts} onChange={handleChange} required min="0" placeholder="e.g. 2" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Reason for Starting</label>
                <select name="reason_for_starting" value={formData.reason_for_starting} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
                  {REASONS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>

            {/* Sliders */}
            <div className="grid sm:grid-cols-2 gap-5">
              <ScoreInput name="craving_level"      label="Craving Level"        value={formData.craving_level}      onChange={handleChange} />
              <ScoreInput name="stress_level"       label="Stress Level"         value={formData.stress_level}       onChange={handleChange} />
              <ScoreInput name="physical_activity"  label="Physical Activity"    value={formData.physical_activity}  onChange={handleChange} />
              <ScoreInput name="support_system"     label="Support System"       value={formData.support_system}     onChange={handleChange} />
              <ScoreInput name="nicotine_dependence" label="Nicotine Dependence" value={formData.nicotine_dependence} onChange={handleChange} />
            </div>

            {submitMsg && (
              <div className={`flex items-center gap-2 text-sm p-3 rounded-xl ${submitting ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>
                {submitting ? <Clock size={15} /> : <AlertCircle size={15} />}
                {submitMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 transition shadow"
            >
              {submitting ? '⏳ Generating…' : '🎯 Generate Personalised Report'}
            </button>
          </form>
        )}
      </div>

      {/* Reports list */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <FileText size={18} className="text-gray-400" /> Report History
          </h3>
          {error && <span className="text-xs text-red-600">{error}</span>}
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent mx-auto" />
          </div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <FileText size={36} className="mx-auto mb-2 text-gray-200" />
            <p className="font-medium">No reports yet</p>
            <p className="text-sm mt-1">Generate your first report above to get started.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {reports.map(r => (
              <li key={r._id}>
                <div
                  className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setExpanded(expanded === r._id ? null : r._id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-gray-800">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                      <ProbBadge prob={r.prediction?.quit_probability} />
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${r.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>{r.status}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {r.userData?.age}y • {r.userData?.cigarettes_per_day} cig/day • {r.userData?.years_smoking}yr • {r.userData?.gender}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <button
                      onClick={e => { e.stopPropagation(); downloadPDF(r); }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Download PDF"
                    >
                      <Download size={15} />
                    </button>
                    {expanded === r._id
                      ? <ChevronUp size={16} className="text-gray-400" />
                      : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </div>

                {expanded === r._id && (
                  <div className="px-5 pb-5">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-4 max-h-72 overflow-y-auto">
                      {r.report?.text || 'Report text not available.'}
                    </pre>
                    <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-gray-500">
                      <TrendingUp size={13} />
                      <span>Generated by: {r.prediction?.generated_by}</span>
                      {r.prediction?.fallback_reason && <span className="text-amber-600">({r.prediction.fallback_reason})</span>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
