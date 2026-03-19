import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, User, LogOut, BookOpen, ChevronDown } from 'lucide-react';
import { useFirebase } from '../../contexts/FirebaseContext';
import OverviewTab from './components/OverviewTab';
import ReportsTab from './components/ReportsTab';
import ProfileTab from './components/ProfileTab';

const TABS = [
  { id: 'overview', label: 'Overview',   icon: LayoutDashboard },
  { id: 'reports',  label: 'Reports',    icon: FileText },
  { id: 'profile',  label: 'My Profile', icon: User },
];

export default function Home() {
  const { currentUser, logout } = useFirebase();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const quitDate = currentUser?.profile?.quitTracking?.quitStartDate
    ? new Date(currentUser.profile.quitTracking.quitStartDate)
    : null;
  const smokeFreeDays = quitDate
    ? Math.max(0, Math.floor((Date.now() - quitDate) / 86400000))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-4 h-14">
          <Link to="/" className="flex items-center gap-2 font-bold text-emerald-700 text-lg mr-2 flex-shrink-0">
            ��� QuitWise
          </Link>

          {/* Desktop tabs */}
          <nav className="hidden sm:flex items-center gap-1 flex-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/blog"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <BookOpen size={15} /> Blog
            </Link>

            {/* User dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(o => !o)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {currentUser?.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                  {currentUser?.username || 'User'}
                </span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-20 min-w-[180px]">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800 truncate">{currentUser?.username}</p>
                      <p className="text-xs text-gray-400 truncate">{currentUser?.email}</p>
                    </div>
                    {quitDate && (
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-emerald-600 font-semibold">
                          ��� {smokeFreeDays} days smoke-free
                        </p>
                      </div>
                    )}
                    {currentUser?.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 transition-colors"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile tab bar */}
        <div className="sm:hidden flex border-t border-gray-100">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${
                tab === id
                  ? 'text-emerald-700 border-t-2 border-emerald-600 -mt-px'
                  : 'text-gray-400'
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <div className={tab === 'overview' ? '' : 'hidden'}><OverviewTab /></div>
        <div className={tab === 'reports'  ? '' : 'hidden'}><ReportsTab /></div>
        <div className={tab === 'profile'  ? '' : 'hidden'}><ProfileTab /></div>
      </main>
    </div>
  );
}
