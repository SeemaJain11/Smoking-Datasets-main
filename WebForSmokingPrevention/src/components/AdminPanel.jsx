import React, { useState, useEffect } from 'react';
import { BarChart2, Users, Mail, FileText, TrendingUp, AlertCircle, CheckCircle, Clock, Loader } from 'lucide-react';

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    if (activeTab === 'contacts') {
      fetchContacts();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await fetch('/api/admin/contacts');
      const data = await response.json();
      if (data.success) {
        setContacts(data.contacts);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  const updateContactStatus = async (contactId, status) => {
    try {
      const response = await fetch(`/api/admin/contacts/${contactId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      
      const data = await response.json();
      if (data.success) {
        fetchContacts();
        fetchStats();
      }
    } catch (error) {
      console.error('Error updating contact:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Panel</h1>
          <p className="text-gray-600">Manage your smoking cessation platform</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition ${
                activeTab === 'dashboard'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <BarChart2 className="w-5 h-5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition relative ${
                activeTab === 'contacts'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Mail className="w-5 h-5" />
              Contacts
              {stats && stats.unread_contacts > 0 && (
                <span className="absolute top-2 right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {stats.unread_contacts}
                </span>
              )}
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
          ) : (
            <>
              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && stats && (
                <div className="p-8">
                  {/* Stats Cards */}
                  <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <FileText className="w-8 h-8" />
                        <div className="text-3xl font-bold">{stats.total_reports}</div>
                      </div>
                      <p className="text-blue-100">Total Reports</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Users className="w-8 h-8" />
                        <div className="text-3xl font-bold">{stats.total_contacts}</div>
                      </div>
                      <p className="text-purple-100">Total Contacts</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <TrendingUp className="w-8 h-8" />
                        <div className="text-3xl font-bold">{stats.avg_success_rate}%</div>
                      </div>
                      <p className="text-green-100">Avg Success Rate</p>
                    </div>

                    <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <AlertCircle className="w-8 h-8" />
                        <div className="text-3xl font-bold">{stats.unread_contacts}</div>
                      </div>
                      <p className="text-red-100">Unread Messages</p>
                    </div>
                  </div>

                  {/* Recent Reports */}
                  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <h2 className="text-xl font-bold text-gray-800">Recent Reports</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              User Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Success Rate
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Created At
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {stats.recent_reports.map((report) => (
                            <tr key={report.id} className="hover:bg-gray-50 transition">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                #{report.id}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {report.user_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  report.success_probability >= 70
                                    ? 'bg-green-100 text-green-800'
                                    : report.success_probability >= 40
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {report.success_probability.toFixed(1)}%
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {formatDate(report.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Contacts Tab */}
              {activeTab === 'contacts' && (
                <div className="p-8">
                  <div className="space-y-4">
                    {contacts.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Mail className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <p>No contact messages yet</p>
                      </div>
                    ) : (
                      contacts.map((contact) => (
                        <div
                          key={contact.id}
                          className={`bg-white border-l-4 rounded-lg shadow-md overflow-hidden transition-all hover:shadow-lg ${
                            contact.status === 'unread'
                              ? 'border-blue-500'
                              : 'border-gray-300'
                          }`}
                        >
                          <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-lg font-bold text-gray-800">
                                    {contact.name}
                                  </h3>
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    contact.status === 'unread'
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {contact.status}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-1">{contact.email}</p>
                                <p className="text-sm text-gray-500 flex items-center gap-2">
                                  <Clock className="w-4 h-4" />
                                  {formatDate(contact.created_at)}
                                </p>
                              </div>
                            </div>

                            <div className="mb-4">
                              <h4 className="font-semibold text-gray-800 mb-2">Subject:</h4>
                              <p className="text-gray-700">{contact.subject}</p>
                            </div>

                            <div className="mb-4">
                              <h4 className="font-semibold text-gray-800 mb-2">Message:</h4>
                              <p className="text-gray-700 whitespace-pre-wrap">{contact.message}</p>
                            </div>

                            <div className="flex gap-2">
                              {contact.status === 'unread' && (
                                <button
                                  onClick={() => updateContactStatus(contact.id, 'read')}
                                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm font-semibold"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Mark as Read
                                </button>
                              )}
                              <a
                                href={`mailto:${contact.email}?subject=Re: ${contact.subject}`}
                                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-semibold"
                              >
                                Reply via Email
                              </a>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
