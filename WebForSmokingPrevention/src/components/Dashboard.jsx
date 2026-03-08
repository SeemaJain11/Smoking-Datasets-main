import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Download, ArrowLeft, CheckCircle, AlertCircle, TrendingUp, Brain, Heart, Activity } from 'lucide-react';

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No Report Data</h2>
          <p className="text-gray-600 mb-6">Please complete the assessment first.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Go to Assessment
          </button>
        </div>
      </div>
    );
  }

  const successPercentage = result.success_probability || 0;
  const getSuccessColor = (percentage) => {
    if (percentage >= 70) return 'text-green-600';
    if (percentage >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSuccessGradient = (percentage) => {
    if (percentage >= 70) return 'from-green-400 to-green-600';
    if (percentage >= 40) return 'from-yellow-400 to-yellow-600';
    return 'from-red-400 to-red-600';
  };

  const downloadPDF = () => {
    if (result.pdf_file) {
      window.location.href = `/api/download/${result.pdf_file}`;
    }
  };

  const downloadReport = () => {
    const blob = new Blob([result.report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smoking_cessation_report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Assessment
        </button>

        {/* Success Rate Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 animate-fade-in">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Quit Success Analysis</h1>
            
            <div className="relative inline-block mb-6">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="#e5e7eb"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 88}`}
                  strokeDashoffset={`${2 * Math.PI * 88 * (1 - successPercentage / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" className={successPercentage >= 70 ? 'text-green-400' : successPercentage >= 40 ? 'text-yellow-400' : 'text-red-400'} stopColor="currentColor" />
                    <stop offset="100%" className={successPercentage >= 70 ? 'text-green-600' : successPercentage >= 40 ? 'text-yellow-600' : 'text-red-600'} stopColor="currentColor" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div>
                  <div className={`text-5xl font-bold ${getSuccessColor(successPercentage)}`}>
                    {successPercentage.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600 mt-1">Success Rate</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 mb-6">
              {successPercentage >= 70 ? (
                <div className="bg-green-100 text-green-800 px-6 py-3 rounded-full font-semibold">
                  <CheckCircle className="w-5 h-5 inline mr-2" />
                  High Success Probability
                </div>
              ) : successPercentage >= 40 ? (
                <div className="bg-yellow-100 text-yellow-800 px-6 py-3 rounded-full font-semibold">
                  <TrendingUp className="w-5 h-5 inline mr-2" />
                  Moderate Success Probability
                </div>
              ) : (
                <div className="bg-red-100 text-red-800 px-6 py-3 rounded-full font-semibold">
                  <AlertCircle className="w-5 h-5 inline mr-2" />
                  Additional Support Recommended
                </div>
              )}
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={downloadReport}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download Text Report
              </button>
              {result.pdf_file && (
                <button
                  onClick={downloadPDF}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download PDF
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Top Recommendations */}
        {result.recommendations && result.recommendations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-600" />
              Top Recommendations
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {result.recommendations.slice(0, 6).map((rec, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-purple-50 to-blue-50 p-4 rounded-lg border-l-4 border-purple-600"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-700">{rec}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Report */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-600" />
            Detailed Report
          </h2>
          <div className="bg-gray-50 p-6 rounded-lg max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
              {result.report}
            </pre>
          </div>
        </div>

        {/* Action Steps */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <Heart className="w-8 h-8" />
            Next Steps
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
              <h3 className="font-semibold mb-2">1. Review Your Report</h3>
              <p className="text-sm text-white/90">
                Carefully read through your personalized recommendations and understand your success factors.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
              <h3 className="font-semibold mb-2">2. Create Your Plan</h3>
              <p className="text-sm text-white/90">
                Use the recommendations to create a personalized quit plan that fits your lifestyle.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
              <h3 className="font-semibold mb-2">3. Get Support</h3>
              <p className="text-sm text-white/90">
                Connect with healthcare professionals, support groups, or counselors for additional help.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
