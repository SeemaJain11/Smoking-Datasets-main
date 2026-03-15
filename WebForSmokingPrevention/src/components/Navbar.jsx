import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home as HomeIcon, LogIn, UserPlus, LogOut, FileText, Phone, Shield, HeartPulse, Menu, X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

function Navbar() {
  const { currentUser, logout } = useFirebase();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
    setMobileOpen(false);
  };

  const close = () => setMobileOpen(false);

  const links = (
    <>
      <Link to="/" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
        <HomeIcon size={16} /> Home
      </Link>
      {currentUser && (
        <Link to="/dashboard" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
          <HomeIcon size={16} /> Dashboard
        </Link>
      )}
      {currentUser && (
        <Link to="/reports" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
          <FileText size={16} /> My Reports
        </Link>
      )}
      {currentUser && (
        <Link to="/wellness" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
          <HeartPulse size={16} /> Wellness
        </Link>
      )}
      <Link to="/contact" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
        <Phone size={16} /> Contact
      </Link>
      {currentUser?.role === 'admin' && (
        <Link to="/admin" onClick={close} className="flex items-center gap-2 hover:text-blue-100 transition font-semibold text-sm">
          <Shield size={16} /> Admin
        </Link>
      )}
      {currentUser ? (
        <>
          <span className="flex items-center gap-2 bg-blue-700 px-3 py-1 rounded-full text-sm whitespace-nowrap">
            👤 {currentUser.username || currentUser.email}
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 px-3 py-2 rounded-lg transition font-semibold text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </>
      ) : (
        <>
          <Link to="/login" onClick={close} className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 px-3 py-2 rounded-lg transition font-semibold text-sm">
            <LogIn size={16} /> Login
          </Link>
          <Link to="/register" onClick={close} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg transition font-semibold text-sm">
            <UserPlus size={16} /> Register
          </Link>
        </>
      )}
    </>
  );

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg relative z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold hover:text-blue-100 transition flex-shrink-0">
          <HomeIcon size={22} />
          <span className="hidden sm:inline">Smoking Cessation</span>
          <span className="sm:hidden">BreatheF</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-4 flex-wrap justify-end">
          {links}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-blue-700 transition"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-blue-500 bg-indigo-700 px-4 py-4 flex flex-col gap-3">
          {links}
        </div>
      )}
    </nav>
  );
}

export default Navbar;