import { useEffect, useState, useCallback } from 'react';
import { Search, Shield, Trash2, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight, Eye } from 'lucide-react';
import { apiFetch } from '../../../utils/api';

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [selected, setSelected] = useState(null);
  const LIMIT = 10;

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page, limit: LIMIT, ...(search && { search }) });
    apiFetch(`/admin/users?${qs}`, { auth: true })
      .then(res => { setUsers(res.data || []); setTotal(res.total || 0); })
      .catch(() => setError('Failed to load users'))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const toggleRole = async (id, role) => {
    await apiFetch(`/admin/users/${id}`, { auth: true, method: 'PUT', body: JSON.stringify({ role: role === 'admin' ? 'user' : 'admin' }) });
    load();
  };

  const toggleActive = async (id, isActive) => {
    await apiFetch(`/admin/users/${id}`, { auth: true, method: 'PUT', body: JSON.stringify({ isActive: !isActive }) });
    load();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    await apiFetch(`/admin/users/${id}`, { auth: true, method: 'DELETE' });
    load();
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">User Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} total users</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
            placeholder="Search name or email…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Joined</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Loading…</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{u.username || u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                      {u.role === 'admin' && <Shield size={11} />}
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.isActive !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {u.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button title="View profile" onClick={() => setSelected(u)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye size={15} />
                      </button>
                      <button title="Toggle role" onClick={() => toggleRole(u._id, u.role)} className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                        <Shield size={15} />
                      </button>
                      <button title="Toggle active" onClick={() => toggleActive(u._id, u.isActive)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                        {u.isActive !== false ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                      </button>
                      <button title="Delete user" onClick={() => deleteUser(u._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition-colors">
                <ChevronLeft size={14} />
              </button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition-colors">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">User Profile</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name" value={selected.name} />
                <Field label="Email" value={selected.email} />
                <Field label="Role" value={selected.role} />
                <Field label="Status" value={selected.isActive !== false ? 'Active' : 'Inactive'} />
                <Field label="Gender" value={selected.profile?.gender} />
                <Field label="Phone" value={selected.profile?.phone} />
                <Field label="City" value={selected.profile?.city} />
                <Field label="Country" value={selected.profile?.country} />
                <Field label="Occupation" value={selected.profile?.occupation} />
                <Field label="Joined" value={selected.createdAt ? new Date(selected.createdAt).toLocaleDateString() : null} />
              </div>
              <hr />
              <h4 className="text-sm font-semibold text-gray-600">Smoking History</h4>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Cigarettes/Day" value={selected.profile?.smokingHistory?.cigarettesPerDay} />
                <Field label="Years Smoked" value={selected.profile?.smokingHistory?.yearsSmoked} />
                <Field label="Tobacco Type" value={selected.profile?.smokingHistory?.tobaccoType} />
                <Field label="Previous Attempts" value={selected.profile?.smokingHistory?.previousAttempts} />
              </div>
              <hr />
              <h4 className="text-sm font-semibold text-gray-600">Health</h4>
              <div className="grid grid-cols-2 gap-3">
                <Field label="BMI" value={selected.profile?.health?.bmi} />
                <Field label="Blood Group" value={selected.profile?.health?.bloodGroup} />
                <Field label="Blood Pressure" value={selected.profile?.health?.bloodPressure} />
                <Field label="Heart Rate" value={selected.profile?.health?.heartRate ? `${selected.profile.health.heartRate} bpm` : null} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm text-gray-700 font-medium">{value || <span className="text-gray-300">—</span>}</p>
    </div>
  );
}
