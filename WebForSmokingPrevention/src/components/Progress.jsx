import React, { useState, useEffect } from 'react';
import { Calendar, PiggyBank, Trophy, TrendingUp } from 'lucide-react';

const Progress = () => {
  const [progress, setProgress] = useState({
    daysSmokeFree: 0,
    moneySaved: 0,
    cigarettesAvoided: 0,
    healthImprovement: 0
  });

  useEffect(() => {
    // Load progress from localStorage or API
    const userEmail = 'guest@example.com'; // Default for guest users
    const savedProgress = localStorage.getItem(`progress_${userEmail}`);
    if (savedProgress) {
      setProgress(JSON.parse(savedProgress));
    } else {
      // Initialize progress
      const quitDate = localStorage.getItem(`quit_date_${userEmail}`);
      if (quitDate) {
        calculateProgress(new Date(quitDate));
      }
    }
  }, []);

  const calculateProgress = (quitDate) => {
    const userEmail = 'guest@example.com';
    const now = new Date();
    const daysDiff = Math.floor((now - quitDate) / (1000 * 60 * 60 * 24));
    const cigarettesPerDay = 20; // Average
    const costPerCigarette = 3; // Average cost in rupees
    
    const newProgress = {
      daysSmokeFree: daysDiff,
      moneySaved: Math.round(daysDiff * cigarettesPerDay * costPerCigarette),
      cigarettesAvoided: daysDiff * cigarettesPerDay,
      healthImprovement: Math.min(100, daysDiff * 2) // 2% per day up to 100%
    };
    
    setProgress(newProgress);
    localStorage.setItem(`progress_${userEmail}`, JSON.stringify(newProgress));
  };

  const startTracking = () => {
    const userEmail = 'guest@example.com';
    const quitDate = new Date();
    localStorage.setItem(`quit_date_${userEmail}`, quitDate.toISOString());
    calculateProgress(quitDate);
  };

  if (progress.daysSmokeFree === 0 && !localStorage.getItem(`quit_date_guest@example.com`)) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">🎯 Start Your Journey</h2>
        <p className="text-gray-600 mb-6">
          Begin tracking your smoke-free progress and watch your savings grow!
        </p>
        <button
          onClick={startTracking}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-lg"
        >
          Start Tracking Now
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Your Progress</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Days Smoke Free */}
        <div className="bg-white rounded-2xl p-4 text-center shadow-md">
          <div className="w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
            <Calendar className="text-green-600" size={32} />
          </div>
          <div className="text-3xl font-bold text-green-600">{progress.daysSmokeFree}</div>
          <div className="text-sm text-gray-600 mt-1">Days</div>
        </div>

        {/* Money Saved */}
        <div className="bg-white rounded-2xl p-4 text-center shadow-md">
          <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
            <PiggyBank className="text-blue-600" size={32} />
          </div>
          <div className="text-3xl font-bold text-blue-600">₹{progress.moneySaved}</div>
          <div className="text-sm text-gray-600 mt-1">Saved</div>
        </div>

        {/* Cigarettes Avoided */}
        <div className="bg-white rounded-2xl p-4 text-center shadow-md">
          <div className="w-16 h-16 mx-auto mb-3 bg-purple-100 rounded-full flex items-center justify-center">
            <Trophy className="text-purple-600" size={32} />
          </div>
          <div className="text-3xl font-bold text-purple-600">{progress.cigarettesAvoided}</div>
          <div className="text-sm text-gray-600 mt-1">Cigarettes Avoided</div>
        </div>

        {/* Health Improvement */}
        <div className="bg-white rounded-2xl p-4 text-center shadow-md">
          <div className="w-16 h-16 mx-auto mb-3 bg-orange-100 rounded-full flex items-center justify-center">
            <TrendingUp className="text-orange-600" size={32} />
          </div>
          <div className="text-3xl font-bold text-orange-600">{progress.healthImprovement}%</div>
          <div className="text-sm text-gray-600 mt-1">Health Recovery</div>
        </div>
      </div>

      {/* Milestone Messages */}
      {progress.daysSmokeFree >= 7 && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl p-4 text-center">
          <p className="font-semibold">🎉 Week Milestone Achieved!</p>
          <p className="text-sm mt-1">Your lung function is improving!</p>
        </div>
      )}
    </div>
  );
};

export default Progress;
