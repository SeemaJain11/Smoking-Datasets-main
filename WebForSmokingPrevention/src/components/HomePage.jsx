import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import Progress from './Progress';
import Inspiration from './Inspiration';
import Games from './Games';
import InfoComponent from './Info';
import BottomNav from './BottomNav';

const HomePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeContent />;
      case 'form':
        navigate('/assessment');
        return null;
      case 'info':
        return (
          <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 pb-20">
            <div className="max-w-4xl mx-auto">
              <InfoComponent />
            </div>
          </div>
        );
      case 'profile':
        navigate('/profile');
        return null;
      default:
        return <HomeContent />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {renderContent()}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

// Home Content Component
const HomeContent = () => {
  const navigate = useNavigate();
  const [showGames, setShowGames] = useState(false);

  if (showGames) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 pb-20">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setShowGames(false)}
            className="mb-4 text-green-600 hover:text-green-700 font-semibold"
          >
            ← Back to Home
          </button>
          <Games />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Breathe Free</h1>
          <p className="text-green-100">Your journey to a smoke-free life</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
        {/* Progress Section */}
        <Progress />

        {/* Inspiration Section */}
        <Inspiration />

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {/* Track Your Progress */}
            <button
              onClick={() => navigate('/reports')}
              className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-4 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-2xl mb-2">📊</div>
              <h3 className="text-base font-bold mb-1">Track Progress</h3>
              <p className="text-blue-100 text-xs">View your history</p>
            </button>

            {/* Play Distraction Game */}
            <button
              onClick={() => setShowGames(true)}
              className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-4 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-2xl mb-2">🎮</div>
              <h3 className="text-base font-bold mb-1">Play Games</h3>
              <p className="text-purple-100 text-xs">Beat cravings</p>
            </button>

            {/* Talk to Therapist */}
            <button
              onClick={() => navigate('/contact')}
              className="bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-2xl p-4 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-2xl mb-2">💬</div>
              <h3 className="text-base font-bold mb-1">Get Support</h3>
              <p className="text-teal-100 text-xs">Contact us</p>
            </button>

            {/* View Reports */}
            <button
              onClick={() => navigate('/reports')}
              className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-4 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-2xl mb-2">📄</div>
              <h3 className="text-base font-bold mb-1">View Reports</h3>
              <p className="text-orange-100 text-xs">Access reports</p>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default HomePage;
