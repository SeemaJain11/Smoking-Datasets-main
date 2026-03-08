import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Camera, Edit2, Save, X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

const Profile = () => {
  const navigate = useNavigate();
  const { user, currentUser } = useFirebase();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    phone: '',
    age: '',
    quitDate: '',
    cigarettesPerDay: '',
    yearsSmoked: ''
  });

  useEffect(() => {
    // Load profile data from localStorage or Firebase
    const savedProfile = localStorage.getItem(`profile_${user?.email}`);
    if (savedProfile) {
      setProfileData(JSON.parse(savedProfile));
    } else if (user) {
      setProfileData(prev => ({
        ...prev,
        username: user.displayName || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    localStorage.setItem(`profile_${user?.email}`, JSON.stringify(profileData));
    setIsEditing(false);
  };

  const handleCancel = () => {
    const savedProfile = localStorage.getItem(`profile_${user?.email}`);
    if (savedProfile) {
      setProfileData(JSON.parse(savedProfile));
    }
    setIsEditing(false);
  };

  if (!user && !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-32 h-32 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg mx-auto mb-4">
            ?
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Guest User</h2>
          <p className="text-gray-600 mb-6">Sign in to save your progress and access personalized features</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 shadow-lg mb-6">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Profile</h1>
            <p className="text-green-100">Manage your personal information</p>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-300"
            >
              <Edit2 size={20} />
              <span>Edit</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-300"
              >
                <Save size={20} />
                <span>Save</span>
              </button>
              <button
                onClick={handleCancel}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-300"
              >
                <X size={20} />
                <span>Cancel</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Picture */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg">
                {profileData.username ? profileData.username[0].toUpperCase() : user?.email?.[0].toUpperCase()}
              </div>
              <button className="absolute bottom-0 right-0 bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-lg transition-colors">
                <Camera size={20} />
              </button>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mt-4">{profileData.username || 'User'}</h2>
            <p className="text-gray-600">{profileData.email}</p>
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <User className="text-green-600" size={24} />
            Personal Details
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <User size={16} />
                Username
              </label>
              <input
                type="text"
                name="username"
                value={profileData.username}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Mail size={16} />
                Email
              </label>
              <input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleChange}
                disabled={true}
                className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Phone size={16} />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Calendar size={16} />
                Age
              </label>
              <input
                type="number"
                name="age"
                value={profileData.age}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
                placeholder="Enter your age"
              />
            </div>
          </div>
        </div>

        {/* Smoking Profile */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="text-2xl">🚬</span>
            Smoking Profile
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quit Date
              </label>
              <input
                type="date"
                name="quitDate"
                value={profileData.quitDate}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Cigarettes Per Day (Before Quitting)
              </label>
              <input
                type="number"
                name="cigarettesPerDay"
                value={profileData.cigarettesPerDay}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
                placeholder="Enter number"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Years Smoked
              </label>
              <input
                type="number"
                name="yearsSmoked"
                value={profileData.yearsSmoked}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 rounded-xl border transition-colors ${
                  isEditing
                    ? 'border-green-300 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 bg-gray-50'
                }`}
                placeholder="Enter number of years"
              />
            </div>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="w-full bg-gradient-to-r from-gray-500 to-gray-600 text-white py-3 rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 transition-all duration-300"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default Profile;
