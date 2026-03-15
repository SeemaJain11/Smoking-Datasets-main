import React, { useState } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Eye, EyeOff, Lock, Mail, PenLine, Phone, User } from 'lucide-react';

const Registration = () => {
  const { signup } = useFirebase();
  const navigate = useNavigate();

  // Form state
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setSuccess(false);
    setLoading(true);
    
    try {
      // Validate inputs
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }
      
      if (password.length < 6) {
        throw new Error('Password should be at least 6 characters');
      }
      
      await signup(email, password, {
        username,
        location: phoneNumber || 'Not provided'
      });

      setSuccess(true);
      
      // Reset form
      setUsername('');
      setEmail('');
      setPhoneNumber('');
      setPassword('');
      setConfirmPassword('');
      setImageFile(null);
      setImagePreview(null);
      setTimeout(() => navigate('/dashboard'), 1000);
      
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="mx-auto w-full max-w-md min-h-screen bg-gradient-to-b from-green-200 via-green-50 to-gray-100 px-6 pb-10">
        <div className="pt-8">
          <h1 className="text-5xl font-black text-green-600 leading-tight">Create Account</h1>
          <p className="mt-2 text-2xl text-gray-600 font-medium leading-snug">
            Join our community to track and improve your habits
          </p>
        </div>

        <div className="mt-10 flex justify-center">
          <label
            htmlFor="profile-upload"
            className="h-32 w-32 rounded-full cursor-pointer bg-gradient-to-br from-green-100 to-lime-100 border-[5px] border-green-400 shadow-inner flex flex-col items-center justify-center text-gray-700 hover:scale-105 transition"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="Profile preview" className="h-full w-full rounded-full object-cover" />
            ) : (
              <>
                <Camera size={30} className="text-green-700" />
                <span className="text-base font-semibold mt-1">Add photo</span>
              </>
            )}
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="mt-8 rounded-[2rem] bg-gray-200 shadow-[0_12px_30px_rgba(0,0,0,0.12)] border border-gray-300 px-6 py-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <PenLine size={18} className="text-green-600" />
            </div>
            <h2 className="text-4xl font-black text-gray-700">Your Information</h2>
          </div>

          {success && (
            <div className="mb-4 rounded-xl bg-green-100 border border-green-300 px-4 py-3 text-green-700 font-semibold">
              Registration successful. Redirecting to your dashboard.
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl bg-red-100 border border-red-300 px-4 py-3 text-red-700 font-semibold">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="rounded-2xl bg-white px-4 py-3 flex items-center gap-3 border border-gray-200">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <User size={18} className="text-green-600" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full bg-transparent text-xl text-gray-700 placeholder:text-gray-500 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl bg-white px-4 py-3 flex items-center gap-3 border border-gray-200">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Mail size={18} className="text-green-600" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full bg-transparent text-xl text-gray-700 placeholder:text-gray-500 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl bg-white px-4 py-3 flex items-center gap-3 border border-gray-200">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Phone size={18} className="text-green-600" />
              </div>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                autoComplete="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Phone Number"
                className="w-full bg-transparent text-xl text-gray-700 placeholder:text-gray-500 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl bg-white px-4 py-3 flex items-center gap-3 border border-gray-200">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Lock size={18} className="text-green-600" />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-transparent text-xl text-gray-700 placeholder:text-gray-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>

            <div className="rounded-2xl bg-white px-4 py-3 flex items-center gap-3 border border-gray-200">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Lock size={18} className="text-green-600" />
              </div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="w-full bg-transparent text-xl text-gray-700 placeholder:text-gray-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 rounded-2xl py-4 text-white text-xl font-black bg-gradient-to-r from-green-700 to-lime-500 hover:from-green-800 hover:to-lime-600 transition disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-lg text-gray-600 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-green-700 font-bold hover:text-green-800">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Registration;