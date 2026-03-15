import React from 'react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';

function LandingPage() {
  const { currentUser } = useFirebase();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.25),transparent_35%),radial-gradient(circle_at_85%_15%,rgba(14,165,233,0.25),transparent_35%),radial-gradient(circle_at_50%_80%,rgba(99,102,241,0.2),transparent_40%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28">
          <p className="inline-block px-4 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-semibold mb-6 border border-emerald-400/30">
            Personalized Quit Journey
          </p>
          <h1 className="text-4xl md:text-6xl font-black leading-tight tracking-tight max-w-4xl">
            Quit Smoking with a Plan Built for Your Life
          </h1>
          <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-3xl">
            Get AI-powered cessation reports, daily motivation, and trackable progress.
            Turn intention into action with guided steps that adapt to you.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {currentUser ? (
              <Link
                to="/dashboard"
                className="px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition"
              >
                Open My Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition"
                >
                  Start Free
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 rounded-xl border border-slate-500 hover:border-slate-300 text-slate-100 font-bold transition"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-emerald-300">1. Answer in 2 Minutes</h3>
          <p className="text-slate-300 mt-3">Fill a quick profile and smoking behavior form so the system understands your pattern.</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-sky-300">2. Get a Personal Report</h3>
          <p className="text-slate-300 mt-3">Receive your success probability, risk factors, and a practical plan tailored to your profile.</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-indigo-300">3. Stay Consistent</h3>
          <p className="text-slate-300 mt-3">Use daily quotes, history, and admin support to stay committed over time.</p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800 p-8 md:p-12">
          <h2 className="text-3xl md:text-4xl font-black">Ready to start your smoke-free journey?</h2>
          <p className="text-slate-300 mt-4 text-lg">Create your account and generate your first personalized cessation report today.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to={currentUser ? '/dashboard' : '/register'}
              className="px-7 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition"
            >
              {currentUser ? 'Go to Dashboard' : 'Create Account'}
            </Link>
            <Link
              to="/contact"
              className="px-7 py-3 rounded-xl border border-slate-500 hover:border-slate-300 text-slate-100 font-bold transition"
            >
              Talk to Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
