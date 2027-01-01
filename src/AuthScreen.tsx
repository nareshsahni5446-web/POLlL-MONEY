import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import { COIN_EMBLEM_URL, HERO_BANNER_URL } from '../config/partners';

export const AuthScreen: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Please use Google Sign-In above, or enable Email/Password under Authentication → Sign-in method.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password. Please check your credentials and try again.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Switch to Log In.';
    }
    if (code === 'auth/weak-password') {
      return 'Use a password with at least 6 characters.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in window was closed before completing.';
    }
    if (code === 'auth/network-request-failed') {
      return 'No internet connection. Please reconnect and try again.';
    }
    return err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
  };

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      await signInWithGoogle(referralCode);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your full name to create an account.');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(name, email, password, referralCode);
        setInfo('Account created securely.');
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5FA] dark:bg-[#0F0B1A] flex flex-col lg:flex-row">
      {/* Visual Brand Column */}
      <div className="relative lg:w-1/2 min-h-[240px] lg:min-h-screen bg-purple-950 overflow-hidden flex flex-col justify-end p-6 sm:p-10 lg:p-14">
        <img
          src={HERO_BANNER_URL}
          alt="Golden reward coins on deep royal purple velvet"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#210945] via-[#2E1065]/70 to-[#2E1065]/35" />

        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3 mb-5">
            <img
              src={COIN_EMBLEM_URL}
              alt="POLL MONEY logo"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-2xl object-cover border border-amber-300/40"
            />
            <span className="font-display text-xl font-bold tracking-tight text-white">
              POLL MONEY
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-tight [text-wrap:balance]">
            Transparent Survey Rewards & Wallet
          </h1>
          <p className="mt-3 text-sm sm:text-base text-purple-100/90 leading-relaxed">
            Claim daily coin bonuses, track authorized partner surveys from TheoremReach and TimeWall, spin after verified completions, and redeem through Gift Cards or PhonePe.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-amber-200/95">
            <span className="inline-flex items-center gap-1.5">
              <CoinIcon className="w-4 h-4" />
              10 coins daily bonus
            </span>
            <span aria-hidden="true" className="text-purple-300/60">·</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Anti-fraud protection
            </span>
          </div>
        </div>
      </div>

      {/* Auth Form Column */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md bg-white dark:bg-[#1A132C] rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/50">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A142B] dark:text-white">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-sm text-[#5C5374] dark:text-purple-200/75 mt-1">
                {mode === 'login'
                  ? 'Sign in to access your coins and history.'
                  : 'Starts securely at 0 coins with a unique referral code.'}
              </p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-purple-50 dark:bg-[#120C21] rounded-xl mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); setInfo(null); }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-purple-700 text-purple-900 dark:text-white shadow-sm'
                  : 'text-[#5C5374] dark:text-purple-200/70 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); setInfo(null); }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white dark:bg-purple-700 text-purple-900 dark:text-white shadow-sm'
                  : 'text-[#5C5374] dark:text-purple-200/70 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Primary Google Sign-In */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="w-full min-h-[48px] flex items-center justify-center gap-3 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#ffffff"
                d="M21.35 11.1H12v2.9h5.35c-.25 1.35-1.05 2.5-2.25 3.25v2.7h3.65c2.15-1.95 3.4-4.85 3.4-8.3 0-.2-.05-.35-.05-.55Z"
              />
              <path
                fill="#fde68a"
                d="M12 22c3.05 0 5.6-1 7.45-2.7l-3.65-2.7c-1 .65-2.3 1.05-3.8 1.05-2.9 0-5.4-1.95-6.25-4.6H2v2.8C3.85 19.55 7.65 22 12 22Z"
              />
              <path
                fill="#e9d5ff"
                d="M5.75 13.05A6.15 6.15 0 0 1 5.4 11c0-.7.15-1.4.35-2.05v-2.8H2A9.97 9.97 0 0 0 1 11c0 1.65.4 3.2 1.1 4.6l3.65-2.55Z"
              />
              <path
                fill="#ffffff"
                d="M12 4.35c1.65 0 3.15.55 4.3 1.7l3.25-3.25C17.6 1 15.05 0 12 0 7.65 0 3.85 2.45 2 6.15l3.75 2.8c.85-2.65 3.35-4.6 6.25-4.6Z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-[#6B6184] dark:text-purple-200/60">
            <span className="h-px flex-1 bg-purple-100 dark:bg-purple-900/60" />
            <span>or use email</span>
            <span className="h-px flex-1 bg-purple-100 dark:bg-purple-900/60" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={60}
                  className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={120}
                className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter password' : 'Min. 6 characters'}
                  className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] pl-4 pr-11 text-sm text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#5C5374] dark:text-purple-200/70 hover:bg-purple-100 dark:hover:bg-purple-900/40 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-ref" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
                  Referral Code (Optional)
                </label>
                <input
                  id="auth-ref"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="e.g. PM123456"
                  maxLength={16}
                  className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm font-mono text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            )}

            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/70 p-3 text-xs text-red-700 dark:text-red-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/70 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-xl border border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-900 dark:text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In with Email' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[#6B6184] dark:text-purple-200/65 text-center">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            Protected by Firebase Authentication & encrypted storage
          </p>
        </div>
      </div>
    </div>
  );
};
