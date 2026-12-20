'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import { formatDateTime } from '@/lib/attempts';
import { uiErrorMessage } from '@/lib/errors';
import { logAdminAction } from '@/lib/adminAudit';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useConfirm } from '@/app/admin/useConfirm';
import {
  STUDY_BUCKET,
  STUDY_MAX_UPLOAD_BYTES,
  studyBookPath,
  studyPaperCode,
  studyPaperName,
  type StudyBookRow,
  type StudyPaperId,
} from '@/lib/studyBooks';

const MAX_UPLOAD_MB = STUDY_MAX_UPLOAD_BYTES / (1024 * 1024);

function rawErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error ?? '');
}

function uploadErrorMessage(error: unknown): string {
  const raw = rawErrorMessage(error);
  if (/exceeded the maximum allowed size|payload too large|file size limit|\b413\b/i.test(raw)) {
    return `The upload failed because the PDF is larger than the ${MAX_UPLOAD_MB} MB limit. Use a smaller PDF and try again.`;
  }
  if (/mime type|invalid_mime_type/i.test(raw)) {
    return 'The upload failed because the file is not a PDF. Choose a PDF file and try again.';
  }
  if (/bucket not found/i.test(raw)) {
    return 'The private study-books bucket was not found. Run supabase/schema.sql in Supabase, then try again.';
  }
  return `The upload failed. ${uiErrorMessage(error)}`;
}

/** Admin control to upload, replace or remove one private study book PDF. */
export function StudyBookManager({ paper }: { paper: StudyPaperId }) {
  const { ready, supabaseEnabled, user, isAdmin } = useProgress();
  const [row, setRow] = useState<StudyBookRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<'upload' | 'remove' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [auditWarning, setAuditWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const canManage = ready && supabaseEnabled && Boolean(user) && isAdmin;
  const code = studyPaperCode(paper);
  const name = studyPaperName(paper);

  const loadBook = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase
      .from('study_books')
      .select('paper_id, file_path, original_name, updated_at')
      .eq('paper_id', paper)
      .maybeSingle();
    if (loadError) {
      setRow(null);
      setError(uiErrorMessage(loadError));
      setLoading(false);
      return;
    }
    setRow((data as StudyBookRow | null) ?? null);
    setLoading(false);
  }, [isAdmin, paper, user]);

  useEffect(() => {
    if (!canManage) return;
    const timer = window.setTimeout(() => {
      void loadBook();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [canManage, loadBook]);

  if (!isAdmin) return null;

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || busy) return;

    setError(null);
    setNotice(null);

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Choose a PDF file for the study book.');
      return;
    }
    if (file.size > STUDY_MAX_UPLOAD_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setError(
        `This PDF is ${sizeMb} MB. The upload limit is ${MAX_UPLOAD_MB} MB per file. Use a smaller PDF and try again.`,
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !user) {
      setError('Sign in with the admin account to upload a study book.');
      return;
    }

    setBusy('upload');
    try {
      const path = studyBookPath(paper);
      const { error: uploadError } = await supabase.storage
        .from(STUDY_BUCKET)
        .upload(path, file, { upsert: true, contentType: 'application/pdf' });
      if (uploadError) throw uploadError;

      const { data, error: rowError } = await supabase
        .from('study_books')
        .upsert(
          {
            paper_id: paper,
            file_path: path,
            original_name: file.name,
            updated_at: new Date().toISOString(),
            updated_by: user.id,
          },
          { onConflict: 'paper_id' },
        )
        .select('paper_id, file_path, original_name, updated_at')
        .single();
      if (rowError) throw rowError;

      setRow(data as StudyBookRow);
      setNotice(`${code} study book saved. Only admins can open the book pages.`);
      try {
        const auditError = await logAdminAction({
          action: 'study_book_upload',
          targetType: 'study_book',
          targetId: paper,
          targetLabel: (data as StudyBookRow)?.original_name ?? file.name,
          detail: {
            paper_id: paper,
            file_path: path,
            original_name: file.name,
          },
        });
        if (auditError) setAuditWarning(`Book saved, but audit log was not recorded: ${auditError}`);
      } catch {
        // logAdminAction already returns errors; this is defensive only.
      }
    } catch (caught) {
      setError(uploadErrorMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async () => {
    if (!row || busy) return;
    const ok = await confirm({
      id: `remove-study-book-${paper}`,
      title: `Remove the ${code} study book?`,
      message: `The PDF will be deleted from private storage and the Study Hub will show no book for ${code}.`,
      destructive: true,
      confirmLabel: 'Remove',
    });
    if (ok === null) return;

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Could not connect to Supabase. Check your internet connection and try again.');
      return;
    }

    setError(null);
    setNotice(null);
    setBusy('remove');
    try {
      const { error: storageError } = await supabase.storage
        .from(STUDY_BUCKET)
        .remove([row.file_path]);
      if (storageError) throw storageError;

      const { error: rowError } = await supabase
        .from('study_books')
        .delete()
        .eq('paper_id', paper);
      if (rowError) throw rowError;

      setRow(null);
      setNotice(`Removed the ${code} study book.`);
      try {
        const auditError = await logAdminAction({
          action: 'study_book_remove',
          targetType: 'study_book',
          targetId: paper,
          targetLabel: row.original_name ?? row.file_path,
          detail: { paper_id: paper, file_path: row.file_path, original_name: row.original_name },
        });
        if (auditError) setAuditWarning(`Book removed, but audit log was not recorded: ${auditError}`);
      } catch {
        // defensive
      }
    } catch (caught) {
      setError(`The study book could not be removed. ${uiErrorMessage(caught)}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="study-book-manager">
      {confirmDialog}
      <div className="study-book-manager-head">
        <span className="study-book-code">{code}</span>
        <div>
          <strong>{name}</strong>
          <span>Private PDF · admin only</span>
        </div>
      </div>

      {loading ? (
        <p className="study-book-muted">Checking the current file…</p>
      ) : row ? (
        <div className="study-book-current">
          <FileText size={18} aria-hidden="true" />
          <div>
            <strong>{row.original_name || `${code} study text.pdf`}</strong>
            <span>
              Uploaded {row.updated_at ? formatDateTime(row.updated_at) : 'date unknown'}
            </span>
          </div>
        </div>
      ) : (
        <p className="study-book-muted">No PDF uploaded yet.</p>
      )}

      <div className="study-book-actions">
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => void handleFileChange(event)}
          disabled={busy !== null || loading}
          aria-label={`Choose ${code} study book PDF`}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy !== null || loading}
        >
          <Upload size={15} aria-hidden="true" />
          {busy === 'upload' ? 'Uploading…' : row ? 'Replace PDF' : 'Upload PDF'}
        </button>
        {row ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm admin-danger"
            onClick={() => void handleRemove()}
            disabled={busy !== null}
          >
            <Trash2 size={15} aria-hidden="true" />
            {busy === 'remove' ? 'Removing…' : 'Remove'}
          </button>
        ) : null}
      </div>

      <p className="study-book-hint">
        PDF only. Maximum {MAX_UPLOAD_MB} MB. The file goes to the private bucket, not the public
        website.
      </p>

      {auditWarning ? (
        <p className="study-book-msg study-book-msg-warn" role="status">
          {auditWarning}
        </p>
      ) : null}
      {error ? (
        <p className="study-book-msg study-book-msg-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="study-book-msg study-book-msg-ok" role="status">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
