'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  HardDrive,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Brand } from '@/components/Brand';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';

type AuthMode = 'signin' | 'signup';

interface Notice {
  type: 'error' | 'success';
  text: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { ready, supabaseEnabled, user, email, displayName, dataSource, signOut } = useProgress();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  if (!ready) return <LoadingState label="Checking your account…" />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    const cleanEmail = formEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setNotice({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      setNotice({ type: 'error', text: 'Use a password with at least 6 characters.' });
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setNotice({ type: 'error', text: 'Supabase is not configured.' });
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const cleanName = fullName.trim() || cleanEmail.split('@')[0];
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { display_name: cleanName },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) {
          setNotice({ type: 'error', text: uiErrorMessage(error) });
          return;
        }
        if (data.session) {
          router.push('/');
          return;
        }
        setPassword('');
        setMode('signin');
        setNotice({
          type: 'success',
          text: 'Account created. Check your email inbox and confirm your address, then sign in here.',
        });
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        setNotice({ type: 'error', text: uiErrorMessage(error) });
        return;
      }
      router.push('/');
    } catch (caught) {
      setNotice({ type: 'error', text: uiErrorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setNotice(null);
  };

  return (
    <div className="auth-page">
      <aside className="auth-side">
        <div className="auth-side-top">
          <Brand light />
        </div>
        <div className="auth-side-content">
          <p className="auth-side-eyebrow">Your account</p>
          <h1>Your practice, saved and shared.</h1>
          <p className="auth-side-lead">
            Sign in to keep your FR scores in one place and study alongside your class.
          </p>
          <ul className="auth-benefits">
            <li>
              <span>
                <Cloud size={18} aria-hidden="true" />
              </span>
              Save every practice and mock score to your account
            </li>
            <li>
              <span>
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              Each learner has their own private progress and review list
            </li>
            <li>
              <span>
                <Users size={18} aria-hidden="true" />
              </span>
              Join a class group and see everyone&apos;s latest FR score
            </li>
          </ul>
        </div>
        <p className="auth-side-foot">
          Reconcile · ACCA FR practice. Original questions written in the style of the exam.
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-main-inner">
          <Link href="/" className="back-link auth-back">
            <ArrowLeft size={16} aria-hidden="true" /> Back to dashboard
          </Link>

          {!supabaseEnabled ? (
            <div className="card auth-card">
              <span className="empty-icon">
                <HardDrive size={28} aria-hidden="true" />
              </span>
              <h2>Local mode is on</h2>
              <p className="auth-text">
                You are using the app without accounts. All questions are available, and your
                scores and review list are saved in this browser.
              </p>
              <div className="local-note">
                <h3>Want accounts, cloud progress and class groups?</h3>
                <p>
                  The project owner needs to connect a free Supabase project. These are the exact
                  steps:
                </p>
                <ol className="setup-steps setup-steps-compact">
                  <li>
                    Create a project at <span className="nowrap">supabase.com</span> and run{' '}
                    <code>supabase/schema.sql</code> in the SQL editor.
                  </li>
                  <li>
                    In Supabase, open <strong>Project Settings → API</strong> and copy the Project
                    URL and the Publishable key.
                  </li>
                  <li>
                    Copy <code>.env.example</code> to <code>.env.local</code>, fill in{' '}
                    <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                    <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, then restart the dev server.
                  </li>
                </ol>
                <p className="helper-text">
                  Never put a secret key or service_role key in the app. Only the publishable
                  (browser-safe) key is needed. The README has the full steps.
                </p>
              </div>
              <Link href="/" className="btn btn-primary btn-block">
                Continue in local mode <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          ) : user ? (
            <div className="card auth-card">
              <span className="empty-icon empty-icon-good">
                <CheckCircle2 size={28} aria-hidden="true" />
              </span>
              <p className="eyebrow">Account</p>
              <h2>You are signed in</h2>
              <p className="auth-text">
                <strong>{displayName}</strong>
                <br />
                {email}
              </p>
              <div className="account-status">
                <Cloud size={17} aria-hidden="true" />
                <span>
                  {dataSource === 'cloud'
                    ? 'Your progress is saved to this account.'
                    : 'Your account is connected. Progress will sync when the cloud tables are ready.'}
                </span>
              </div>
              <div className="auth-account-actions">
                <Link href="/" className="btn btn-primary btn-block">
                  Go to dashboard <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/class" className="btn btn-secondary btn-block">
                  <Users size={17} aria-hidden="true" /> Open class group
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  onClick={() => void handleSignOut()}
                >
                  <LogOut size={17} aria-hidden="true" /> Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="card auth-card">
              <p className="eyebrow">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</p>
              <h2>{mode === 'signin' ? 'Sign in to Reconcile' : 'Start saving your progress'}</h2>
              <p className="auth-text">
                {mode === 'signin'
                  ? 'Use the email address and password you signed up with.'
                  : 'Use any email address you can access. It takes less than a minute.'}
              </p>

              <div className="auth-tabs" role="tablist" aria-label="Account action">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  className={`auth-tab ${mode === 'signin' ? 'active' : ''}`}
                  onClick={() => switchMode('signin')}
                >
                  <LogIn size={16} aria-hidden="true" /> Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => switchMode('signup')}
                >
                  <UserPlus size={16} aria-hidden="true" /> Create account
                </button>
              </div>

              {notice ? (
                <div
                  className={`banner ${notice.type === 'error' ? 'banner-error' : 'banner-success'} auth-notice`}
                  role={notice.type === 'error' ? 'alert' : 'status'}
                >
                  {notice.type === 'error' ? null : <CheckCircle2 size={18} aria-hidden="true" />}
                  <span>{notice.text}</span>
                </div>
              ) : null}

              <form className="auth-form" onSubmit={handleSubmit}>
                {mode === 'signup' ? (
                  <div className="field">
                    <label htmlFor="full-name">Name shown to classmates</label>
                    <input
                      id="full-name"
                      className="input"
                      type="text"
                      maxLength={40}
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="e.g. Amina K."
                      autoComplete="name"
                    />
                  </div>
                ) : null}

                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    className="input"
                    type="email"
                    value={formEmail}
                    onChange={(event) => setFormEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    className="input"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    minLength={6}
                    required
                  />
                  <p className="helper-text">
                    {mode === 'signup'
                      ? 'Use at least 6 characters. A longer phrase is easier to remember.'
                      : 'If email confirmation is on, confirm your address before signing in.'}
                  </p>
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                  {busy
                    ? mode === 'signin'
                      ? 'Signing in…'
                      : 'Creating account…'
                    : mode === 'signin'
                      ? 'Sign in'
                      : 'Create account'}
                  {!busy ? <ArrowRight size={18} aria-hidden="true" /> : null}
                </button>
              </form>

              <div className="auth-divider">
                <span>or</span>
              </div>

              <Link href="/" className="btn btn-secondary btn-block">
                Continue in local mode (this browser only)
              </Link>
              <p className="helper-text auth-footnote">
                Local mode keeps your progress on this device. Sign in when you want it saved to
                your account.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
