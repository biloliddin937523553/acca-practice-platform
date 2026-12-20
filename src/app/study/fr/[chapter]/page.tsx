'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { frStudyChapters } from '@/data/study/frChapters';
import { uiErrorMessage } from '@/lib/errors';
import { getSupabaseClient } from '@/lib/supabase/client';
import {
  printedPageLabel,
  STUDY_BUCKET,
  STUDY_SIGNED_URL_SECONDS,
  studyPdfPage,
} from '@/lib/studyBooks';
import '../../study.css';

type ReaderState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

export default function FrStudyChapterPage() {
  const params = useParams<{ chapter: string }>();
  const { ready, supabaseEnabled, user, isAdmin } = useProgress();
  const rawChapter = Array.isArray(params?.chapter) ? params.chapter[0] : params?.chapter;
  const chapterNumber = Number(rawChapter);
  const chapter = frStudyChapters.find((item) => item.number === chapterNumber);
  const chapterIndex = chapter
    ? frStudyChapters.findIndex((item) => item.number === chapter.number)
    : -1;
  const previousChapter = chapterIndex > 0 ? frStudyChapters[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < frStudyChapters.length - 1
      ? frStudyChapters[chapterIndex + 1]
      : null;

  const [state, setState] = useState<ReaderState>('idle');
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRead = ready && supabaseEnabled && Boolean(user) && isAdmin && Boolean(chapter);

  useEffect(() => {
    if (!canRead || !chapter) return;
    let cancelled = false;
    const loadBook = async () => {
      setState('loading');
      setError(null);
      setSignedUrl(null);

      const supabase = getSupabaseClient();
      if (!supabase) {
        if (!cancelled) {
          setError('Supabase is not configured, so the private book cannot be opened.');
          setState('error');
        }
        return;
      }

      const { data: book, error: bookError } = await supabase
        .from('study_books')
        .select('file_path')
        .eq('paper_id', 'fr')
        .maybeSingle();
      if (cancelled) return;
      if (bookError) {
        setError(uiErrorMessage(bookError));
        setState('error');
        return;
      }
      if (!book) {
        setState('empty');
        return;
      }

      const { data: signed, error: signError } = await supabase.storage
        .from(STUDY_BUCKET)
        .createSignedUrl(book.file_path as string, STUDY_SIGNED_URL_SECONDS);
      if (cancelled) return;
      if (signError || !signed?.signedUrl) {
        setError(
          signError
            ? uiErrorMessage(signError)
            : 'The private book link could not be created. Try again.',
        );
        setState('error');
        return;
      }

      setSignedUrl(signed.signedUrl);
      setState('ready');
    };

    const timer = window.setTimeout(() => {
      void loadBook();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [canRead, chapter]);

  if (!ready) return <LoadingState label="Loading chapter…" />;

  if (!chapter) {
    return (
      <div>
        <div className="page-head">
          <div>
            <p className="eyebrow">Study Hub · FR</p>
            <h1 className="page-title">Chapter not found</h1>
            <p className="page-subtitle">
              The FR study text has chapters 1 to {frStudyChapters.length}.
            </p>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <BookOpen size={30} aria-hidden="true" />
          </span>
          <h2>That chapter number does not exist</h2>
          <p>Go back to the chapter list and choose a chapter from 1 to {frStudyChapters.length}.</p>
          <div className="empty-actions">
            <Link href="/study?paper=FR" className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to chapter list
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pdfPage = studyPdfPage(chapter.printedStart);
  const iframeSrc = signedUrl ? `${signedUrl}#page=${pdfPage}` : null;

  return (
    <div>
      <div className="study-reader-top">
        <Link href="/study?paper=FR" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" /> Back to chapter list
        </Link>
        <span className="chip chip-soft">
          <BookOpen size={14} aria-hidden="true" /> FR study text
        </span>
      </div>

      <div className="page-head">
        <div>
          <p className="eyebrow">Study Hub · FR · Chapter {chapter.number}</p>
          <h1 className="page-title">{chapter.title}</h1>
          <p className="page-subtitle">
            {printedPageLabel(chapter)} · opens at PDF page {pdfPage}. Use Previous and Next
            chapter to move through the book.
          </p>
        </div>
      </div>

      {!isAdmin ? (
        <div className="card empty-state study-reader-empty">
          <span className="empty-icon empty-icon-warn">
            <Lock size={30} aria-hidden="true" />
          </span>
          <h2>The book pages are private to the admin</h2>
          <p>
            You can see the chapter list, but only the admin account can open the study text
            pages. Ask the class admin if you need access.
          </p>
          {!supabaseEnabled || !user ? (
            <p className="admin-help-text">
              Sign in with the admin account to read the book. Study books need Supabase
              accounts.
            </p>
          ) : null}
          <div className="study-reader-actions">
            <Link href="/study?paper=FR" className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to chapter list
            </Link>
          </div>
        </div>
      ) : state === 'loading' || state === 'idle' ? (
        <div className="card study-reader-card">
          <LoadingState label="Opening your private study book…" />
        </div>
      ) : state === 'empty' ? (
        <div className="card empty-state study-reader-empty">
          <span className="empty-icon">
            <BookOpen size={30} aria-hidden="true" />
          </span>
          <h2>No FR study book is uploaded yet</h2>
          <p>
            The chapter list is ready, but the private PDF has not been uploaded. Upload it in
            the Admin area under Study books.
          </p>
          <div className="study-reader-actions">
            <Link href="/admin" className="btn btn-primary">
              Open Admin area
            </Link>
            <Link href="/study?paper=FR" className="btn btn-secondary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to chapter list
            </Link>
          </div>
        </div>
      ) : state === 'error' || !iframeSrc ? (
        <div className="card empty-state study-reader-empty">
          <span className="empty-icon empty-icon-warn">
            <ShieldAlert size={30} aria-hidden="true" />
          </span>
          <h2>The study book could not be opened</h2>
          <p>{error ?? 'The private book link could not be created. Try again.'}</p>
          <p className="admin-help-text">
            If you have not run the latest supabase/schema.sql yet, run it in Supabase, then try
            again.
          </p>
          <div className="study-reader-actions">
            <Link href="/admin" className="btn btn-secondary">
              Open Admin area
            </Link>
            <Link href="/study?paper=FR" className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to chapter list
            </Link>
          </div>
        </div>
      ) : (
        <div className="card study-reader-card">
          <iframe
            key={`${chapter.number}-${iframeSrc}`}
            className="study-reader-frame"
            src={iframeSrc}
            title={`FR study text chapter ${chapter.number}: ${chapter.title}`}
          />
          <p className="study-reader-note">
            Only your admin account can open this book. The private link lasts 10 minutes; reload
            the page if the PDF does not load. Do not share the link.
          </p>
        </div>
      )}

      <div className="study-reader-bottom">
        <div className="study-chapter-nav">
          {previousChapter ? (
            <Link
              href={`/study/fr/${previousChapter.number}`}
              className="btn btn-secondary btn-sm"
            >
              <ArrowLeft size={16} aria-hidden="true" /> Previous chapter: {previousChapter.number}.{' '}
              {previousChapter.title}
            </Link>
          ) : (
            <span className="btn btn-secondary btn-sm" aria-disabled="true">
              <ArrowLeft size={16} aria-hidden="true" /> First chapter
            </span>
          )}
          {nextChapter ? (
            <Link href={`/study/fr/${nextChapter.number}`} className="btn btn-secondary btn-sm">
              Next chapter: {nextChapter.number}. {nextChapter.title}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <span className="btn btn-secondary btn-sm" aria-disabled="true">
              Last chapter <ArrowRight size={16} aria-hidden="true" />
            </span>
          )}
        </div>
        <Link href="/study?paper=FR" className="link-more">
          <ArrowLeft size={15} aria-hidden="true" /> All chapters
        </Link>
      </div>
    </div>
  );
}
