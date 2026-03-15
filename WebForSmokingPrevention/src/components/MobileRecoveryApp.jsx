import React, { useMemo, useState } from 'react';
import { AlertTriangle, BarChart2, Calendar, ChevronLeft, CircleUser, Gamepad2, HeartPulse, Home, Info, MessageCircle, Play, Send, UserRoundPen } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'form', label: 'Track', icon: UserRoundPen },
  { id: 'info', label: 'Info', icon: Info },
  { id: 'profile', label: 'Profile', icon: CircleUser },
];

function MobileRecoveryApp() {
  const { currentUser } = useFirebase();
  const navigate = useNavigate();
  const [tab, setTab] = useState('home');
  const [showTherapistChat, setShowTherapistChat] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [chatText, setChatText] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { from: 'system', text: 'Start your conversation with Piyush' }
  ]);

  const [formData, setFormData] = useState({
    name: currentUser?.username || 'User Name',
    gender: 'Female',
    age: currentUser?.profile?.age || 21,
    cigarettesPerDay: 4,
    yearsSmoking: 5,
    stressLevel: 5,
    supportSystem: 4
  });

  const [breathingState, setBreathingState] = useState('Ready');
  const [breathingTime, setBreathingTime] = useState(0);
  const [breathingCycles, setBreathingCycles] = useState(0);
  const [runningBreathing, setRunningBreathing] = useState(false);

  const smokeFreeDays = useMemo(() => {
    const startDate = currentUser?.profile?.quitTracking?.quitStartDate;
    if (!startDate) return 4;
    const diff = Date.now() - new Date(startDate).getTime();
    if (Number.isNaN(diff) || diff < 0) return 0;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }, [currentUser]);

  const moneySaved = useMemo(() => {
    const cpd = Number(currentUser?.profile?.quitTracking?.cigarettesPerDay || 4);
    const cost = Number(currentUser?.profile?.quitTracking?.costPerCigarette || 15);
    return smokeFreeDays * cpd * cost;
  }, [currentUser, smokeFreeDays]);

  const sendChat = () => {
    if (!chatText.trim()) return;
    const userMsg = { from: 'me', text: chatText.trim() };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatText('');

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          from: 'therapist',
          text: 'Thanks for sharing. Try 4 deep breaths now and drink water. I am with you.'
        }
      ]);
    }, 500);
  };

  const startBreathing = () => {
    if (runningBreathing) return;
    setRunningBreathing(true);
    setBreathingTime(0);
    setBreathingCycles(0);
    setBreathingState('Inhale');

    let phase = 'Inhale';
    let ticks = 0;
    let cycles = 0;

    const interval = setInterval(() => {
      ticks += 1;
      setBreathingTime(ticks);

      if (ticks % 4 === 0) {
        phase = phase === 'Inhale' ? 'Exhale' : 'Inhale';
        setBreathingState(phase);
        if (phase === 'Inhale') {
          cycles += 1;
          setBreathingCycles(cycles);
        }
      }

      if (cycles >= 5) {
        clearInterval(interval);
        setRunningBreathing(false);
        setBreathingState('Completed');
      }
    }, 1000);
  };

  // --- Tab content ---

  const homeTab = (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl md:text-4xl font-black text-green-700">🌿 Breathe Free</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">Your journey to a smoke-free life</p>
      </div>

      {/* Stats grid */}
      <div>
        <h2 className="text-base md:text-lg font-bold text-gray-700 mb-3 uppercase tracking-wide">Your Progress</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-green-50 rounded-2xl p-4 border border-green-200 text-center">
            <div className="h-10 w-10 rounded-full border-2 border-green-400 mx-auto flex items-center justify-center">
              <Calendar className="text-green-600" size={18} />
            </div>
            <p className="text-2xl md:text-3xl font-black mt-2">{smokeFreeDays}</p>
            <p className="text-gray-500 text-xs md:text-sm mt-0.5">Days Smoke-Free</p>
          </div>
          <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200 text-center">
            <div className="h-10 w-10 rounded-full border-2 border-blue-400 mx-auto flex items-center justify-center">
              <span className="text-base font-bold text-blue-600">₹</span>
            </div>
            <p className="text-2xl md:text-3xl font-black mt-2">₹{moneySaved}</p>
            <p className="text-gray-500 text-xs md:text-sm mt-0.5">Money Saved</p>
          </div>
          <div className="bg-purple-50 rounded-2xl p-4 border border-purple-200 text-center">
            <div className="h-10 w-10 rounded-full border-2 border-purple-400 mx-auto flex items-center justify-center">
              <HeartPulse className="text-purple-600" size={18} />
            </div>
            <p className="text-2xl md:text-3xl font-black mt-2">{smokeFreeDays * 10}</p>
            <p className="text-gray-500 text-xs md:text-sm mt-0.5">Cigs Avoided</p>
          </div>
          <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-200 text-center">
            <div className="h-10 w-10 rounded-full border-2 border-yellow-400 mx-auto flex items-center justify-center">
              <BarChart2 className="text-yellow-600" size={18} />
            </div>
            <p className="text-2xl md:text-3xl font-black mt-2">{Math.floor(smokeFreeDays / 7)}</p>
            <p className="text-gray-500 text-xs md:text-sm mt-0.5">Weeks Strong</p>
          </div>
        </div>
      </div>

      {/* Inspiration + Quick Actions side-by-side on desktop */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-yellow-50 to-green-50 border border-green-100">
          <p className="font-black text-base md:text-lg text-gray-800 mb-2">💬 Today's Inspiration</p>
          <p className="text-sm md:text-base text-gray-700 leading-relaxed italic">
            "Every journey begins with a single step. Your decision to quit smoking is a powerful first step towards a healthier life."
          </p>
        </div>

        <div className="rounded-2xl p-5 bg-white border border-gray-100 shadow-sm">
          <p className="font-black text-base md:text-lg text-gray-800 mb-3">⚡ Health Milestones</p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${smokeFreeDays >= 1 ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span className={smokeFreeDays >= 1 ? 'text-gray-800 font-medium' : 'text-gray-400'}>20 min — Heart rate normalizes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${smokeFreeDays >= 1 ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span className={smokeFreeDays >= 1 ? 'text-gray-800 font-medium' : 'text-gray-400'}>1 day — CO levels drop</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${smokeFreeDays >= 3 ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span className={smokeFreeDays >= 3 ? 'text-gray-800 font-medium' : 'text-gray-400'}>3 days — Nicotine cleared</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${smokeFreeDays >= 14 ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span className={smokeFreeDays >= 14 ? 'text-gray-800 font-medium' : 'text-gray-400'}>2 weeks — Circulation improves</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${smokeFreeDays >= 30 ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span className={smokeFreeDays >= 30 ? 'text-gray-800 font-medium' : 'text-gray-400'}>1 month — Lung function improves</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base md:text-lg font-bold text-gray-700 mb-3 uppercase tracking-wide">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => setTab('form')}
            className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-3.5 font-semibold text-gray-700 border border-green-100 hover:bg-green-100 active:scale-95 transition text-sm"
          >
            <span className="h-9 w-9 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
              <HeartPulse className="text-green-600" size={18} />
            </span>
            <span className="text-left">
              <span className="block font-bold">Track Progress</span>
              <span className="text-xs text-gray-500 font-normal">Log your journey</span>
            </span>
            <span className="ml-auto text-green-500 text-lg">→</span>
          </button>
          <button
            onClick={() => setShowTherapistChat(true)}
            className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3.5 font-semibold text-gray-700 border border-blue-100 hover:bg-blue-100 active:scale-95 transition text-sm"
          >
            <span className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="text-blue-600" size={18} />
            </span>
            <span className="text-left">
              <span className="block font-bold">Talk to Therapist</span>
              <span className="text-xs text-gray-500 font-normal">Get expert support</span>
            </span>
            <span className="ml-auto text-blue-500 text-lg">→</span>
          </button>
          <button
            onClick={() => setShowBreathing(true)}
            className="flex items-center gap-3 rounded-xl bg-yellow-50 px-4 py-3.5 font-semibold text-gray-700 border border-yellow-100 hover:bg-yellow-100 active:scale-95 transition text-sm"
          >
            <span className="h-9 w-9 rounded-lg bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <Gamepad2 className="text-yellow-600" size={18} />
            </span>
            <span className="text-left">
              <span className="block font-bold">Breathing Exercise</span>
              <span className="text-xs text-gray-500 font-normal">Calm a craving</span>
            </span>
            <span className="ml-auto text-yellow-600 text-lg">→</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
          <button
            onClick={() => navigate('/reports')}
            className="min-h-[44px] rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition"
          >
            Reports
          </button>
          <button
            onClick={() => navigate('/contact')}
            className="min-h-[44px] rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition"
          >
            Contact
          </button>
          <button
            onClick={() => navigate('/wellness')}
            className="min-h-[44px] rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-100 transition"
          >
            Game & Wellness
          </button>
          <button
            onClick={() => navigate('/dashboard-classic')}
            className="min-h-[44px] rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-100 transition"
          >
            Quote & Progress
          </button>
        </div>
      </div>
    </div>
  );

  const formTab = (
    <div className="p-4 md:p-8">
      <div className="max-w-xl w-full">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
            <HeartPulse className="text-green-600" size={22} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-gray-800">Start Your Journey</h1>
            <p className="text-sm text-gray-500">Tell us about your smoking habits</p>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>Step 7 of 12</span>
            <span>58%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full" style={{ width: '58%' }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Your Name</label>
            <input
              className="w-full mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Gender</label>
            <div className="mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 flex items-center gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={formData.gender === 'Male'} onChange={() => setFormData((p) => ({ ...p, gender: 'Male' }))} />
                Male
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={formData.gender === 'Female'} onChange={() => setFormData((p) => ({ ...p, gender: 'Female' }))} />
                Female
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Your Age</label>
              <input
                type="number"
                className="w-full mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                value={formData.age}
                onChange={(e) => setFormData((p) => ({ ...p, age: Number(e.target.value || 0) }))}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Cigarettes/Day</label>
              <input
                type="number"
                className="w-full mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                value={formData.cigarettesPerDay}
                onChange={(e) => setFormData((p) => ({ ...p, cigarettesPerDay: Number(e.target.value || 0) }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Years Smoking</label>
              <input
                type="number"
                className="w-full mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                value={formData.yearsSmoking}
                onChange={(e) => setFormData((p) => ({ ...p, yearsSmoking: Number(e.target.value || 0) }))}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Stress Level (1–10)</label>
              <input
                type="number"
                min="1"
                max="10"
                className="w-full mt-1.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                value={formData.stressLevel}
                onChange={(e) => setFormData((p) => ({ ...p, stressLevel: Number(e.target.value || 0) }))}
              />
            </div>
          </div>
          <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition text-sm mt-2">
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );

  const infoTab = (
    <div className="p-4 md:p-8 space-y-5 max-w-4xl">
      <h1 className="text-xl md:text-2xl font-black text-gray-800">Smoking Information</h1>

      <div className="rounded-2xl bg-red-50 border border-red-200 p-5">
        <p className="flex items-center gap-2 text-base md:text-lg font-black text-red-700">
          <AlertTriangle size={18} /> The Reality of Smoking
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Smoking affects nearly every organ in your body and is responsible for nearly 1 in 5 deaths worldwide.
        </p>
        <div className="grid grid-cols-3 text-center mt-4 gap-2">
          <div className="bg-red-100 rounded-xl p-3">
            <p className="text-red-600 text-xl md:text-2xl font-black">90%</p>
            <p className="text-xs text-gray-600 mt-0.5">of lung cancer</p>
          </div>
          <div className="bg-red-100 rounded-xl p-3">
            <p className="text-red-600 text-xl md:text-2xl font-black">30%</p>
            <p className="text-xs text-gray-600 mt-0.5">stroke risk</p>
          </div>
          <div className="bg-red-100 rounded-xl p-3">
            <p className="text-red-600 text-xl md:text-2xl font-black">12+</p>
            <p className="text-xs text-gray-600 mt-0.5">years of life lost</p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {[
          {
            title: '🫁 Respiratory System',
            text: 'Lung cancer, COPD, asthma attacks, and chronic breathing problems from years of smoke damaging airways.',
            color: 'border-orange-100 bg-orange-50'
          },
          {
            title: '❤️ Cardiovascular System',
            text: 'Higher risk of heart attack, stroke, blood pressure issues, and damaged blood vessels.',
            color: 'border-red-100 bg-red-50'
          },
          {
            title: '✅ Benefits of Quitting',
            text: 'Within 20 minutes, heart rate drops. Within a year, heart disease risk halves. Breathing improves.',
            color: 'border-green-100 bg-green-50'
          },
          {
            title: '🧠 Mental Health',
            text: 'Quitting reduces anxiety, depression, and stress levels significantly within weeks.',
            color: 'border-blue-100 bg-blue-50'
          }
        ].map(({ title, text, color }) => (
          <div key={title} className={`rounded-2xl border p-4 ${color}`}>
            <p className="text-sm font-black text-gray-800">{title}</p>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const profileTab = (
    <div className="p-4 md:p-8">
      <div className="max-w-lg w-full space-y-4">
        <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
          <div className="h-16 w-16 rounded-full bg-green-500 flex items-center justify-center text-white text-2xl font-black flex-shrink-0 shadow">
            {(currentUser?.username || 'U')[0].toUpperCase()}
          </div>
          <div>
            <p className="text-lg md:text-xl font-black text-gray-800">{currentUser?.username || 'User Profile'}</p>
            <p className="text-sm text-gray-500">{currentUser?.email || 'user@example.com'}</p>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${currentUser?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
              {currentUser?.role === 'admin' ? 'Administrator' : 'Member'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <p className="px-5 py-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wide border-b">Personal Details</p>
          <div className="divide-y divide-gray-100">
            {[
              ['Username', currentUser?.username],
              ['Email', currentUser?.email],
              ['Age', currentUser?.profile?.age],
              ['Location', currentUser?.profile?.location],
              ['Smoke-Free Days', `${smokeFreeDays} days`],
              ['Money Saved', `₹${moneySaved}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between px-5 py-3 text-sm">
                <span className="text-gray-500">{label}</span>
                <span className={`font-medium ${label === 'Smoke-Free Days' || label === 'Money Saved' ? 'text-green-600 font-semibold' : 'text-gray-800'}`}>
                  {value || 'N/A'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 fixed top-0 bottom-0 left-0 z-30 shadow-sm">
        <div className="p-5 border-b border-gray-100">
          <h1 className="text-lg font-black text-green-700">🌿 Breathe Free</h1>
          <p className="text-xs text-gray-400 mt-0.5">Smoke-Free Dashboard</p>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === id
                  ? 'bg-green-100 text-green-700 shadow-sm'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
          <div className="pt-3 mt-3 border-t border-gray-100">
            <button
              onClick={() => setShowTherapistChat(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
            >
              <MessageCircle size={17} />
              Chat Therapist
            </button>
            <button
              onClick={() => setShowBreathing(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-yellow-700 hover:bg-yellow-50 transition"
            >
              <Gamepad2 size={17} />
              Breathing
            </button>
          </div>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center text-white font-black text-xs flex-shrink-0">
              {(currentUser?.username || 'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-800 truncate">{currentUser?.username || 'User'}</p>
              <p className="text-xs text-gray-400 truncate">{currentUser?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-56 min-h-screen overflow-y-auto pb-20 md:pb-6">
        {tab === 'home' && homeTab}
        {tab === 'form' && formTab}
        {tab === 'info' && infoTab}
        {tab === 'profile' && profileTab}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around z-40 safe-bottom">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-col items-center gap-0.5 py-2 px-4 text-xs font-medium transition ${
              tab === id ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </nav>

      {/* Therapist Chat — bottom-right panel on desktop, fullscreen on mobile */}
      {showTherapistChat && (
        <div className="fixed z-50 inset-0 md:inset-auto md:right-6 md:bottom-6 md:top-auto md:left-auto md:w-[360px] md:h-[520px] bg-white flex flex-col md:rounded-2xl md:shadow-2xl md:border border-gray-200">
          <div className="flex items-center gap-3 p-4 border-b bg-white md:rounded-t-2xl flex-shrink-0">
            <button onClick={() => setShowTherapistChat(false)} className="p-1 hover:bg-gray-100 rounded-full transition">
              <ChevronLeft size={20} />
            </button>
            <div className="h-9 w-9 rounded-full bg-green-100 flex items-center justify-center font-black text-green-700 flex-shrink-0">
              P
            </div>
            <div>
              <p className="font-bold text-sm">Piyush</p>
              <p className="text-xs text-gray-500">Smoking Cessation Specialist</p>
            </div>
          </div>
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-2">
            {chatMessages.map((msg, i) => (
              <div key={`${msg.from}-${i}`} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                <span className={`inline-block px-3 py-2 rounded-2xl text-sm max-w-[80%] leading-relaxed ${
                  msg.from === 'me'
                    ? 'bg-green-500 text-white rounded-br-sm'
                    : 'bg-white text-gray-700 border border-gray-200 rounded-bl-sm'
                }`}>
                  {msg.text}
                </span>
              </div>
            ))}
          </div>
          <div className="p-3 border-t bg-white flex gap-2 md:rounded-b-2xl flex-shrink-0">
            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChat()}
              className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              placeholder="Type a message..."
            />
            <button
              onClick={sendChat}
              className="h-9 w-9 rounded-full bg-green-500 text-white flex items-center justify-center hover:bg-green-600 transition flex-shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Breathing Exercise — centered modal on desktop */}
      {showBreathing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-[#dfe7ef] w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 flex items-center gap-3 bg-white border-b">
              <button className="p-1 hover:bg-gray-100 rounded-full transition" onClick={() => setShowBreathing(false)}>
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-base font-black text-gray-800">Breathing Exercise</h2>
            </div>
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <div className="w-36 h-36 rounded-3xl bg-green-200 flex items-center justify-center shadow-inner">
                <div
                  className={`rounded-2xl bg-green-400 transition-all duration-1000 ${
                    breathingState === 'Inhale' ? 'w-28 h-28' : 'w-16 h-16'
                  }`}
                />
              </div>
              <p className="text-green-700 text-2xl font-black mt-5">{breathingState}</p>
              <p className="text-base text-gray-600 mt-1">Time: {breathingTime}s | Cycles: {breathingCycles}/5</p>
              <button
                onClick={startBreathing}
                disabled={runningBreathing}
                className="mt-5 h-14 w-14 rounded-2xl bg-green-600 text-white flex items-center justify-center hover:bg-green-700 transition disabled:opacity-60 mx-auto"
              >
                <Play size={24} />
              </button>
              {breathingState === 'Completed' && (
                <p className="mt-3 text-green-700 font-semibold text-sm">🎉 Well done! 5 cycles complete.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MobileRecoveryApp;
