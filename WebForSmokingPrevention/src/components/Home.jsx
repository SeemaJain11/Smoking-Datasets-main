import React, { useState, useEffect } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import { apiFetch, getAuthToken, apiUrl } from '../utils/api';

const HEALTH_MILESTONES = [
  { hours: 0.33, title: '20 minutes', detail: 'Heart rate and blood pressure start dropping toward normal.' },
  { hours: 12, title: '12 hours', detail: 'Carbon monoxide levels in blood return to normal range.' },
  { hours: 48, title: '48 hours', detail: 'Nicotine levels drop significantly and taste/smell begin improving.' },
  { hours: 72, title: '72 hours', detail: 'Breathing may feel easier as bronchial tubes start relaxing.' },
  { hours: 336, title: '2 weeks', detail: 'Circulation improves and physical activity gets easier.' },
  { hours: 720, title: '1 month', detail: 'Lung function keeps improving and coughing may reduce.' },
  { hours: 2160, title: '3 months', detail: 'Overall stamina and breathing comfort can improve significantly.' },
  { hours: 8760, title: '1 year', detail: 'Risk of coronary heart disease is about half that of a smoker.' }
];

function Home() {
  const { currentUser, updateUserData } = useFirebase();
  const [formData, setFormData] = useState({
    gender: 'Male',
    age: '21',
    years_smoking: '5',
    cigarettes_per_day: '4',
    previous_attempts: '3',
    craving_level: '4',
    stress_level: '5',
    physical_activity: '3',
    support_system: '2',
    nicotine_dependence: '4',
    reason_for_starting: 'Curiosity'
  });

  const [status, setStatus] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [dailyQuote, setDailyQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [quitStartDate, setQuitStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [costPerCigarette, setCostPerCigarette] = useState('20');
  const [trackerSaveStatus, setTrackerSaveStatus] = useState('');

  useEffect(() => {
    fetchDailyQuote();
  }, []);

  useEffect(() => {
    if (!currentUser?.profile?.quitTracking) {
      return;
    }

    const tracker = currentUser.profile.quitTracking;
    if (tracker.quitStartDate) {
      const savedDate = new Date(tracker.quitStartDate);
      if (!Number.isNaN(savedDate.getTime())) {
        setQuitStartDate(savedDate.toISOString().slice(0, 10));
      }
    }

    if (tracker.cigarettesPerDay !== undefined && tracker.cigarettesPerDay !== null) {
      setFormData((prev) => ({ ...prev, cigarettes_per_day: String(tracker.cigarettesPerDay) }));
    }

    if (tracker.costPerCigarette !== undefined && tracker.costPerCigarette !== null) {
      setCostPerCigarette(String(tracker.costPerCigarette));
    }
  }, [currentUser]);

  const fetchDailyQuote = async () => {
    try {
      const data = await apiFetch('/quotes/daily');
      setDailyQuote(data.data);
    } catch (error) {
      console.error('Failed to fetch daily quote:', error);
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleRefreshQuote = async () => {
    setQuoteLoading(true);
    try {
      const data = await apiFetch('/quotes/random');
      setDailyQuote(data.data);
    } catch (error) {
      console.error('Failed to fetch random quote:', error);
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      setStatus('Please log in first to generate your report.');
      return;
    }

    setStatus('Generating report...');
    setShowReport(false);

    try {
      const result = await apiFetch('/reports/generate', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          ...formData,
          location: currentUser.profile?.location || 'Not provided',
          age: Number(formData.age),
          years_smoking: Number(formData.years_smoking),
          cigarettes_per_day: Number(formData.cigarettes_per_day),
          previous_attempts: Number(formData.previous_attempts),
          craving_level: Number(formData.craving_level),
          stress_level: Number(formData.stress_level),
          physical_activity: Number(formData.physical_activity),
          support_system: Number(formData.support_system),
          nicotine_dependence: Number(formData.nicotine_dependence)
        })
      });
      
      if (result.success) {
        setReportData({
          ...result.data,
          quit_probability: result.data?.prediction?.quit_probability ?? result.quit_probability
        });
        setShowReport(true);
        setStatus('✅ Report generated and saved successfully!');
      } else {
        setStatus('❌ Failed to generate report.');
      }
    } catch (error) {
      console.error(error);
      setStatus('❌ Failed to generate report.');
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportData?._id) {
      const blob = new Blob([reportData?.report?.text || ''], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'smoking_report.pdf';
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    try {
      const token = getAuthToken();
      const response = await fetch(apiUrl(`/reports/${reportData._id}/download`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smoking_report_${reportData._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      const blob = new Blob([reportData?.report?.text || ''], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'smoking_report.pdf';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleSaveTracker = async () => {
    if (!currentUser) {
      setTrackerSaveStatus('Please log in to save tracker settings.');
      return;
    }

    try {
      setTrackerSaveStatus('Saving...');
      await updateUserData({
        quitStartDate,
        cigarettesPerDay: Number(formData.cigarettes_per_day) || 0,
        costPerCigarette: Number(costPerCigarette) || 0
      });
      setTrackerSaveStatus('Saved successfully.');
      setTimeout(() => setTrackerSaveStatus(''), 2500);
    } catch (error) {
      console.error('Failed to save tracker settings:', error);
      setTrackerSaveStatus('Failed to save settings.');
    }
  };

  const now = new Date();
  const quitDate = new Date(quitStartDate);
  const smokeFreeHours = Number.isNaN(quitDate.getTime())
    ? 0
    : Math.max(0, (now.getTime() - quitDate.getTime()) / (1000 * 60 * 60));
  const smokeFreeDays = Math.floor(smokeFreeHours / 24);

  const cigarettesPerDay = Math.max(0, Number(formData.cigarettes_per_day) || 0);
  const cigaretteCost = Math.max(0, Number(costPerCigarette) || 0);
  const cigarettesAvoided = smokeFreeDays * cigarettesPerDay;
  const moneySaved = cigarettesAvoided * cigaretteCost;

  const nextMilestone = HEALTH_MILESTONES.find((item) => smokeFreeHours < item.hours);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Daily Quote Card */}
        {dailyQuote && (
          <div className="mb-6 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-2xl p-1">
            <div className="bg-white rounded-xl p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-3">
                    <span className="text-4xl mr-3">💬</span>
                    <h3 className="text-lg font-bold text-gray-800">Daily Inspiration</h3>
                  </div>
                  {quoteLoading ? (
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xl text-gray-700 italic mb-3 leading-relaxed">
                        "{dailyQuote.quote_text}"
                      </p>
                      <p className="text-right text-gray-600 font-semibold">
                        — {dailyQuote.author}
                      </p>
                    </>
                  )}
                </div>
                <button
                  onClick={handleRefreshQuote}
                  disabled={quoteLoading}
                  className="ml-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition duration-300 shadow-lg disabled:opacity-50"
                  title="Get new quote"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 bg-white rounded-2xl shadow-xl overflow-hidden border border-blue-100">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
            <h3 className="text-2xl font-bold">Recovery Timeline + Money Saved</h3>
            <p className="text-emerald-100 mt-1">Track health recovery milestones and your savings in real time.</p>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Quit Start Date</label>
                <input
                  type="date"
                  value={quitStartDate}
                  onChange={(e) => setQuitStartDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cigarettes/Day</label>
                <input
                  type="number"
                  min="0"
                  value={formData.cigarettes_per_day}
                  onChange={(e) => setFormData((prev) => ({ ...prev, cigarettes_per_day: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cost Per Cigarette (Rs)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={costPerCigarette}
                  onChange={(e) => setCostPerCigarette(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <p className="text-sm text-emerald-700 font-semibold">Smoke-Free Days</p>
                <p className="text-3xl font-black text-emerald-900 mt-1">{smokeFreeDays}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-sm text-blue-700 font-semibold">Cigarettes Avoided</p>
                <p className="text-3xl font-black text-blue-900 mt-1">{cigarettesAvoided}</p>
              </div>
              <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                <p className="text-sm text-indigo-700 font-semibold">Money Saved</p>
                <p className="text-3xl font-black text-indigo-900 mt-1">Rs {moneySaved.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <button
                type="button"
                onClick={handleSaveTracker}
                className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-emerald-700 transition"
              >
                Save Tracker Settings
              </button>
              {trackerSaveStatus && (
                <span className={`text-sm font-semibold ${
                  trackerSaveStatus.includes('Failed')
                    ? 'text-red-600'
                    : trackerSaveStatus.includes('Saving')
                    ? 'text-amber-600'
                    : 'text-emerald-700'
                }`}>
                  {trackerSaveStatus}
                </span>
              )}
            </div>

            {nextMilestone && (
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-amber-800">
                Next milestone: <span className="font-bold">{nextMilestone.title}</span> - {nextMilestone.detail}
              </div>
            )}

            <div className="space-y-3">
              {HEALTH_MILESTONES.map((item) => {
                const completed = smokeFreeHours >= item.hours;
                return (
                  <div
                    key={item.title}
                    className={`rounded-lg border px-4 py-3 transition ${
                      completed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className={`font-bold ${completed ? 'text-green-800' : 'text-gray-700'}`}>
                          {completed ? '✅' : '⏳'} {item.title}
                        </p>
                        <p className={`text-sm mt-1 ${completed ? 'text-green-700' : 'text-gray-600'}`}>{item.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white shadow-2xl rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
            <h1 className="text-4xl font-bold text-center">Smoking Cessation Report Generator</h1>
            <p className="text-center mt-2 text-blue-100">Get your personalized quit plan with AI-powered insights</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Age</label>
                <input type="number" name="age" value={formData.age} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Years Smoking</label>
                <input type="number" name="years_smoking" value={formData.years_smoking} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cigarettes Per Day</label>
                <input type="number" name="cigarettes_per_day" value={formData.cigarettes_per_day} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Previous Quit Attempts</label>
                <input type="number" name="previous_attempts" value={formData.previous_attempts} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Craving Level (1-10)</label>
                <input type="number" name="craving_level" min="1" max="10" value={formData.craving_level} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Stress Level (1-10)</label>
                <input type="number" name="stress_level" min="1" max="10" value={formData.stress_level} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Physical Activity (1-10)</label>
                <input type="number" name="physical_activity" min="1" max="10" value={formData.physical_activity} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Support System (1-10)</label>
                <input type="number" name="support_system" min="1" max="10" value={formData.support_system} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Nicotine Dependence (1-10)</label>
                <input type="number" name="nicotine_dependence" min="1" max="10" value={formData.nicotine_dependence} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Reason for Starting</label>
                <select name="reason_for_starting" value={formData.reason_for_starting} onChange={handleChange} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Curiosity">Curiosity</option>
                  <option value="Peer Pressure">Peer Pressure</option>
                  <option value="Stress">Stress</option>
                  <option value="Social Influence">Social Influence</option>
                </select>
              </div>
            </div>

            <button type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-indigo-700 transition duration-300 shadow-lg">
              🎯 Generate Personalized Report
            </button>
            
            {status && (
              <div className={`text-center p-4 rounded-lg font-semibold ${
                status.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {status}
              </div>
            )}
          </form>

          {showReport && reportData && (
            <div className="p-8 bg-gray-50 border-t">
              <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Your Cessation Plan</h2>
                  <span className={`px-4 py-2 rounded-full font-bold ${
                    reportData.quit_probability >= 60 ? 'bg-green-100 text-green-800' : 
                    reportData.quit_probability >= 40 ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {reportData.quit_probability.toFixed(1)}% Success Rate
                  </span>
                </div>
                
                <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto mb-6">
                  {reportData.report?.text}
                </pre>

                <div className="flex gap-4">
                  <button
                    onClick={handleDownloadPDF}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition">
                    📥 Download PDF Report
                  </button>
                  {currentUser && (
                    <a href="/reports" 
                      className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition text-center">
                      📊 View All Reports
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
