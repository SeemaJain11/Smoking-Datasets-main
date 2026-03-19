import { useEffect, useState } from 'react';
import { apiFetch } from '../../../utils/api';

function Bar({ label, value, max, color = 'bg-emerald-500' }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-xs text-gray-600 text-right flex-shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3">
        <div className={`${color} h-3 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-xs text-gray-600">{value}</span>
    </div>
  );
}

export default function AdminAnalytics() {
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

  const genders = data?.charts?.genderDistribution || [];
  const locations = data?.charts?.locationDistribution || [];
  const contactTypes = data?.charts?.contactTypeDistribution || [];

  const maxG = Math.max(...genders.map(x => x.count), 1);
  const maxL = Math.max(...locations.map(x => x.count), 1);
  const maxC = Math.max(...contactTypes.map(x => x.count), 1);

  const COLORS = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-pink-500', 'bg-teal-500'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Analytics</h2>
        <p className="text-sm text-gray-500 mt-0.5">Platform usage and demographic insights</p>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Gender */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">User Gender</h3>
          <div className="space-y-3">
            {genders.length > 0 ? genders.map((g, i) => (
              <Bar key={g._id} label={g._id || 'Unknown'} value={g.count} max={maxG} color={COLORS[i % COLORS.length]} />
            )) : <p className="text-sm text-gray-400">No data</p>}
          </div>
        </div>

        {/* Locations */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">Top Locations</h3>
          <div className="space-y-3">
            {locations.length > 0 ? locations.slice(0, 8).map((l, i) => (
              <Bar key={l._id} label={l._id || 'Unknown'} value={l.count} max={maxL} color={COLORS[i % COLORS.length]} />
            )) : <p className="text-sm text-gray-400">No data</p>}
          </div>
        </div>

        {/* Contact types */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">Contact Reasons</h3>
          <div className="space-y-3">
            {contactTypes.length > 0 ? contactTypes.map((c, i) => (
              <Bar key={c._id} label={c._id || 'Other'} value={c.count} max={maxC} color={COLORS[i % COLORS.length]} />
            )) : <p className="text-sm text-gray-400">No data</p>}
          </div>
        </div>
      </div>

      {/* Signups timeline */}
      {data?.charts?.dailySignups?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">Daily Signups – Last 30 Days</h3>
          <div className="flex items-end gap-0.5 h-36">
            {data.charts.dailySignups.map((d, i) => {
              const max = Math.max(...data.charts.dailySignups.map(x => x.count), 1);
              const h = Math.max(4, (d.count / max) * 100);
              return (
                <div key={i} className="flex-1 flex flex-col items-center group relative">
                  <div className="hidden group-hover:block absolute bottom-full mb-1 bg-gray-800 text-white text-xs rounded px-2 py-0.5 whitespace-nowrap z-10">
                    {d._id}: {d.count}
                  </div>
                  <div className="w-full bg-emerald-400 hover:bg-emerald-500 rounded-t transition-colors" style={{ height: `${h}%` }} />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{data.charts.dailySignups[0]?._id}</span>
            <span>{data.charts.dailySignups[data.charts.dailySignups.length - 1]?._id}</span>
          </div>
        </div>
      )}
    </div>
  );
}
