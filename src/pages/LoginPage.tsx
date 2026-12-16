import React from 'react';
import { Clock, ExternalLink, Lock, ShieldAlert, Volleyball } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const {
    user,
    coach,
    authError,
    needsExternalBrowser,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
  }

  // Signed in with Google, waiting for Superadmin approval or disabled
  if (user && coach && coach.status !== 'active') {
    const isDisabled = coach.status === 'disabled';
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-center">
          <div
            className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
              isDisabled ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
            }`}
          >
            {isDisabled ? <ShieldAlert className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            {isDisabled ? 'Coach Access Disabled' : 'Waiting for Superadmin Approval'}
          </h1>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            {isDisabled
              ? 'Your coach account is currently disabled. Contact your club Superadmin to restore access.'
              : `Signed in as ${user.email}. MyVolley is restricted to approved coaches only. Ask your Superadmin to approve your account and assign your permissions in the Admin tab.`}
          </p>
          <div className="mt-6 pt-5 border-t border-gray-100 flex justify-center">
            <button
              onClick={signOut}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Sign out & switch account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col lg:flex-row">
      {/* Left Hero Panel (Any Distance dark obsidian metallic aesthetic) */}
      <div className="lg:w-1/2 bg-gradient-to-br from-[#0A0F1E] via-[#111827] to-[#1E293B] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Volleyball className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight">MyVolley</div>
            <div className="text-xs text-slate-400">Coaches-Only Management Platform</div>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-blue-200 mb-5">
            <Lock className="w-3.5 h-3.5" />
            <span>Bronze · Silver · Or · 19:00–20:45</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Coach Smarter.
            <br />
            <span className="text-blue-400">Every Rotation, Every Week.</span>
          </h1>
          <p className="mt-4 text-slate-300 text-sm lg:text-base max-w-md leading-relaxed">
            Manage 36-player evening sessions across Bronze, Silver, and Or, grade athletes with
            video-game stat cards, hand off training history across rotating coaches, and animate
            drills on a simulated volleyball court.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="font-display-num text-2xl font-bold text-amber-400">3×12</div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Section Caps
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="font-display-num text-2xl font-bold text-blue-400">105m</div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                19:00–20:45
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="font-display-num text-2xl font-bold text-emerald-400">47+</div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Seeded Drills
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          Built with Firebase Auth & Cloud Firestore · Coaches Only
        </div>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-14">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900">Coach Sign-In</h2>
          <p className="mt-1.5 text-sm text-gray-500">
            Sign in with your Google account to access rosters, player cards, trainings, and the
            tactical court simulator.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
            >
              {authError}
            </div>
          )}

          <button
            onClick={signInWithGoogle}
            className="mt-6 w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[#111827] hover:bg-gray-800 text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5.04c1.94 0 3.68.67 5.05 1.98l3.77-3.77C18.55 1.19 15.56 0 12 0 7.31 0 3.26 2.69 1.28 6.61l4.4 3.42C6.71 7.01 9.14 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.92c2.2-2.03 3.66-5.02 3.66-8.74z"
              />
              <path
                fill="#FBBC05"
                d="M5.68 14.03a7.17 7.17 0 0 1 0-4.06L1.28 6.55a11.98 11.98 0 0 0 0 10.9l4.4-3.42z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.92c-1.08.72-2.45 1.16-4.17 1.16-2.86 0-5.29-1.93-6.16-4.53l-4.4 3.42C3.26 21.31 7.31 24 12 24z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {needsExternalBrowser && (
            <div className="mt-4 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
              <p className="mb-2">
                Running inside an embedded preview or popup was blocked? Open in a full browser tab
                to sign in cleanly:
              </p>
              <a
                href={standaloneUrl.toString()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
              >
                <span>Open in Browser to Sign In</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-gray-100 text-xs text-gray-400">
            Players do not use MyVolley. New coach sign-ins require Superadmin approval before
            viewing or editing team records.
          </div>
        </div>
      </div>
    </div>
  );
}
