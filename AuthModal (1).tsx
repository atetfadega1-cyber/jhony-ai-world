import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { loginWithEmail, registerWithEmail, signInWithGoogle } from '../lib/firebase';
import { getCopy } from '../shared/i18n';
import type { SupportedLanguage } from '../shared/types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  language: SupportedLanguage;
  onClose: () => void;
  onAuthenticated: () => void;
}

export function AuthModal({
  isOpen,
  initialMode,
  language,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const copy = getCopy(language);
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleGoogle() {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onAuthenticated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      onAuthenticated();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/password sign-in needs to be enabled in the Firebase Console. Use Continue with Google right now for instant access.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-xl bg-[#11161E] border border-[#F4F2ED]/12 p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.actions.close}
          className="absolute right-4 top-4 p-2 rounded-lg text-[#9AA3B2] hover:text-[#F4F2ED] hover:bg-[#1C2532] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2 mb-6">
          <h2 id="auth-modal-title" className="text-2xl font-semibold tracking-tight text-[#F4F2ED]">
            {mode === 'login' ? copy.auth.loginTitle : copy.auth.registerTitle}
          </h2>
          <p className="text-sm text-[#9AA3B2]">{copy.auth.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="w-full py-2.5 px-4 rounded-lg bg-[#F4F2ED] text-[#090C10] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
        >
          {copy.actions.continueGoogle}
        </button>

        <div className="flex items-center gap-3 my-5 text-xs text-[#9AA3B2]">
          <div className="flex-1 h-px bg-[#F4F2ED]/10" />
          <span>{copy.auth.orDivider}</span>
          <div className="flex-1 h-px bg-[#F4F2ED]/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.auth.nameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
                placeholder="Samuel Tesfay"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#9AA3B2]">
              {copy.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              placeholder="creator@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#9AA3B2]">
              {copy.auth.passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/25 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#E2A83B] text-[#090C10] text-sm font-semibold hover:bg-[#ECC060] transition-colors disabled:opacity-60"
          >
            {submitting
              ? copy.actions.generating
              : mode === 'login'
              ? copy.actions.signIn
              : copy.actions.createAccount}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="text-xs text-[#9AA3B2] hover:text-[#E2A83B] transition-colors"
          >
            {mode === 'login' ? copy.auth.switchToRegister : copy.auth.switchToLogin}
          </button>
        </div>
      </div>
    </div>
  );
}
