import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Sparkles, Mail, Lock, Loader2, ArrowRight, User as UserIcon, AtSign, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../lib/authContext';
import { api } from '../lib/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (isNewUser?: boolean) => void;
  initialMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess,
  initialMode = 'login',
}) => {
  const { loginWithGoogle, loginWithEmail, signupWithEmail } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Live username availability check
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailability, setUsernameAvailability] = useState<{ available: boolean; message: string } | null>(null);

  // Sync mode whenever initialMode or isOpen changes
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMsg('');
      setUsernameAvailability(null);
    }
  }, [isOpen, initialMode]);

  // Debounced live username availability check
  useEffect(() => {
    if (mode !== 'signup') {
      setUsernameAvailability(null);
      setIsCheckingUsername(false);
      return;
    }

    const clean = username.trim().toLowerCase();
    if (!clean) {
      setUsernameAvailability(null);
      setIsCheckingUsername(false);
      return;
    }

    if (clean.length < 3) {
      setUsernameAvailability({ available: false, message: 'Username must be at least 3 characters' });
      setIsCheckingUsername(false);
      return;
    }

    if (!/^[a-z0-9_]{3,30}$/.test(clean)) {
      setUsernameAvailability({ available: false, message: 'Use 3-30 letters, numbers, or underscores' });
      setIsCheckingUsername(false);
      return;
    }

    setIsCheckingUsername(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.checkUsername(clean);
        setUsernameAvailability(res);
      } catch (err: any) {
        setUsernameAvailability({ available: false, message: err.message || 'Error checking availability' });
      } finally {
        setIsCheckingUsername(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [username, mode]);

  if (!isOpen) return null;

  const handlePostAuthSuccess = (isNewUser?: boolean) => {
    onClose();
    if (onSuccess) onSuccess(isNewUser);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
      if (localStorage.getItem('borrowflex_token')) {
        handlePostAuthSuccess(false);
      }
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in cancelled. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setErrorMsg('Pop-up was blocked by your browser. Please allow popups for this site.');
      } else if (err.code === 'auth/unauthorized-domain' || err.message?.includes('unauthorized-domain')) {
        setErrorMsg(`Domain not authorized. Please add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized Domains.`);
      } else {
        setErrorMsg(err.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim()) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      const cleanName = name.trim();
      const cleanUser = username.trim().toLowerCase();

      if (!cleanName) {
        setErrorMsg('Please enter your full name.');
        return;
      }

      if (!cleanUser) {
        setErrorMsg('Please choose a username.');
        return;
      }

      if (usernameAvailability && !usernameAvailability.available) {
        setErrorMsg(usernameAvailability.message || 'This username is unavailable.');
        return;
      }

      setIsSubmitting(true);
      try {
        await signupWithEmail(cleanEmail, password, cleanName, cleanUser);
        try {
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        } catch {}
        handlePostAuthSuccess(true);
      } catch (err: any) {
        console.error('Sign up error:', err);
        setErrorMsg(err.message || 'Sign up failed. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Login mode
      setIsSubmitting(true);
      try {
        await loginWithEmail(cleanEmail, password);
        handlePostAuthSuccess();
      } catch (err: any) {
        console.error('Log in error:', err);
        if (err.code === 'INVALID_PASSWORD' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
          setErrorMsg('Invalid password. Please check your password and try again.');
        } else if (err.code === 'USER_NOT_FOUND' || err.code === 'auth/user-not-found') {
          setErrorMsg('No account found with this email. Please click Sign Up.');
        } else if (err.code === 'GOOGLE_AUTH_REQUIRED') {
          setErrorMsg('This account was registered with Google. Please click "Continue with Google" above.');
        } else {
          setErrorMsg(err.message || 'Login failed. Please check your credentials.');
        }
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="relative bg-surface w-full max-w-md rounded-[2rem] border-2 border-[#1A1A1A] shadow-[8px_8px_0_0_#FF8FB8] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Segmented Tab Switch */}
        <div className="px-6 sm:px-7 pt-5 pb-4 border-b-2 border-divider tile-pink">
          <div className="flex items-center justify-between mb-3">
            <span className="font-extrabold text-2xl text-[#1A1A1A] tracking-tight font-display flex items-start gap-0.5">
              Rentu<svg viewBox="0 0 24 24" aria-hidden="true" className="w-3 h-3 mt-1"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="#1A1A1A" /></svg>
            </span>
            <button
              onClick={onClose}
              className="w-10 h-10 grid place-items-center rounded-full bg-white border-2 border-[#1A1A1A] text-[#1A1A1A] shadow-sm press cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Log In / Sign Up Segmented Control */}
          <div role="tablist" className="grid grid-cols-2 gap-1 p-1 bg-pastel-cream rounded-2xl border-2 border-[#1A1A1A]">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#1A1A1A] text-[#FFF8EF]'
                  : 'text-[#1A1A1A] hover:bg-white/70'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setErrorMsg(''); }}
              className={`py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#1A1A1A] text-[#FFF8EF]'
                  : 'text-[#1A1A1A] hover:bg-white/70'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="space-y-1.5">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-ink font-display tracking-tight">
              {mode === 'signup' ? 'Join your neighbours' : 'Welcome back'}
            </h3>
            <p className="text-sm text-ink-secondary">
              {mode === 'signup'
                ? 'Create your account and start sharing gear locally.'
                : 'Log in to rent, borrow, or list equipment in your community.'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-300 text-xs font-semibold text-center animate-in fade-in leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* 1-Click Google Sign-In */}
          <button
            type="button"
            id="google-signin-btn"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || isSubmitting}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] font-bold text-sm shadow-sm press cursor-pointer disabled:opacity-60"
          >
            {isGoogleLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-brand" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
              </>
            )}
          </button>

          <div className="relative flex items-center justify-center my-1">
            <div className="border-t-2 border-divider w-full" />
            <span className="bg-surface px-3 eyebrow text-ink shrink-0">
              or with email & password
            </span>
            <div className="border-t-2 border-divider w-full" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            {mode === 'signup' && (
              <>
                {/* Full Name Input */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Full Name</label>
                  <div className="relative flex items-center bg-canvas border-2 border-divider rounded-2xl px-3.5 py-3 focus-within:shadow-md transition-shadow">
                    <UserIcon className="w-3.5 h-3.5 text-ink-muted mr-2 shrink-0" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sadiqua Parween"
                      className="bg-transparent border-none outline-none text-[15px] font-medium text-ink w-full placeholder:text-ink-muted"
                      required
                    />
                  </div>
                </div>

                {/* Unique Username Input */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Username <span className="text-brand font-black">*</span>
                  </label>
                  <div className="relative flex items-center bg-canvas border-2 border-divider rounded-2xl px-3.5 py-3 focus-within:shadow-md transition-shadow">
                    <AtSign className="w-3.5 h-3.5 text-ink-muted mr-1.5 shrink-0" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="your_handle"
                      maxLength={30}
                      className="bg-transparent border-none outline-none text-xs font-semibold text-ink w-full font-mono"
                      required
                    />
                    {isCheckingUsername ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-ink-muted shrink-0 ml-1.5" />
                    ) : usernameAvailability ? (
                      usernameAvailability.available ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3] shrink-0 ml-1.5" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-red-500 stroke-[3] shrink-0 ml-1.5" />
                      )
                    ) : null}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px]">
                    {usernameAvailability ? (
                      <span className={usernameAvailability.available ? 'text-emerald-500 font-bold' : 'text-red-500 font-bold'}>
                        {usernameAvailability.message}
                      </span>
                    ) : (
                      <span className="text-ink-secondary">
                        Your page handle: rentu.site/{username || 'username'}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Email Address</label>
              <div className="relative flex items-center bg-canvas border-2 border-divider rounded-2xl px-3.5 py-3 focus-within:shadow-md transition-shadow">
                <Mail className="w-3.5 h-3.5 text-ink-muted mr-2 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bg-transparent border-none outline-none text-[15px] font-medium text-ink w-full placeholder:text-ink-muted"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Password</label>
              <div className="relative flex items-center bg-canvas border-2 border-divider rounded-2xl px-3.5 py-3 focus-within:shadow-md transition-shadow">
                <Lock className="w-3.5 h-3.5 text-ink-muted mr-2 shrink-0" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="bg-transparent border-none outline-none text-[15px] font-medium text-ink w-full placeholder:text-ink-muted"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isGoogleLoading || (mode === 'signup' && Boolean(usernameAvailability && !usernameAvailability.available))}
              className="w-full btn-primary text-base py-3.5 cursor-pointer mt-2 flex items-center justify-center gap-1.5 disabled:opacity-60 font-bold"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Create Account' : 'Log In'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Toggle between Login and Signup */}
          <div className="text-center pt-2">
            {mode === 'signup' ? (
              <p className="text-xs text-ink-secondary">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMsg(''); }}
                  className="text-ink font-bold underline underline-offset-4 decoration-2 hover:text-brand cursor-pointer"
                >
                  Log In
                </button>
              </p>
            ) : (
              <p className="text-xs text-ink-secondary">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setErrorMsg(''); }}
                  className="text-ink font-bold underline underline-offset-4 decoration-2 hover:text-brand cursor-pointer"
                >
                  Sign Up
                </button>
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-ink-secondary justify-center pt-1 border-t-2 border-divider">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            <span>Secure Authentication & Identity Protection</span>
          </div>
        </div>
      </div>
    </div>
  );
};
