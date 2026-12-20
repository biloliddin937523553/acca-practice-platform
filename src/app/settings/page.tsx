'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Image as ImageIcon, Upload } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { uploadAvatar, uiErrorMessage } from '@/lib/messaging';

export default function SettingsPage() {
  const {
    ready,
    supabaseEnabled,
    user,
    displayName,
    email,
    avatarUrl,
    updateAvatarUrl: setAvatarUrl,
  } = useProgress();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!ready) return <LoadingState label="Loading settings…" />;

  if (!supabaseEnabled || !user) {
    return (
      <div className="settings-page">
        <div className="settings-header">
          <Link href="/" className="settings-back">
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <h1>Settings</h1>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <Upload size={30} aria-hidden="true" />
          </span>
          <h2>Settings need Supabase accounts</h2>
          <p>Sign in to manage your profile and upload a photo.</p>
        </div>
      </div>
    );
  }

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be under 2 MB.');
      return;
    }

    setUploading(true);
    setError(null);
    setNotice(null);

    try {
      const publicUrl = await uploadAvatar(file);
      await setAvatarUrl(publicUrl);
      setNotice('Profile photo updated.');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <Link href="/" className="settings-back">
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <h1>Settings</h1>
      </div>

      {error ? (
        <div className="banner banner-error" role="alert">
          <span className="banner-body">{error}</span>
        </div>
      ) : null}

      {notice ? (
        <div className="banner banner-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span className="banner-body">{notice}</span>
        </div>
      ) : null}

      <div className="settings-grid">
        <section className="card settings-profile-card">
          <div className="settings-card-head">
            <h2>Profile</h2>
            <p>Manage your display name and profile photo.</p>
          </div>

          <div className="avatar-upload-section">
            <label className="avatar-picker" aria-label="Profile photo">
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Profile photo" width={64} height={64} unoptimized />
              ) : (
                <ImageIcon size={64} aria-hidden="true" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={uploading}
                className="sr-only"
              />
              <span className="avatar-upload-label">
                {uploading ? 'Uploading…' : 'Change photo'}
              </span>
            </label>
            <p className="avatar-hint">
              Your profile photo is visible to everyone you chat with. Max 2 MB, images only.
            </p>
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label>Name</label>
              <span className="profile-field-value">{displayName}</span>
            </div>
            <div className="profile-field">
              <label>Email</label>
              <span className="profile-field-value">{email ?? 'No email on file'}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
