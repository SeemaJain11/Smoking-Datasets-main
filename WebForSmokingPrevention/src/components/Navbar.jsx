import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, LayoutDashboard, BookOpen, HeartPulse, Phone, Shield, LogIn, UserPlus, LogOut, ChevronDown, Menu, X, FileText } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

export default function Navbar() {
  const { currentUser, logout } = useFirebase();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setUserMenu(false); }, [location.pathname]);

  const handleLogout = async () => { await logout(); navigate('/'); };

  const lc = (path) =>
    `text-sm font-medium transition-colors ${
      location.pathname === path ? 'text-emerald-700' : 'text-gray-600 hover:text-emerald-700'
    }`;

  return (
    <nav className={`bg-white sticky top-0 z-50 transition-shadow duration-200 ${
      scrolled ? 'shadow-md' : 'border-b border-gray-200'
    }`}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center group-hover:bg-emerald-700 transition-colors">
            <Leaf size={16} className="text-white" />
          </div>
          <span className="font-extrabold text-gray-900 text-lg">QuitWise</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6 flex-1">
          {currentUser && <Link to="/dashboard" className={lc('/dashboard')}>Dashboard</Link>}
          <Link to="/blog" className={lc('/blog')}>Blog</Link>
          {currentUser && <Link to="/wellness" className={lc('/wellness')}>Wellness</Link>}
          <Link to="/contact" className={lc('/contact')}>Contact</Link>
          {currentUser?.role === 'admin' && (
            <Link to="/admin" className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors">Admin</Link>
          )}
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserMenu(o => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-bold">
                  {currentUser.username?.[0]?.toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700 max-w-[120px] truncate">{currentUser.username}</span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {userMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 z-20 min-w-[210px]">
                    <div className="px-4 py-2.5 border-b border-gray-100 mb-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">{currentUser.username}</p>
                      <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <LayoutDashboard size={15} className="text-gray-400" /> Dashboard
                    </Link>
                    <Link to="/reports" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <FileText size={15} className="text-gray-400" /> My Reports
                    </Link>
                    <Link to="/wellness" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <HeartPulse size={15} className="text-gray-400" /> Wellness Hub
                    </Link>
                    {currentUser.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 transition-colors">
                        <Shield size={15} /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors">Log in</Link>
              <Link to="/register" className="text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl transition-colors shadow-sm">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden ml-auto p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          onClick={() => setMobileOpen(o => !o)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-1">
          <Link to="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Home</Link>
          {currentUser && (
            <Link to="/dashboard" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <LayoutDashboard size={16} className="text-gray-400" /> Dashboard
            </Link>
          )}
          <Link to="/blog" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <BookOpen size={16} className="text-gray-400" /> Blog
          </Link>
          {currentUser && (
            <Link to="/wellness" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <HeartPulse size={16} className="text-gray-400" /> Wellness
            </Link>
          )}
          {currentUser && (
            <Link to="/reports" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <FileText size={16} className="text-gray-400" /> My Reports
            </Link>
          )}
          <Link to="/contact" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <Phone size={16} className="text-gray-400" /> Contact
          </Link>
          {currentUser?.role === 'admin' && (
            <Link to="/admin" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors">
              <Shield size={16} /> Admin Panel
            </Link>
          )}
          <div className="pt-3 border-t border-gray-100 mt-2">
            {currentUser ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-bold">
                    {currentUser.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{currentUser.username}</p>
                    <p className="text-xs text-gray-400">{currentUser.email}</p>
                  </div>
                </div>
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors">
                  <LogIn size={16} /> Log in
                </Link>
                <Link to="/register" className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors">
                  <UserPlus size={16} /> Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}