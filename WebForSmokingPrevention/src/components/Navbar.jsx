import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home as HomeIcon, LogIn, UserPlus, LogOut, Info, BarChart2, Menu, X, Cigarette, Mail, FileText, Shield, ClipboardList, User } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

function Navbar() {
  const { currentUser, getUserData, logout } = useFirebase();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-white/20 p-2 rounded-lg group-hover:bg-white/30 transition">
              <Cigarette className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold hidden sm:block">Breathe Free</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/') ? 'text-white font-semibold' : 'text-white/80'}`}
            >
              <HomeIcon size={20} />
              Home
            </Link>
            <Link 
              to="/assessment" 
              className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/assessment') ? 'text-white font-semibold' : 'text-white/80'}`}
            >
              <ClipboardList size={20} />
              Assessment
            </Link>
            <Link 
              to="/about" 
              className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/about') ? 'text-white font-semibold' : 'text-white/80'}`}
            >
              <Info size={20} />
              About
            </Link>
            <Link 
              to="/reports" 
              className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/reports') ? 'text-white font-semibold' : 'text-white/80'}`}
            >
              <FileText size={20} />
              Reports
            </Link>
            <Link 
              to="/contact" 
              className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/contact') ? 'text-white font-semibold' : 'text-white/80'}`}
            >
              <Mail size={20} />
              Contact
            </Link>
            {currentUser && (
              <>
                <Link 
                  to="/profile" 
                  className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/profile') ? 'text-white font-semibold' : 'text-white/80'}`}
                >
                  <User size={20} />
                  Profile
                </Link>
                <Link 
                  to="/admin" 
                  className={`flex items-center gap-2 hover:text-green-200 transition ${isActive('/admin') ? 'text-white font-semibold' : 'text-white/80'}`}
                >
                  <Shield size={20} />
                  Admin
                </Link>
              </>
            )}
          </div>

          {/* User Section */}
          <div className="hidden md:flex items-center gap-4">
            {currentUser ? (
              <>
                <div className="bg-white/20 px-4 py-2 rounded-lg">
                  <span className="text-sm">
                    Welcome, <span className="font-semibold">{currentUser.username || currentUser.displayName || currentUser.email}</span>
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition"
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition"
                >
                  <LogIn size={20} />
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="flex items-center gap-2 bg-white hover:bg-white/90 text-green-600 px-4 py-2 rounded-lg font-semibold transition"
                >
                  <UserPlus size={20} />
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-white/10 rounded-lg transition"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            <div className="flex flex-col gap-2">
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/') ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <HomeIcon size={20} />
                Home
              </Link>
              <Link 
                to="/assessment" 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/assessment') ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <ClipboardList size={20} />
                Assessment
              </Link>
              <Link 
                to="/about" 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/about') ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <Info size={20} />
                About
              </Link>
              <Link 
                to="/reports" 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/reports') ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <FileText size={20} />
                Reports
              </Link>
              <Link 
                to="/contact" 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/contact') ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <Mail size={20} />
                Contact
              </Link>
              {currentUser && (
                <>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/dashboard') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  >
                    <BarChart2 size={20} />
                    Dashboard
                  </Link>
                  <Link 
                    to="/profile" 
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/profile') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  >
                    <User size={20} />
                    Profile
                  </Link>
                  <Link 
                    to="/admin" 
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${isActive('/admin') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  >
                    <Shield size={20} />
                    Admin
                  </Link>
                </>
              )}
              
              <div className="border-t border-white/20 my-2"></div>
              
              {currentUser ? (
                <>
                  <div className="px-4 py-2 text-sm">
                    Welcome, <span className="font-semibold">{currentUser.username || currentUser.displayName || currentUser.email}</span>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 px-4 py-3 hover:bg-white/10 rounded-lg transition text-left"
                  >
                    <LogOut size={20} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 hover:bg-white/10 rounded-lg transition"
                  >
                    <LogIn size={20} />
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 bg-white text-green-600 hover:bg-white/90 rounded-lg transition font-semibold"
                  >
                    <UserPlus size={20} />
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;