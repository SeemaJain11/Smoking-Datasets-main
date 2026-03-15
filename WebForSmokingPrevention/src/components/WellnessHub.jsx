import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useFirebase } from '../contexts/FirebaseContext';

const STORAGE_KEY = 'wellness_progress_entries';

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function WellnessHub() {
  const { currentUser } = useFirebase();

  const [entries, setEntries] = useState([]);
  const [checkIn, setCheckIn] = useState({
    date: getTodayDate(),
    mood: 'Okay',
    smokedToday: 'No',
    cravingLevel: '4',
    note: ''
  });

  const [therapistForm, setTherapistForm] = useState({
    name: currentUser?.username || '',
    email: currentUser?.email || '',
    preferredTime: 'Evening',
    message: ''
  });

  const [therapistStatus, setTherapistStatus] = useState('');

  const [gameRunning, setGameRunning] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [targetPos, setTargetPos] = useState({ top: 45, left: 45 });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setEntries(Array.isArray(parsed) ? parsed : []);
    } catch {
      setEntries([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    setTherapistForm((prev) => ({
      ...prev,
      name: currentUser?.username || prev.name,
      email: currentUser?.email || prev.email
    }));
  }, [currentUser]);

  useEffect(() => {
    if (!gameRunning) {
      return;
    }

    if (secondsLeft <= 0) {
      setGameRunning(false);
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameRunning, secondsLeft]);

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [entries]);

  const smokeFreeEntries = entries.filter((entry) => entry.smokedToday === 'No').length;
  const avgCraving = entries.length
    ? (entries.reduce((sum, entry) => sum + Number(entry.cravingLevel || 0), 0) / entries.length).toFixed(1)
    : '0.0';

  const currentStreak = useMemo(() => {
    if (entries.length === 0) {
      return 0;
    }

    const map = new Map(entries.map((entry) => [entry.date, entry]));
    let streak = 0;
    const cursor = new Date();

    while (true) {
      const key = cursor.toISOString().slice(0, 10);
      const entry = map.get(key);
      if (!entry || entry.smokedToday !== 'No') {
        break;
      }
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }, [entries]);

  const weeklySmokeFreeRate = useMemo(() => {
    const now = new Date();
    const last7 = [];

    for (let i = 0; i < 7; i += 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      last7.push(d.toISOString().slice(0, 10));
    }

    const map = new Map(entries.map((entry) => [entry.date, entry]));
    const smokeFreeDays = last7.filter((date) => map.get(date)?.smokedToday === 'No').length;
    return Math.round((smokeFreeDays / 7) * 100);
  }, [entries]);

  const handleCheckInSubmit = (e) => {
    e.preventDefault();

    const next = {
      ...checkIn,
      cravingLevel: Number(checkIn.cravingLevel),
      createdAt: new Date().toISOString()
    };

    setEntries((prev) => {
      const withoutToday = prev.filter((entry) => entry.date !== next.date);
      return [...withoutToday, next];
    });

    setCheckIn((prev) => ({ ...prev, note: '' }));
  };

  const handleTherapistSubmit = async (e) => {
    e.preventDefault();
    setTherapistStatus('Sending request...');

    try {
      await apiFetch('/contacts', {
        method: 'POST',
        body: JSON.stringify({
          name: therapistForm.name,
          email: therapistForm.email,
          subject: 'Therapist consultation request',
          message: `Preferred time: ${therapistForm.preferredTime}\n\n${therapistForm.message}`
        })
      });

      setTherapistStatus('Request sent successfully. Our team will contact you soon.');
      setTherapistForm((prev) => ({ ...prev, message: '' }));
    } catch (error) {
      setTherapistStatus(error.message || 'Failed to send request. Please try again.');
    }
  };

  const startGame = () => {
    setGameRunning(true);
    setGameScore(0);
    setSecondsLeft(30);
    setTargetPos({ top: 45, left: 45 });
  };

  const hitTarget = () => {
    if (!gameRunning) {
      return;
    }

    setGameScore((prev) => prev + 1);
    setTargetPos({
      top: Math.floor(Math.random() * 80) + 5,
      left: Math.floor(Math.random() * 80) + 5
    });
  };

  const openGameFromCard = () => {
    document.getElementById('distraction-game')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    startGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-blue-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-cyan-100">
          <h1 className="text-3xl font-black text-gray-800">Wellness Hub</h1>
          <p className="text-gray-600 mt-2">Track your progress, request therapist support, and play a focus game during cravings.</p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Link
              to="/dashboard"
              className="min-h-[52px] rounded-xl bg-cyan-50 border border-cyan-200 px-4 py-3 flex items-center justify-between font-semibold text-cyan-800 hover:bg-cyan-100 transition"
            >
              <span>My Progress</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/reports"
              className="min-h-[52px] rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 flex items-center justify-between font-semibold text-indigo-800 hover:bg-indigo-100 transition"
            >
              <span>My Reports</span>
              <span aria-hidden="true">→</span>
            </Link>
            <button
              type="button"
              onClick={openGameFromCard}
              className="min-h-[52px] rounded-xl bg-orange-50 border border-orange-200 px-4 py-3 flex items-center justify-between font-semibold text-orange-800 hover:bg-orange-100 transition"
            >
              <span>Open Game</span>
              <span aria-hidden="true">→</span>
            </button>
            <Link
              to="/contact"
              className="min-h-[52px] rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between font-semibold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <span>Contact Team</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6 border border-green-100">
            <h2 className="text-2xl font-bold text-gray-800">Progress Tracker</h2>
            <p className="text-gray-600 mt-1">Daily check-ins help you see patterns and build momentum.</p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
              <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                <p className="text-sm text-green-700 font-semibold">Current Streak</p>
                <p className="text-3xl font-black text-green-800">{currentStreak}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <p className="text-sm text-blue-700 font-semibold">Total Check-ins</p>
                <p className="text-3xl font-black text-blue-800">{entries.length}</p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                <p className="text-sm text-emerald-700 font-semibold">Smoke-Free Days</p>
                <p className="text-3xl font-black text-emerald-800">{smokeFreeEntries}</p>
              </div>
              <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-200">
                <p className="text-sm text-indigo-700 font-semibold">Avg Craving</p>
                <p className="text-3xl font-black text-indigo-800">{avgCraving}</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Weekly Smoke-Free Rate</span>
                <span className="font-bold">{weeklySmokeFreeRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-3 rounded-full transition-all" style={{ width: `${weeklySmokeFreeRate}%` }} />
              </div>
            </div>

            <form onSubmit={handleCheckInSubmit} className="mt-6 grid md:grid-cols-2 gap-4">
              <input
                type="date"
                value={checkIn.date}
                onChange={(e) => setCheckIn((prev) => ({ ...prev, date: e.target.value }))}
                className="px-4 py-3 border rounded-lg"
                required
              />
              <select
                value={checkIn.mood}
                onChange={(e) => setCheckIn((prev) => ({ ...prev, mood: e.target.value }))}
                className="px-4 py-3 border rounded-lg"
              >
                <option>Great</option>
                <option>Good</option>
                <option>Okay</option>
                <option>Low</option>
              </select>
              <select
                value={checkIn.smokedToday}
                onChange={(e) => setCheckIn((prev) => ({ ...prev, smokedToday: e.target.value }))}
                className="px-4 py-3 border rounded-lg"
              >
                <option value="No">Smoke-free today</option>
                <option value="Yes">I smoked today</option>
              </select>
              <input
                type="number"
                min="0"
                max="10"
                value={checkIn.cravingLevel}
                onChange={(e) => setCheckIn((prev) => ({ ...prev, cravingLevel: e.target.value }))}
                className="px-4 py-3 border rounded-lg"
                placeholder="Craving level (0-10)"
              />
              <textarea
                value={checkIn.note}
                onChange={(e) => setCheckIn((prev) => ({ ...prev, note: e.target.value }))}
                className="md:col-span-2 px-4 py-3 border rounded-lg"
                rows="3"
                placeholder="Notes: triggers, wins, what helped today"
              />
              <button type="submit" className="md:col-span-2 bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition">
                Save Daily Check-in
              </button>
            </form>

            <div className="mt-6 max-h-56 overflow-y-auto border rounded-xl">
              {sortedEntries.length === 0 ? (
                <p className="p-4 text-gray-500">No check-ins yet. Add your first entry.</p>
              ) : (
                sortedEntries.map((entry) => (
                  <div key={entry.date} className="p-4 border-b last:border-b-0">
                    <div className="flex justify-between">
                      <p className="font-semibold text-gray-800">{entry.date}</p>
                      <p className={`font-semibold ${entry.smokedToday === 'No' ? 'text-green-600' : 'text-red-600'}`}>
                        {entry.smokedToday === 'No' ? 'Smoke-free' : 'Smoked'}
                      </p>
                    </div>
                    <p className="text-sm text-gray-600">Mood: {entry.mood} | Craving: {entry.cravingLevel}/10</p>
                    {entry.note ? <p className="text-sm text-gray-700 mt-1">{entry.note}</p> : null}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100">
            <h2 className="text-xl font-bold text-gray-800">Talk to a Therapist</h2>
            <p className="text-gray-600 mt-1 text-sm">Request a callback from our counseling team.</p>

            <form onSubmit={handleTherapistSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                value={therapistForm.name}
                onChange={(e) => setTherapistForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Your name"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <input
                type="email"
                value={therapistForm.email}
                onChange={(e) => setTherapistForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="Your email"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <select
                value={therapistForm.preferredTime}
                onChange={(e) => setTherapistForm((prev) => ({ ...prev, preferredTime: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option>Morning</option>
                <option>Afternoon</option>
                <option>Evening</option>
              </select>
              <textarea
                value={therapistForm.message}
                onChange={(e) => setTherapistForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Share what support you need"
                rows="4"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition">
                Request Therapist Call
              </button>
            </form>

            {therapistStatus && (
              <p className={`mt-3 text-sm font-medium ${therapistStatus.includes('successfully') ? 'text-green-700' : therapistStatus.includes('Sending') ? 'text-amber-700' : 'text-red-700'}`}>
                {therapistStatus}
              </p>
            )}

            <div className="mt-5 p-3 rounded-lg bg-purple-50 border border-purple-200 text-sm text-purple-900">
              <p className="font-semibold">Immediate support</p>
              <p>National Quitline: 1800-11-2356</p>
            </div>
          </section>
        </div>

        <section id="distraction-game" className="bg-white rounded-2xl shadow-xl p-6 border border-orange-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Distraction Game: Tap the Dot</h2>
              <p className="text-gray-600">30-second focus game to ride out cravings.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-bold">Time: {secondsLeft}s</span>
              <span className="px-3 py-1 rounded-full bg-cyan-100 text-cyan-700 font-bold">Score: {gameScore}</span>
              <button onClick={startGame} className="min-h-[44px] bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition">
                {gameRunning ? 'Restart' : 'Start Game'}
              </button>
            </div>
          </div>

          <div className="mt-4 relative h-72 rounded-xl border-2 border-dashed border-orange-200 bg-orange-50 overflow-hidden">
            {!gameRunning && (
              <button
                type="button"
                onClick={startGame}
                className="absolute inset-0 flex items-center justify-center text-center text-gray-600 px-6 hover:bg-orange-100/40 transition"
              >
                Press Start and tap the moving target as many times as possible.
              </button>
            )}

            {gameRunning && (
              <button
                onClick={hitTarget}
                className="absolute h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 shadow-lg"
                style={{ top: `${targetPos.top}%`, left: `${targetPos.left}%`, transform: 'translate(-50%, -50%)' }}
                aria-label="Tap target"
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default WellnessHub;
