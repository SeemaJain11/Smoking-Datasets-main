import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../../contexts/FirebaseContext';
import { apiFetch, apiUrl, getAuthToken } from '../../utils/api';
import {
  Users, FileText, MessageSquare, BarChart2, Mail,
  RefreshCw, Shield, Trash2, Download, Eye, PenLine,
  TrendingUp, CheckCircle, XCircle,
  Send, ChevronLeft, ChevronRight, Search
} from 'lucide-react';

// ─── helpers ──────────────────────────────────────────────────────────────

function fmtDate(v) {
  if (!v) return 'N/A';
  return new Date(v).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function fmtShortDate(v) {
  if (!v) return '';
  const d = new Date(v);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function BarChart({ data = [], color = '#059669', height = 60 }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="flex items-end gap-0.5" style={{ height }}>
      {data.map((d, i) => (
        <div
          key={i}
          title={`${fmtShortDate(d.date)}: ${d.count}`}
          className="flex-1 rounded-t transition-all cursor-default"
          style={{
            height: `${Math.max((d.count / max) * 100, d.count > 0 ? 8 : 2)}%`,
            backgroundColor: color,
            opacity: 0.75 + (d.count / max) * 0.25
          }}
        />
      ))}
    </div>
  );
}

function PillList({ items = [] }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-amber-500', 'bg-purple-500', 'bg-rose-500'];
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i}>
          <div className="flex justify-between text-xs text-gray-600 mb-0.5">
            <span className="font-medium truncate max-w-[140px]">{item.label}</span>
            <span className="font-bold">{item.value}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${colors[i % colors.length]}`}
              style={{ width: `${Math.round((item.value / total) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── main component ────────────────────────────────────────────────────────

function AdminPanel() {
  const { currentUser } = useFirebase();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [users, setUsers] = useState([]);
  const [usersMeta, setUsersMeta] = useState({ total: 0, pages: 1, page: 1 });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userPage, setUserPage] = useState(1);

  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [quoteFormData, setQuoteFormData] = useState({ quote_text: '', author: '', category: 'motivation' });

  const [replyTarget, setReplyTarget] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const [broadcastForm, setBroadcastForm] = useState({ subject: '', message: '', targetRole: 'all' });
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState(null);

  const isAdmin = currentUser?.role === 'admin';

  const fetchAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const [analyticsData, reportsData, contactsData, quotesData] = await Promise.all([
        apiFetch('/admin/analytics', { auth: true }),
        apiFetch('/reports/admin/all', { auth: true }),
        apiFetch('/contacts', { auth: true }),
        apiFetch('/quotes', { auth: true })
      ]);
      setAnalytics(analyticsData.data || null);
      setReports(reportsData.data || []);
      setContacts(contactsData.data || []);
      setQuotes(quotesData.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  const fetchUsers = useCallback(async (page = 1, search = '', role = '') => {
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (role) params.set('role', role);
      const data = await apiFetch(`/admin/users?${params}`, { auth: true });
      setUsers(data.data || []);
      setUsersMeta({ total: data.total || 0, pages: data.pages || 1, page: data.page || 1 });
    } catch (err) {
      setError(err.message || 'Failed to load users');
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);
  useEffect(() => {
    if (activeTab === 'users') fetchUsers(userPage, userSearch, userRoleFilter);
  }, [activeTab, userPage, userSearch, userRoleFilter, fetchUsers]);

  const handleDeleteReport = async (id) => {
    if (!window.confirm('Delete this report permanently?')) return;
    try {
      await apiFetch(`/reports/${id}`, { method: 'DELETE', auth: true });
      fetchAll();
    } catch (err) { alert(err.message); }
  };

  const handleDownloadReport = async (id) => {
    try {
      const token = getAuthToken();
      const response = await fetch(apiUrl(`/reports/${id}/download`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `report_${id}.pdf`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch (err) { alert(err.message); }
  };

  const handleContactStatus = async (id, status) => {
    try {
      await apiFetch(`/contacts/${id}/status`, { method: 'PUT', auth: true, body: JSON.stringify({ status }) });
      fetchAll();
    } catch (err) { alert(err.message); }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    setReplyLoading(true);
    try {
      await apiFetch(`/admin/contacts/${replyTarget._id}/reply`, {
        method: 'POST', auth: true, body: JSON.stringify({ message: replyMessage })
      });
      setReplyTarget(null); setReplyMessage('');
      fetchAll();
    } catch (err) { alert(err.message); }
    finally { setReplyLoading(false); }
  };

  const handleQuoteFormSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...quoteFormData, author: quoteFormData.author || 'Unknown' };
    try {
      if (editingQuote) {
        await apiFetch(`/quotes/${editingQuote._id}`, { method: 'PUT', auth: true, body: JSON.stringify(payload) });
      } else {
        await apiFetch('/quotes', { method: 'POST', auth: true, body: JSON.stringify(payload) });
      }
      setShowQuoteForm(false); setEditingQuote(null);
      setQuoteFormData({ quote_text: '', author: '', category: 'motivation' });
      fetchAll();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteQuote = async (id) => {
    if (!window.confirm('Delete this quote?')) return;
    try {
      await apiFetch(`/quotes/${id}`, { method: 'DELETE', auth: true });
      fetchAll();
    } catch (err) { alert(err.message); }
  };

  const handleUserUpdate = async (id, update) => {
    try {
      await apiFetch(`/admin/users/${id}`, { method: 'PUT', auth: true, body: JSON.stringify(update) });
      fetchUsers(userPage, userSearch, userRoleFilter);
    } catch (err) { alert(err.message); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete user and all their reports?')) return;
    try {
      await apiFetch(`/admin/users/${id}`, { method: 'DELETE', auth: true });
      fetchUsers(userPage, userSearch, userRoleFilter);
    } catch (err) { alert(err.message); }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastLoading(true); setBroadcastResult(null);
    try {
      const data = await apiFetch('/admin/broadcast', {
        method: 'POST', auth: true, body: JSON.stringify(broadcastForm)
      });
      setBroadcastResult({ success: true, message: data.message });
      setBroadcastForm({ subject: '', message: '', targetRole: 'all' });
    } catch (err) {
      setBroadcastResult({ success: false, message: err.message });
    } finally { setBroadcastLoading(false); }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'contacts', label: 'Contacts', icon: MessageSquare },
    { id: 'quotes', label: 'Quotes', icon: PenLine },
    { id: 'broadcast', label: 'Email Broadcast', icon: Mail }
  ];

  const summary = analytics?.summary || {};

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <Shield size={40} className="text-indigo-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Admin Access</h2>
          <p className="text-gray-600 mb-6">Sign in with an admin account to continue.</p>
          <Link to="/login" className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 inline-block font-semibold transition">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <Shield size={40} className="text-rose-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Admin Only</h2>
          <p className="text-gray-500 text-sm">Your account ({currentUser.email}) does not have admin privileges.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white px-6 py-5 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Admin Dashboard</h1>
            <p className="text-indigo-200 text-sm mt-0.5">Logged in as {currentUser.username || currentUser.email}</p>
          </div>
          <button
            onClick={fetchAll}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto">
          <div className="flex gap-1 py-1 min-w-max">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg whitespace-nowrap transition ${
                  activeTab === id
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            <XCircle size={16} /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-gray-500 text-sm font-medium">Loading data…</p>
          </div>
        ) : (
          <>
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Users', value: summary.totalUsers, sub: `+${summary.newUsers ?? 0} this month`, icon: Users, color: 'from-indigo-500 to-indigo-600' },
                    { label: 'Total Reports', value: summary.totalReports, sub: `+${summary.newReports ?? 0} this month`, icon: FileText, color: 'from-emerald-500 to-emerald-600' },
                    { label: 'Avg Quit Rate', value: `${summary.avgQuitProbability ?? 0}%`, sub: 'across all reports', icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
                    { label: 'Contact Msgs', value: summary.totalContacts, sub: `+${summary.newContacts ?? 0} this month`, icon: MessageSquare, color: 'from-purple-500 to-purple-600' }
                  ].map(({ label, value, sub, icon: Icon, color }) => (
                    <div key={label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow`}>
                        <Icon size={22} className="text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium">{label}</p>
                        <p className="text-2xl font-extrabold text-gray-800 leading-tight mt-0.5">{value ?? '—'}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {analytics?.charts && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Reports (30d)', data: analytics.charts.reportsByDay, color: '#059669' },
                      { label: 'New Users (30d)', data: analytics.charts.usersByDay, color: '#6366f1' },
                      { label: 'Contacts (30d)', data: analytics.charts.contactsByDay, color: '#f59e0b' }
                    ].map(({ label, data, color }) => (
                      <div key={label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{label}</p>
                        <BarChart data={data} color={color} height={56} />
                      </div>
                    ))}
                  </div>
                )}

                {analytics?.recentUsers?.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="px-5 py-4 border-b border-gray-100">
                      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Recent Registrations</h3>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {analytics.recentUsers.map((u) => (
                        <div key={u._id} className="flex items-center justify-between px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                              {(u.username || u.email || '?')[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-800 truncate">{u.username}</p>
                              <p className="text-xs text-gray-400 truncate">{u.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                              {u.role}
                            </span>
                            <span className="text-xs text-gray-400 hidden sm:inline">{fmtDate(u.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ANALYTICS */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Reports Generated (30 days)</p>
                    <BarChart data={analytics.charts.reportsByDay} color="#059669" height={80} />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>{fmtShortDate(analytics.charts.reportsByDay[0]?.date)}</span>
                      <span>{fmtShortDate(analytics.charts.reportsByDay[analytics.charts.reportsByDay.length - 1]?.date)}</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">New Users (30 days)</p>
                    <BarChart data={analytics.charts.usersByDay} color="#6366f1" height={80} />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>{fmtShortDate(analytics.charts.usersByDay[0]?.date)}</span>
                      <span>{fmtShortDate(analytics.charts.usersByDay[analytics.charts.usersByDay.length - 1]?.date)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Gender Distribution</p>
                    {analytics.charts.genderDistribution.length > 0
                      ? <PillList items={analytics.charts.genderDistribution} />
                      : <p className="text-sm text-gray-400 text-center py-4">No data yet</p>}
                  </div>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Top Locations</p>
                    {analytics.charts.topLocations.length > 0
                      ? <PillList items={analytics.charts.topLocations} />
                      : <p className="text-sm text-gray-400 text-center py-4">No data yet</p>}
                  </div>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Contact Status</p>
                    {analytics.charts.contactStatusBreakdown.length > 0
                      ? <PillList items={analytics.charts.contactStatusBreakdown} />
                      : <p className="text-sm text-gray-400 text-center py-4">No contacts yet</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Users', v: summary.totalUsers },
                    { label: 'Total Reports', v: summary.totalReports },
                    { label: 'Quotes', v: summary.totalQuotes },
                    { label: 'Avg Quit %', v: `${summary.avgQuitProbability}%` }
                  ].map(({ label, v }) => (
                    <div key={label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
                      <p className="text-3xl font-extrabold text-gray-800">{v ?? '—'}</p>
                      <p className="text-xs text-gray-500 mt-1 font-medium">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* USERS */}
            {activeTab === 'users' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">User Management</h2>
                    <p className="text-xs text-gray-400">{usersMeta.total} total users</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        value={userSearch}
                        onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                        placeholder="Search users…"
                        className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 w-44"
                      />
                    </div>
                    <select
                      value={userRoleFilter}
                      onChange={(e) => { setUserRoleFilter(e.target.value); setUserPage(1); }}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    >
                      <option value="">All roles</option>
                      <option value="user">Users</option>
                      <option value="admin">Admins</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
                        <th className="px-4 py-3 text-left">User</th>
                        <th className="px-4 py-3 text-left">Role</th>
                        <th className="px-4 py-3 text-left">Status</th>
                        <th className="px-4 py-3 text-left">Joined</th>
                        <th className="px-4 py-3 text-left">Last Login</th>
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs flex-shrink-0">
                                {(u.username || u.email || '?')[0].toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-800 truncate">{u.username}</p>
                                <p className="text-xs text-gray-400 truncate">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                              className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-300"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleUserUpdate(u._id, { isActive: !u.isActive })}
                              className={`text-xs px-2 py-1 rounded-full font-semibold transition ${
                                u.isActive !== false
                                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                  : 'bg-red-100 text-red-700 hover:bg-red-200'
                              }`}
                            >
                              {u.isActive !== false ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">{fmtDate(u.createdAt)}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{fmtDate(u.lastLogin)}</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2 py-1 rounded-lg transition"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">No users found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {usersMeta.pages > 1 && (
                  <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between text-sm">
                    <span className="text-gray-500">Page {usersMeta.page} of {usersMeta.pages}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setUserPage((p) => Math.max(p - 1, 1))} disabled={usersMeta.page <= 1} className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition"><ChevronLeft size={14} /></button>
                      <button onClick={() => setUserPage((p) => Math.min(p + 1, usersMeta.pages))} disabled={usersMeta.page >= usersMeta.pages} className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition"><ChevronRight size={14} /></button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* REPORTS */}
            {activeTab === 'reports' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-800">All Reports</h2>
                  <p className="text-xs text-gray-400">{reports.length} total</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
                        <th className="px-4 py-3 text-left">User</th>
                        <th className="px-4 py-3 text-left">Date</th>
                        <th className="px-4 py-3 text-left">Quit Prob.</th>
                        <th className="px-4 py-3 text-left">Source</th>
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {reports.map((r) => (
                        <tr key={r._id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 font-medium text-gray-800">{r.userId?.email || r.userId?.username || 'Unknown'}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{fmtDate(r.createdAt)}</td>
                          <td className="px-4 py-3">
                            <span className={`font-bold ${r.prediction?.quit_probability >= 60 ? 'text-green-600' : r.prediction?.quit_probability >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                              {r.prediction?.quit_probability?.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.prediction?.generated_by === 'model' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                              {r.prediction?.generated_by || 'unknown'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1.5">
                              <button onClick={() => setSelectedReport(r)} className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition" title="View"><Eye size={14} /></button>
                              <button onClick={() => handleDownloadReport(r._id)} className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition" title="Download"><Download size={14} /></button>
                              <button onClick={() => handleDeleteReport(r._id)} className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition" title="Delete"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {reports.length === 0 && (
                        <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No reports found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CONTACTS */}
            {activeTab === 'contacts' && (
              <div className="space-y-4">
                {contacts.length === 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center text-gray-400">No contact messages yet</div>
                )}
                {contacts.map((c) => (
                  <div key={c._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="font-bold text-gray-800">{c.name}</p>
                        <p className="text-sm text-gray-500">{c.email}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <select
                          value={c.status}
                          onChange={(e) => handleContactStatus(c._id, e.target.value)}
                          className={`text-xs border rounded-lg px-2 py-1 font-semibold focus:outline-none ${
                            c.status === 'replied' ? 'border-green-300 text-green-700 bg-green-50'
                            : c.status === 'read' ? 'border-blue-300 text-blue-700 bg-blue-50'
                            : 'border-amber-300 text-amber-700 bg-amber-50'
                          }`}
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                        <span className="text-xs text-gray-400">{fmtDate(c.createdAt)}</span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">Re: {c.subject}</p>
                    <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-700">{c.message}</div>
                    <button
                      onClick={() => { setReplyTarget(c); setReplyMessage(''); }}
                      className="mt-3 flex items-center gap-1.5 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg font-semibold transition"
                    >
                      <Send size={13} /> Reply by Email
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* QUOTES */}
            {activeTab === 'quotes' && (
              <div className="space-y-5">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">Motivational Quotes</h2>
                    <p className="text-xs text-gray-400">{quotes.length} quotes</p>
                  </div>
                  <button
                    onClick={() => { setEditingQuote(null); setQuoteFormData({ quote_text: '', author: '', category: 'motivation' }); setShowQuoteForm(true); }}
                    className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-indigo-700 hover:to-purple-700 transition shadow"
                  >
                    <PenLine size={14} /> Add Quote
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quotes.map((q) => (
                    <div key={q._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                      <p className="text-gray-800 italic mb-3 leading-relaxed">"{q.quote_text}"</p>
                      <p className="text-sm font-semibold text-gray-600">— {q.author || 'Unknown'}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium">{q.category}</span>
                        <div className="flex gap-1.5">
                          <button onClick={() => { setEditingQuote(q); setQuoteFormData({ quote_text: q.quote_text, author: q.author || '', category: q.category || 'motivation' }); setShowQuoteForm(true); }} className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition"><PenLine size={13} /></button>
                          <button onClick={() => handleDeleteQuote(q._id)} className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BROADCAST */}
            {activeTab === 'broadcast' && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <Mail size={20} className="text-indigo-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-800">Email Broadcast</h2>
                      <p className="text-xs text-gray-400">Send a message to all users or a specific group</p>
                    </div>
                  </div>

                  {broadcastResult && (
                    <div className={`mb-4 flex items-center gap-2 text-sm rounded-xl px-4 py-3 border ${broadcastResult.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                      {broadcastResult.success ? <CheckCircle size={16} /> : <XCircle size={16} />}
                      {broadcastResult.message}
                    </div>
                  )}

                  <form onSubmit={handleBroadcast} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Recipients</label>
                      <select
                        value={broadcastForm.targetRole}
                        onChange={(e) => setBroadcastForm((f) => ({ ...f, targetRole: e.target.value }))}
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      >
                        <option value="all">All Users</option>
                        <option value="user">Regular Users only</option>
                        <option value="admin">Admins only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
                      <input
                        type="text"
                        value={broadcastForm.subject}
                        onChange={(e) => setBroadcastForm((f) => ({ ...f, subject: e.target.value }))}
                        required
                        placeholder="Email subject"
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message</label>
                      <textarea
                        value={broadcastForm.message}
                        onChange={(e) => setBroadcastForm((f) => ({ ...f, message: e.target.value }))}
                        required
                        rows={7}
                        placeholder="Write your message here…"
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={broadcastLoading}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl shadow transition disabled:opacity-60"
                    >
                      {broadcastLoading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                      {broadcastLoading ? 'Sending…' : 'Send Broadcast'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── MODALS ── */}

      {selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Report Preview</h3>
                <p className="text-xs text-gray-400">{selectedReport.userId?.email || 'Unknown'} • {fmtDate(selectedReport.createdAt)}</p>
              </div>
              <button onClick={() => setSelectedReport(null)} className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-xl font-medium transition">Close</button>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                {selectedReport.report?.text || 'No report text available.'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {replyTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Reply to {replyTarget.name}</h3>
              <p className="text-xs text-gray-400">Re: {replyTarget.subject}</p>
            </div>
            <form onSubmit={handleReplySubmit} className="p-6 space-y-4">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                required rows={6}
                placeholder="Write your reply…"
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
              />
              <div className="flex gap-3">
                <button type="submit" disabled={replyLoading} className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm transition disabled:opacity-60">
                  {replyLoading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
                  {replyLoading ? 'Sending…' : 'Send Reply'}
                </button>
                <button type="button" onClick={() => setReplyTarget(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showQuoteForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">{editingQuote ? 'Edit Quote' : 'Add New Quote'}</h3>
            </div>
            <form onSubmit={handleQuoteFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quote Text</label>
                <textarea
                  value={quoteFormData.quote_text}
                  onChange={(e) => setQuoteFormData({ ...quoteFormData, quote_text: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                  rows={4} required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Author</label>
                  <input
                    type="text" value={quoteFormData.author}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, author: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    placeholder="Unknown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                  <select
                    value={quoteFormData.category}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, category: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <option value="motivation">Motivation</option>
                    <option value="health">Health</option>
                    <option value="success">Success</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm transition">
                  {editingQuote ? 'Update' : 'Add Quote'}
                </button>
                <button type="button" onClick={() => { setShowQuoteForm(false); setEditingQuote(null); }} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
