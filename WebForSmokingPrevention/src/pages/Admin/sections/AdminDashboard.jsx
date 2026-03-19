import { useEffect, useState } from 'react';
import { Users, FileText, MessageSquare, BookOpen, TrendingUp, Award } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

function StatCard({ label, value, icon, color, sub }) {
  const CardIcon = icon;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4 shadow-sm">
      <div className={`p-3 rounded-lg ${color}`}>
        <CardIcon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-emerald-600 font-medium mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/admin/analytics')
      .then(res => setData(res.data))
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent" /></div>;
  if (error) return <div className="bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>;

  const s = data?.summary || {};
  const recent = data?.recentActivity || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Dashboard Overview</h2>
        <p className="text-sm text-gray-500 mt-0.5">Platform summary at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={s.totalUsers} icon={Users} color="bg-emerald-500" sub={`+${s.newUsersThisMonth ?? 0} this month`} />
        <StatCard label="Active Users" value={s.activeUsers} icon={TrendingUp} color="bg-blue-500" />
        <StatCard label="Reports" value={s.totalReports} icon={FileText} color="bg-purple-500" />
        <StatCard label="Contacts" value={s.totalContacts} icon={MessageSquare} color="bg-amber-500" sub={`${s.pendingContacts ?? 0} pending`} />
        <StatCard label="Blog Posts" value={s.totalBlogs} icon={BookOpen} color="bg-pink-500" />
        <StatCard label="Quit Attempts" value={s.quitAttempts} icon={Award} color="bg-teal-500" />
      </div>

      {/* 30-day signups chart */}
      {data?.charts?.dailySignups?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">New Signups – Last 30 Days</h3>
          <div className="flex items-end gap-1 h-28">
            {data.charts.dailySignups.map((d, i) => {
              const max = Math.max(...data.charts.dailySignups.map(x => x.count), 1);
              const h = Math.max(4, (d.count / max) * 100);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <span className="hidden group-hover:block text-xs text-gray-600 bg-white border rounded px-1">{d.count}</span>
                  <div
                    className="w-full bg-emerald-400 rounded-t transition-all duration-300"
                    style={{ height: `${h}%` }}
                    title={`${d._id}: ${d.count}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent activity */}
      {recent.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <h3 className="font-semibold text-gray-700 px-5 py-4 border-b border-gray-100">Recent Signups</h3>
          <ul className="divide-y divide-gray-50">
            {recent.slice(0, 6).map(u => (
              <li key={u._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {u.role}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
