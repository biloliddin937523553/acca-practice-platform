'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, ShieldAlert } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';

interface Notice {
  type: 'error' | 'success';
  text: string;
}

export default function ResetPasswordPage() {
  const { ready, supabaseEnabled, user, email } = useProgress();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  if (!ready) return <LoadingState label="Checking your reset link…" />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    if (password.length < 6) {
      setNotice({ type: 'error', text: 'Use a password with at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      setNotice({ type: 'error', text: 'The two passwords do not match.' });
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setNotice({ type: 'error', text: 'Supabase is not configured.' });
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setNotice({ type: 'error', text: uiErrorMessage(error) });
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setNotice({
        type: 'success',
        text: 'Your password is updated. You can now sign in with your new password.',
      });
    } catch (caught) {
      setNotice({ type: 'error', text: uiErrorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-main">
        <div className="auth-main-inner">
          <Link href="/login" className="back-link auth-back">
            <ArrowLeft size={16} aria-hidden="true" /> Back to sign in
          </Link>

          {!supabaseEnabled ? (
            <div className="card auth-card">
              <span className="empty-icon">
                <ShieldAlert size={28} aria-hidden="true" />
              </span>
              <h2>Accounts are not turned on</h2>
              <p className="auth-text">
                This app is in local mode, so there is no account password to reset.
              </p>
              <Link href="/" className="btn btn-primary btn-block">
                Go to dashboard <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          ) : !user ? (
            <div className="card auth-card">
              <span className="empty-icon empty-icon-warn">
                <ShieldAlert size={28} aria-hidden="true" />
              </span>
              <h2>Reset link needed</h2>
              <p className="auth-text">
                Open the password reset link from your email in this browser. Reset links expire
                after a short time. If your link has expired, ask your class admin to send a new
                one.
              </p>
              <Link href="/login" className="btn btn-primary btn-block">
                Go to sign in <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          ) : notice?.type === 'success' ? (
            <div className="card auth-card">
              <span className="empty-icon empty-icon-good">
                <CheckCircle2 size={28} aria-hidden="true" />
              </span>
              <p className="eyebrow">Password changed</p>
              <h2>Your new password is saved</h2>
              <p className="auth-text">
                <strong>{email ?? 'Your account'}</strong>
                <br />
                {notice.text}
              </p>
              <div className="auth-account-actions">
                <Link href="/" className="btn btn-primary btn-block">
                  Go to dashboard <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/login" className="btn btn-secondary btn-block">
                  Open sign in page
                </Link>
              </div>
            </div>
          ) : (
            <div className="card auth-card">
              <span className="empty-icon">
                <KeyRound size={28} aria-hidden="true" />
              </span>
              <p className="eyebrow">Password reset</p>
              <h2>Choose a new password</h2>
              <p className="auth-text">
                You are resetting the password for <strong>{email ?? 'your account'}</strong>. Use
                at least 6 characters.
              </p>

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
                <div className="field">
                  <label htmlFor="new-password">New password</label>
                  <input
                    id="new-password"
                    className="input"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="confirm-password">Repeat new password</label>
                  <input
                    id="confirm-password"
                    className="input"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Type the same password again"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                  <p className="helper-text">A longer phrase is easier to remember.</p>
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                  {busy ? 'Saving new password…' : 'Save new password'}
                  {!busy ? <ArrowRight size={18} aria-hidden="true" /> : null}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
