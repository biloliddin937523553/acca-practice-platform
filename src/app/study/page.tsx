'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, BookOpen, Lock } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { PaperTabs } from '@/components/PaperTabs';
import { useProgress } from '@/components/ProgressProvider';
import { StudyBookManager } from '@/components/StudyBookManager';
import { frStudyChapters } from '@/data/study/frChapters';
import { getDefaultPaper, getPaperById } from '@/lib/questions';
import { printedPageLabel } from '@/lib/studyBooks';
import './study.css';

function StudyHubContent() {
  const { ready, supabaseEnabled, user, isAdmin } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();
  const isTx = paper.id === 'TX-UK';

  if (!ready) return <LoadingState label="Loading Study Hub…" />;

  return (
    <div>
      <PaperTabs currentPaperId={paper.id} basePath="/study" />

      <div className="page-head">
        <div>
          <p className="eyebrow">Study Hub · {paper.code}</p>
          <h1 className="page-title">Study Hub</h1>
          <p className="page-subtitle">
            {paper.code} study text chapters in one place. Open a chapter to read it, then go
            straight to practice when you are ready.
          </p>
        </div>
        <Link href={`/practice?paper=${paper.id}`} className="btn btn-secondary">
          <BookOpen size={17} aria-hidden="true" /> Practice {paper.code}
        </Link>
      </div>

      {isTx ? (
        <>
          <div className="card empty-state study-empty">
            <span className="empty-icon">
              <BookOpen size={30} aria-hidden="true" />
            </span>
            <h2>TX study book is not added yet</h2>
            <p>
              The Study Hub is ready for Taxation – United Kingdom. No TX study text PDF has been
              uploaded yet.
            </p>
            {!isAdmin ? (
              <p className="admin-help-text">
                The book pages are private to the admin. When the TX book is added, only the
                admin account can open it.
              </p>
            ) : null}
          </div>

          {isAdmin && supabaseEnabled && user ? (
            <section className="card admin-section study-admin-upload" aria-label="Upload TX study book">
              <h3>Admin: add the TX study book</h3>
              <p>
                Upload the TX PDF here or in the Admin area. It is stored privately and only
                admins can open the book pages.
              </p>
              <StudyBookManager paper="tx" />
            </section>
          ) : null}
        </>
      ) : (
        <>
          {!isAdmin ? (
            <div className="study-private-note">
              <Lock size={18} aria-hidden="true" />
              <span>
                <strong>The book pages are private to the admin.</strong> You can see the chapter
                list below, but only the admin account can open the book pages.
                {supabaseEnabled && !user
                  ? ' Sign in with the admin account to read the book.'
                  : ''}
              </span>
            </div>
          ) : null}

          <div className="topic-grid">
            {frStudyChapters.map((chapter) => (
              <Link
                key={chapter.number}
                href={`/study/fr/${chapter.number}`}
                className="card topic-card topic-card-paper study-chapter-card"
              >
                <div className="topic-card-top">
                  <span className="study-chapter-number">Chapter {chapter.number}</span>
                  <span className="chip chip-soft">{printedPageLabel(chapter)}</span>
                </div>
                <h2>{chapter.title}</h2>
                <p className="study-chapter-label">FR study text · chapter {chapter.number}</p>
                <div className="topic-card-foot">
                  <div className="topic-card-stats">
                    <span>
                      Starts on printed page <strong>{chapter.printedStart}</strong>
                    </span>
                  </div>
                  <span className="topic-card-cta">
                    Open <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="card info-strip">
            <div className="info-strip-icon">
              <Lock size={20} aria-hidden="true" />
            </div>
            <div>
              <h3>About the FR study text</h3>
              <p>
                The chapter list follows the Kaplan ACCA FR Study Text 2026-27. The PDF is the
                owner&apos;s private copy and is not part of the public website files. Only the
                admin account can open the book pages.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Study Hub…" />}>
      <StudyHubContent />
    </Suspense>
  );
}
