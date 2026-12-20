'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, ImagePlus, LogIn, RefreshCw, XCircle } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import { uploadAvatar } from '@/lib/avatar';

interface OwnProfile {
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string | null;
}

export default function ProfilePage() {
  const {
    ready,
    supabaseEnabled,
    user,
    displayName,
    avatarUrl,
    refresh,
    updateDisplayName,
  } = useProgress();

  const [profile, setProfile] = useState<OwnProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingBio, setSavingBio] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProfile = useCallback(async () => {
    if (!ready || !user) return;
    setLoading(true);
    setError(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data, error: dbError } = await supabase
        .from('profiles')
        .select('display_name, avatar_url, bio, created_at')
        .eq('id', user.id)
        .maybeSingle();
      if (dbError) throw dbError;
      const row = (data as OwnProfile | null) ?? {
        display_name: null,
        avatar_url: null,
        bio: null,
        created_at: null,
      };
      setProfile(row);
      setName(row.display_name ?? displayName);
      setBio(row.bio ?? '');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [ready, user, displayName]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProfile(), 0);
    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user) return;
    setError(null);
    setNotice(null);
    setUploading(true);
    try {
      const url = await uploadAvatar(file);
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error: dbError } = await supabase
        .from('profiles')
        .update({ avatar_url: url })
        .eq('id', user.id);
      if (dbError) throw dbError;
      setProfile((previous) => (previous ? { ...previous, avatar_url: url } : previous));
      await refresh();
      setNotice('Profile photo updated. Other users will see it in Messages and class chat.');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setUploading(false);
    }
  };

  const saveName = async () => {
    const clean = name.trim();
    if (!clean) {
      setError('Enter a display name.');
      return;
    }
    setSavingName(true);
    setError(null);
    setNotice(null);
    try {
      await updateDisplayName(clean);
      setProfile((previous) => (previous ? { ...previous, display_name: clean } : previous));
      setNotice('Display name saved.');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSavingName(false);
    }
  };

  const saveBio = async () => {
    if (!user) return;
    setSavingBio(true);
    setError(null);
    setNotice(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabase is not configured.');
      setSavingBio(false);
      return;
    }
    try {
      const { error: dbError } = await supabase
        .from('profiles')
        .update({ bio: bio.trim() })
        .eq('id', user.id);
      if (dbError) throw dbError;
      setProfile((previous) => (previous ? { ...previous, bio: bio.trim() } : previous));
      setNotice('Bio saved.');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSavingBio(false);
    }
  };

  if (!ready) return <LoadingState label="Loading your profile…" />;

  if (!supabaseEnabled || !user) {
    return (
      <div className="page-container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Profile</p>
            <h1 className="page-title">Your profile</h1>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <ImagePlus size={30} aria-hidden="true" />
          </span>
          <h2>Profile photos need a signed-in account</h2>
          <p>
            Connect Supabase and sign in to upload a photo, add a bio, and let other students see
            your account in Messages.
          </p>
          <div className="empty-actions">
            <Link href="/login" className="btn btn-primary">
              <LogIn size={17} aria-hidden="true" /> Sign in
            </Link>
            <Link href="/messages" className="btn btn-secondary">
              Messages
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const joined = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Unknown';

  return (
    <div className="page-container profile-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Profile</p>
          <h1 className="page-title">Your profile</h1>
          <p className="page-subtitle">
            Add a photo and a short bio. Your name and photo appear in Messages, class chat and the
            admin account list.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => void loadProfile()} disabled={loading}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </div>

      {error ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{error}</span>
          </div>
        </div>
      ) : null}
      {notice ? (
        <div className="banner banner-success" role="status">
          <Check size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{notice}</span>
          </div>
        </div>
      ) : null}

      {loading && !profile ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading profile…
        </div>
      ) : (
        <div className="profile-layout">
          <section className="card profile-card">
            <div className="profile-avatar-stage">
              <ProfileAvatar
                userId={user.id}
                displayName={profile?.display_name ?? displayName}
                avatarUrl={profile?.avatar_url ?? avatarUrl}
                size={144}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm profile-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <ImagePlus size={16} aria-hidden="true" />
                {uploading ? 'Uploading…' : profile?.avatar_url ? 'Change photo' : 'Add photo'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handleFile}
                aria-label="Choose a profile photo"
              />
            </div>

            <h2 className="profile-name">{profile?.display_name ?? displayName}</h2>
            <p className="profile-email">{user.email ?? 'No email on file'}</p>
            <p className="profile-meta">Member since {joined}</p>
            {profile?.bio ? (
              <p className="profile-bio">{profile.bio}</p>
            ) : (
              <p className="profile-bio profile-bio-empty">
                No bio yet. Add a short line about yourself so classmates know what to call you.
              </p>
            )}
          </section>

          <section className="card profile-form-card" aria-label="Profile settings">
            <h3 className="profile-form-title">Edit profile</h3>

            <div className="form-field">
              <label htmlFor="profile-display-name">Display name</label>
              <div className="form-row">
                <input
                  id="profile-display-name"
                  className="input"
                  type="text"
                  value={name}
                  maxLength={40}
                  onChange={(event) => setName(event.target.value)}
                  disabled={savingName}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void saveName()}
                  disabled={savingName || name.trim() === (profile?.display_name ?? displayName)}
                >
                  {savingName ? 'Saving…' : 'Save name'}
                </button>
              </div>
              <p className="form-hint">Up to 40 characters. This is how others see you.</p>
            </div>

            <div className="form-field">
              <label htmlFor="profile-bio">Bio</label>
              <textarea
                id="profile-bio"
                className="written-textarea"
                rows={4}
                maxLength={300}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                disabled={savingBio}
                placeholder="e.g. ACCA FR student, studying consolidation and income tax."
              />
              <div className="form-row form-row-end">
                <span className="admin-counter">
                  {bio.trim().length} / 300 characters
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void saveBio()}
                  disabled={savingBio || bio.trim() === (profile?.bio ?? '')}
                >
                  {savingBio ? 'Saving…' : 'Save bio'}
                </button>
              </div>
            </div>

            <p className="fine-print">
              Photos are resized to 256 px and stored in your own folder. Only other signed-in users
              can see them in Messages.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
