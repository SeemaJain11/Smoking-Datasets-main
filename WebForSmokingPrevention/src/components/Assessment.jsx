import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cigarette, Activity, Brain, Heart, TrendingUp, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

function Assessment() {
  const navigate = useNavigate();
  const { currentUser } = useFirebase();
  const [formData, setFormData] = useState({
    gender: 'Male',
    age: '25',
    years_smoking: '5',
    cigarettes_per_day: '10',
    previous_attempts: '2',
    craving_level: '3',
    stress_level: '3',
    physical_activity: '3',
    support_system: '2',
    nicotine_dependence: '5',
    reason_for_starting: 'Curiosity'
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age),
          years_smoking: Number(formData.years_smoking),
          cigarettes_per_day: Number(formData.cigarettes_per_day),
          previous_attempts: Number(formData.previous_attempts),
          craving_level: Number(formData.craving_level),
          stress_level: Number(formData.stress_level),
          physical_activity: Number(formData.physical_activity),
          support_system: Number(formData.support_system),
          nicotine_dependence: Number(formData.nicotine_dependence),
          user_email: currentUser?.email || 'anonymous@example.com',
          user_name: currentUser?.username || currentUser?.displayName || 'Anonymous User'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data);
        navigate('/dashboard', { state: { result: data } });
      } else {
        setError(data.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error(error);
      setError('Failed to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full shadow-lg">
              <Cigarette className="w-12 h-12 text-white" strokeWidth={2} />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Smoking Cessation Advisor
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get personalized recommendations and quit success predictions powered by AI
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-lg card-hover">
            <Activity className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="text-2xl font-bold text-gray-800">Track</h3>
            <p className="text-gray-600 text-sm">Monitor your progress</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg card-hover">
            <Brain className="w-8 h-8 text-purple-600 mb-3" />
            <h3 className="text-2xl font-bold text-gray-800">AI-Powered</h3>
            <p className="text-gray-600 text-sm">Smart predictions</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg card-hover">
            <Heart className="w-8 h-8 text-pink-600 mb-3" />
            <h3 className="text-2xl font-bold text-gray-800">Personalized</h3>
            <p className="text-gray-600 text-sm">Custom recommendations</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg card-hover">
            <TrendingUp className="w-8 h-8 text-green-600 mb-3" />
            <h3 className="text-2xl font-bold text-gray-800">Success</h3>
            <p className="text-gray-600 text-sm">Achieve your goals</p>
          </div>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Your Smoking Profile</h2>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                Basic Information
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select 
                    name="gender" 
                    value={formData.gender} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                  <input 
                    type="number" 
                    name="age" 
                    value={formData.age} 
                    onChange={handleChange}
                    min="10"
                    max="100"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Starting</label>
                  <select 
                    name="reason_for_starting" 
                    value={formData.reason_for_starting} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="Curiosity">Curiosity</option>
                    <option value="Peer Pressure">Peer Pressure</option>
                    <option value="Stress Relief">Stress Relief</option>
                    <option value="Social Smoking">Social Smoking</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Smoking Habits */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-purple-600 font-bold">2</span>
                </div>
                Smoking Habits
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Years Smoking</label>
                  <input 
                    type="number" 
                    name="years_smoking" 
                    value={formData.years_smoking} 
                    onChange={handleChange}
                    min="0"
                    max="80"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cigarettes Per Day</label>
                  <input 
                    type="number" 
                    name="cigarettes_per_day" 
                    value={formData.cigarettes_per_day} 
                    onChange={handleChange}
                    min="1"
                    max="100"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Previous Quit Attempts</label>
                  <input 
                    type="number" 
                    name="previous_attempts" 
                    value={formData.previous_attempts} 
                    onChange={handleChange}
                    min="0"
                    max="50"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                    required 
                  />
                </div>
              </div>
            </div>

            {/* Health & Lifestyle */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-pink-600 font-bold">3</span>
                </div>
                Health & Lifestyle
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Craving Level (1-5): <span className="text-blue-600 font-semibold">{formData.craving_level}</span>
                  </label>
                  <input 
                    type="range" 
                    name="craving_level" 
                    value={formData.craving_level} 
                    onChange={handleChange}
                    min="1"
                    max="5"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stress Level (1-5): <span className="text-purple-600 font-semibold">{formData.stress_level}</span>
                  </label>
                  <input 
                    type="range" 
                    name="stress_level" 
                    value={formData.stress_level} 
                    onChange={handleChange}
                    min="1"
                    max="5"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Physical Activity (1-5): <span className="text-green-600 font-semibold">{formData.physical_activity}</span>
                  </label>
                  <input 
                    type="range" 
                    name="physical_activity" 
                    value={formData.physical_activity} 
                    onChange={handleChange}
                    min="1"
                    max="5"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Sedentary</span>
                    <span>Active</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Support System (1-5): <span className="text-orange-600 font-semibold">{formData.support_system}</span>
                  </label>
                  <input 
                    type="range" 
                    name="support_system" 
                    value={formData.support_system} 
                    onChange={handleChange}
                    min="1"
                    max="5"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>None</span>
                    <span>Strong</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Nicotine Dependence */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-red-600 font-bold">4</span>
                </div>
                Nicotine Dependence
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nicotine Dependence Score (1-10): <span className="text-red-600 font-semibold">{formData.nicotine_dependence}</span>
                </label>
                <input 
                  type="range" 
                  name="nicotine_dependence" 
                  value={formData.nicotine_dependence} 
                  onChange={handleChange}
                  min="1"
                  max="10"
                  className="w-full h-3 bg-gradient-to-r from-green-200 via-yellow-200 to-red-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low Dependence</span>
                  <span>High Dependence</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-6 h-6" />
                    Get Your Personalized Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Information Cards */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">🎯 Accurate Predictions</h4>
            <p className="text-sm text-blue-800">Our AI model analyzes your data to provide accurate quit success predictions.</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
            <h4 className="font-semibold text-purple-900 mb-2">📊 Detailed Reports</h4>
            <p className="text-sm text-purple-800">Get comprehensive reports with personalized recommendations and action plans.</p>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-6 rounded-xl border border-pink-200">
            <h4 className="font-semibold text-pink-900 mb-2">💪 Support & Guidance</h4>
            <p className="text-sm text-pink-800">Receive ongoing support and evidence-based strategies for success.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Assessment;
