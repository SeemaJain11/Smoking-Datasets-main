import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, MessageSquare, FileText,
  BookOpen, BarChart2, Mail, ChevronLeft, ChevronRight,
  LogOut, Menu, Star
} from 'lucide-react';
import { useFirebase } from '../../contexts/FirebaseContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard',   icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Analytics',   icon: BarChart2 },
  { to: '/admin/users',     label: 'Users',        icon: Users },
  { to: '/admin/contacts',  label: 'Contacts',     icon: MessageSquare },
  { to: '/admin/blogs',     label: 'Blogs',        icon: BookOpen },
  { to: '/admin/reports',   label: 'Reports',      icon: FileText },
  { to: '/admin/quotes',    label: 'Quotes',       icon: Star },
  { to: '/admin/broadcast', label: 'Broadcast',    icon: Mail },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout } = useFirebase();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-emerald-700 ${collapsed ? 'justify-center' : ''}`}>
        <span className="text-2xl">🌿</span>
        {!collapsed && (
          <div>
            <p className="text-white font-bold text-sm leading-tight">QuitWise</p>
            <p className="text-emerald-300 text-xs">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const NavIcon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow'
                    : 'text-emerald-100 hover:bg-emerald-700 hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`
              }
            >
              <NavIcon size={18} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className={`px-4 py-4 border-t border-emerald-700 ${collapsed ? 'flex justify-center' : ''}`}>
        {!collapsed && (
          <div className="mb-3">
            <p className="text-white text-xs font-semibold truncate">{currentUser?.name || 'Admin'}</p>
            <p className="text-emerald-300 text-xs truncate">{currentUser?.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-2 text-emerald-200 hover:text-white hover:bg-emerald-700 rounded-lg px-2 py-2 text-sm transition-colors w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={16} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-emerald-800 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'} flex-shrink-0`}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-1/2 -translate-y-1/2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full p-1 shadow-lg transition-colors"
          style={{ left: collapsed ? '4rem' : '15rem', transform: 'translate(-50%, -50%)' }}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-emerald-800 transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button
            className="md:hidden p-1 rounded text-gray-500 hover:text-gray-700"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <h1 className="text-gray-800 font-semibold text-lg">Admin Dashboard</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
