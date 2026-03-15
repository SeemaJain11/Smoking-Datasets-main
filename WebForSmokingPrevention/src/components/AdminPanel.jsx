import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import { apiFetch, apiUrl, getAuthToken } from '../utils/api';

function AdminPanel() {
  const { currentUser } = useFirebase();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ total_reports: 0, total_contacts: 0, total_users: 0, total_quotes: 0 });
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [quoteFormData, setQuoteFormData] = useState({
    quote_text: '',
    author: '',
    category: 'motivation'
  });

  const isAdmin = currentUser?.role === 'admin';

  const fetchDashboardData = async () => {
    if (!isAdmin) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [statsData, reportsData, contactsData, quotesData] = await Promise.all([
        apiFetch('/admin/stats', { auth: true }),
        apiFetch('/reports/admin/all', { auth: true }),
        apiFetch('/contacts', { auth: true }),
        apiFetch('/quotes', { auth: true })
      ]);

      setStats(statsData.stats || { total_reports: 0, total_contacts: 0, total_users: 0, total_quotes: 0 });
      setReports(reportsData.data || []);
      setContacts(contactsData.data || []);
      setQuotes(quotesData.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [isAdmin]);

  const formatDate = (value) => {
    if (!value) {
      return 'N/A';
    }

    return new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Delete this report?')) {
      return;
    }

    try {
      await apiFetch(`/reports/${reportId}`, {
        method: 'DELETE',
        auth: true
      });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to delete report');
    }
  };

  const handleViewReport = (report) => {
    const reportText = report?.report?.text;

    if (!reportText) {
      alert('Report text is not available for this record.');
      return;
    }

    setSelectedReport(report);
  };

  const handleDownloadReport = async (reportId) => {
    try {
      const token = getAuthToken();
      const response = await fetch(apiUrl(`/reports/${reportId}/download`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smoking_report_${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Failed to download report');
    }
  };

  const handleAddQuote = () => {
    setEditingQuote(null);
    setQuoteFormData({ quote_text: '', author: '', category: 'motivation' });
    setShowQuoteForm(true);
  };

  const handleEditQuote = (quote) => {
    setEditingQuote(quote);
    setQuoteFormData({
      quote_text: quote.quote_text,
      author: quote.author || '',
      category: quote.category || 'motivation'
    });
    setShowQuoteForm(true);
  };

  const handleQuoteFormSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...quoteFormData,
      author: quoteFormData.author || 'Unknown'
    };

    try {
      if (editingQuote) {
        await apiFetch(`/quotes/${editingQuote._id}`, {
          method: 'PUT',
          auth: true,
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch('/quotes', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload)
        });
      }

      setShowQuoteForm(false);
      setEditingQuote(null);
      setQuoteFormData({ quote_text: '', author: '', category: 'motivation' });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to save quote');
    }
  };

  const handleDeleteQuote = async (quoteId) => {
    if (!window.confirm('Delete this quote?')) {
      return;
    }

    try {
      await apiFetch(`/quotes/${quoteId}`, {
        method: 'DELETE',
        auth: true
      });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to delete quote');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Admin Access</h2>
          <p className="text-gray-600 mb-6">Log in with an admin account to use the admin dashboard.</p>
          <Link to="/login" className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 inline-block">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Admin Only</h2>
          <p className="text-gray-600 mb-3">This page is available only for users with the admin role.</p>
          <p className="text-sm text-gray-500">Current account: {currentUser.email}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-purple-100">Connected to backend admin APIs</p>
          </div>
          <button
            onClick={fetchDashboardData}
            className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-purple-50 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto">
          <div className="flex space-x-8 px-6">
            {['dashboard', 'reports', 'contacts', 'quotes'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-4 font-semibold border-b-2 transition ${
                  activeTab === tab
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-600 hover:text-purple-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-4xl w-full shadow-2xl max-h-[85vh] overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Report Preview</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedReport.userId?.email || selectedReport.userId?.username || 'Unknown user'} • {formatDate(selectedReport.createdAt)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Close
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 overflow-y-auto max-h-[65vh]">
                <pre className="whitespace-pre-wrap break-words text-gray-800 text-sm leading-6">
                  {selectedReport.report?.text || 'Report text is not available for this record.'}
                </pre>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-700 font-semibold">Loading...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <p className="text-gray-600 text-sm font-semibold">Total Reports</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total_reports}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <p className="text-gray-600 text-sm font-semibold">Total Contacts</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total_contacts}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <p className="text-gray-600 text-sm font-semibold">Total Users</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total_users}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <p className="text-gray-600 text-sm font-semibold">Total Quotes</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total_quotes}</p>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-6 border-b">
                  <h2 className="text-2xl font-bold text-gray-800">All Reports</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Success Rate</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {reports.map((report) => (
                        <tr key={report._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-800">{report.userId?.email || report.userId?.username || 'Unknown'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{formatDate(report.createdAt)}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{report.prediction?.quit_probability?.toFixed(1)}%</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleViewReport(report)}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                              >
                                View
                              </button>
                              <button
                                onClick={() => handleDownloadReport(report._id)}
                                className="bg-emerald-600 text-white px-3 py-1 rounded text-sm hover:bg-emerald-700"
                              >
                                Download
                              </button>
                              <button
                                onClick={() => handleDeleteReport(report._id)}
                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'contacts' && (
              <div className="space-y-4">
                {contacts.map((contact) => (
                  <div key={contact._id} className="bg-white p-6 rounded-xl shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{contact.name}</h3>
                        <p className="text-sm text-gray-600">{contact.email}</p>
                      </div>
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                        {contact.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-gray-700">Subject: {contact.subject}</p>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(contact.createdAt)}</p>
                    <div className="bg-gray-50 p-4 rounded-lg mt-4">
                      <p className="text-gray-700">{contact.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'quotes' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">Quotes</h2>
                      <p className="text-gray-600">Manage motivational quotes from the backend.</p>
                    </div>
                    <button
                      onClick={handleAddQuote}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition duration-300 shadow-lg"
                    >
                      Add Quote
                    </button>
                  </div>

                  {showQuoteForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
                        <h3 className="text-2xl font-bold text-gray-800 mb-6">
                          {editingQuote ? 'Edit Quote' : 'Add New Quote'}
                        </h3>
                        <form onSubmit={handleQuoteFormSubmit} className="space-y-4">
                          <div>
                            <label className="block text-gray-700 font-semibold mb-2">Quote Text</label>
                            <textarea
                              value={quoteFormData.quote_text}
                              onChange={(e) => setQuoteFormData({ ...quoteFormData, quote_text: e.target.value })}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                              rows="4"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 font-semibold mb-2">Author</label>
                            <input
                              type="text"
                              value={quoteFormData.author}
                              onChange={(e) => setQuoteFormData({ ...quoteFormData, author: e.target.value })}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="Unknown"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 font-semibold mb-2">Category</label>
                            <select
                              value={quoteFormData.category}
                              onChange={(e) => setQuoteFormData({ ...quoteFormData, category: e.target.value })}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                              <option value="motivation">Motivation</option>
                              <option value="health">Health</option>
                              <option value="success">Success</option>
                              <option value="general">General</option>
                            </select>
                          </div>
                          <div className="flex gap-4 pt-4">
                            <button type="submit" className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition">
                              {editingQuote ? 'Update Quote' : 'Add Quote'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowQuoteForm(false);
                                setEditingQuote(null);
                                setQuoteFormData({ quote_text: '', author: '', category: 'motivation' });
                              }}
                              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {quotes.map((quote) => (
                      <div key={quote._id} className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-lg text-gray-800 italic mb-2">"{quote.quote_text}"</p>
                            <p className="text-sm text-gray-600 font-semibold">— {quote.author || 'Unknown'}</p>
                            <p className="text-xs text-gray-500 mt-2">{quote.category} • {formatDate(quote.createdAt)}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleEditQuote(quote)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition">
                              Edit
                            </button>
                            <button onClick={() => handleDeleteQuote(quote._id)} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition">
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
