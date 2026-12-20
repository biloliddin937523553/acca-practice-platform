'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  Save,
  Trash2,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { StudyNoteBlocks } from '@/components/study/StudyNotes';
import {
  useStudyData,
  type Confidence,
} from '@/components/StudyDataProvider';
import {
  chapterLabel,
  chapterListHref,
  findSection,
  getFlatSections,
  sectionReaderHref,
  STUDY_PAPERS,
  studyQuestionPaperId,
  type StudyPaperId,
} from '@/data/study';
import type { FlatSection } from '@/data/study';

const CONFIDENCE_OPTIONS: { value: Confidence; label: string; hint: string }[] = [
  { value: 'high', label: 'High', hint: 'I understand this well' },
  { value: 'medium', label: 'Medium', hint: 'I need more practice' },
  { value: 'low', label: 'Low', hint: 'I need to review this again' },
];

function formatDayTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Section reader for FR and TX notes. Route: /study/{paper}/section/{sectionId}. */
export function StudySectionReader({
  paper,
  rawSectionId,
}: {
  paper: StudyPaperId;
  rawSectionId: string;
}) {
  const router = useRouter();
  const { ready: progressReady } = useProgress();
  const { ready: studyReady } = useStudyData();

  let sectionId = rawSectionId;
  try {
    sectionId = decodeURIComponent(rawSectionId);
  } catch {
    sectionId = rawSectionId;
  }

  const flat = findSection(paper, sectionId);

  if (!progressReady || !studyReady) return <LoadingState label="Loading section…" />;

  if (!flat) {
    const paperInfo = STUDY_PAPERS[paper];
    return (
      <div>
        <div className="page-head">
          <div>
            <p className="eyebrow">Study Hub · {paperInfo.code}</p>
            <h1 className="page-title">Section not found</h1>
            <p className="page-subtitle">
              This section does not exist in the {paperInfo.code} notes.
            </p>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <BookOpen size={30} aria-hidden="true" />
          </span>
          <h2>That section is not in the Study Hub</h2>
          <p>Go back to the chapter list and pick a section from the table of contents.</p>
          <div className="empty-actions">
            <Link href={chapterListHref(paper)} className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to chapters
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SectionView
      key={`${paper}:${flat.section.id}`}
      paper={paper}
      flat={flat}
      onBack={() => router.back()}
      onForward={() => router.forward()}
    />
  );
}

/** Small wrapper so this file does not import the whole Progress context twice. */
function SectionView({
  paper,
  flat,
  onBack,
  onForward,
}: {
  paper: StudyPaperId;
  flat: FlatSection;
  onBack: () => void;
  onForward: () => void;
}) {
  const { chapter, section } = flat;
  const paperInfo = STUDY_PAPERS[paper];
  const questionPaperId = studyQuestionPaperId(paper);

  const {
    progress,
    notes,
    bookmarks,
    highlights,
    progressKey,
    setConfidence,
    markRead,
    saveNote,
    toggleBookmark,
    addHighlight,
    removeHighlight,
  } = useStudyData();

  const flatSections = useMemo(() => getFlatSections(paper), [paper]);
  const index = flatSections.findIndex((item) => item.section.id === section.id);
  const previous = index > 0 ? flatSections[index - 1] : null;
  const next = index >= 0 && index < flatSections.length - 1 ? flatSections[index + 1] : null;

  const key = progressKey(paper, section.id);
  const entry = progress[key];
  const confidence = entry?.confidence ?? null;
  const readAt = entry?.readAt ?? null;
  const savedNote = notes[key]?.body ?? '';
  const noteUpdatedAt = notes[key]?.updatedAt ?? null;
  const isBookmarked = bookmarks.some(
    (item) => item.paper === paper && item.sectionId === section.id,
  );
  const sectionHighlights = highlights.filter(
    (item) => item.paper === paper && item.sectionId === section.id,
  );
  const highlightQuotes = sectionHighlights.map((item) => item.quote);

  const [draft, setDraft] = useState(savedNote);
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [pendingQuote, setPendingQuote] = useState<string | null>(null);
  const [highlightNotice, setHighlightNotice] = useState<string | null>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'reconcile-study-recent-v1',
        JSON.stringify({ paper, sectionId: section.id, title: `${section.id} ${section.title}` }),
      );
      window.dispatchEvent(new Event('study-recent-change'));
    } catch {
      // Local storage can be blocked; the "Continue studying" link is optional.
    }
  }, [paper, section.id, section.title]);

  useEffect(() => {
    if (!window.location.hash) return;
    const target = decodeURIComponent(window.location.hash.slice(1));
    const timer = window.setTimeout(() => {
      const element = document.getElementById(target);
      if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  const handleConfidence = (value: Confidence) => {
    void setConfidence(paper, section.id, value);
  };

  const handleBackToChapter = chapterListHref(paper, chapter.number);

  const handleArticleMouseUp = (event: MouseEvent<HTMLElement>) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    const quote = selection.toString().replace(/\s+/g, ' ').trim();
    if (quote.length < 8 || quote.length > 600) {
      setPendingQuote(null);
      return;
    }
    const anchor = selection.anchorNode;
    if (anchor && articleRef.current && !articleRef.current.contains(anchor)) return;
    setHighlightNotice(null);
    setPendingQuote(quote);
    void event;
  };

  const handleAddHighlight = () => {
    if (!pendingQuote) return;
    void addHighlight(paper, section.id, pendingQuote);
    setPendingQuote(null);
    setHighlightNotice('Highlight saved.');
    const selection = window.getSelection();
    selection?.removeAllRanges();
  };

  const handleSaveNote = async () => {
    setSavingNote(true);
    setNoteStatus(null);
    try {
      await saveNote(paper, section.id, draft);
      setNoteStatus(draft.trim() ? 'Note saved.' : 'Note removed.');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div>
      <div className="study-reader-top">
        <Link href={handleBackToChapter} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" /> Back to chapters
        </Link>
        <div className="study-reader-top-right">
          <span className="chip chip-soft">
            <BookOpen size={14} aria-hidden="true" /> {paperInfo.code} revision notes
          </span>
          <div className="study-history-arrows" role="group" aria-label="Reading history">
            <button
              type="button"
              className="icon-btn"
              onClick={onBack}
              aria-label="Back to the previous page"
              title="Back"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onForward}
              aria-label="Forward to the next page"
              title="Forward"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <nav className="study-breadcrumb" aria-label="Breadcrumb">
        <Link href={`/study?paper=${questionPaperId}`}>Study Hub</Link>
        <span aria-hidden="true">/</span>
        <Link href={handleBackToChapter}>
          Chapter {chapter.number}: {chapter.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{section.id}</span>
      </nav>

      <div className="study-reader-layout">
        <article
          className="card study-section-card"
          onMouseUp={handleArticleMouseUp}
          aria-label={`${section.id} ${section.title}`}
        >
          <p className="eyebrow">
            {paperInfo.code} · {chapterLabel(chapter)}
          </p>
          <h1 className="study-section-title" id={section.id}>
            <span className="study-section-number">{section.id}</span> {section.title}
          </h1>

          <div ref={articleRef}>
            {section.subsections.map((subsection) => (
              <section
                key={subsection.id}
                className="study-subsection"
                id={subsection.id}
                aria-label={`${subsection.id} ${subsection.title}`}
              >
                <h2 className="study-subsection-title">
                  <span className="study-subsection-number">{subsection.id}</span>{' '}
                  {subsection.title}
                </h2>
                <StudyNoteBlocks blocks={subsection.blocks} highlights={highlightQuotes} />
              </section>
            ))}
          </div>

          <p className="study-select-hint">
            <Highlighter size={14} aria-hidden="true" /> Select any text in the notes to save a
            highlight.
          </p>

          {pendingQuote ? (
            <div className="study-highlight-bar" role="status">
              <div>
                <strong>Save this highlight?</strong>
                <span>&ldquo;{pendingQuote}&rdquo;</span>
              </div>
              <div className="study-highlight-bar-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={handleAddHighlight}>
                  <Highlighter size={15} aria-hidden="true" /> Highlight
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPendingQuote(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : null}
          {highlightNotice ? (
            <p className="study-note-status" role="status">
              {highlightNotice}
            </p>
          ) : null}

          {sectionHighlights.length > 0 ? (
            <div className="study-highlight-list">
              <h3>Your highlights in this section</h3>
              <ul>
                {sectionHighlights.map((item) => (
                  <li key={item.id}>
                    <span>&ldquo;{item.quote}&rdquo;</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void removeHighlight(item.id)}
                      aria-label="Remove highlight"
                    >
                      <Trash2 size={14} aria-hidden="true" /> Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>

        <aside className="study-reader-aside" aria-label="Section tools">
          <div className="card study-confidence-card">
            <h2>Rate your confidence</h2>
            <p className="study-aside-sub">How do you feel about this section?</p>
            <div className="study-confidence-options">
              {CONFIDENCE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`study-confidence-btn confidence-${option.value} ${
                    confidence === option.value ? 'is-active' : ''
                  }`}
                  aria-pressed={confidence === option.value}
                  onClick={() => handleConfidence(option.value)}
                  title={option.hint}
                >
                  <span>{option.label}</span>
                  {confidence === option.value ? <Check size={15} aria-hidden="true" /> : null}
                </button>
              ))}
            </div>
            {confidence ? (
              <p className="study-aside-note">Your rating: {confidence}.</p>
            ) : (
              <p className="study-aside-note">Pick a rating to mark this section as read.</p>
            )}

            <dl className="study-aside-meta">
              <div>
                <dt>Category</dt>
                <dd>{chapter.title}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  {readAt ? (
                    <span className="study-read-badge">
                      <CheckCircle2 size={14} aria-hidden="true" /> Read
                    </span>
                  ) : (
                    'Not marked as read'
                  )}
                </dd>
              </div>
            </dl>

            {next ? (
              <Link
                href={sectionReaderHref(paper, next.section.id)}
                className="btn btn-primary study-continue-btn"
                onClick={() => void markRead(paper, section.id)}
              >
                Continue <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={handleBackToChapter}
                className="btn btn-primary study-continue-btn"
                onClick={() => void markRead(paper, section.id)}
              >
                Finish paper <Check size={16} aria-hidden="true" />
              </Link>
            )}
            <p className="study-aside-note">
              Next: {next ? `${next.section.id} ${next.section.title}` : 'end of the notes'}
            </p>

            <button
              type="button"
              className={`btn btn-secondary study-bookmark-btn ${isBookmarked ? 'is-active' : ''}`}
              aria-pressed={isBookmarked}
              onClick={() => void toggleBookmark(paper, section.id)}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck size={16} aria-hidden="true" /> Bookmarked
                </>
              ) : (
                <>
                  <Bookmark size={16} aria-hidden="true" /> Bookmark this section
                </>
              )}
            </button>
          </div>

          <div className="card study-note-card">
            <h2>My private note</h2>
            <p className="study-aside-sub">
              Only you can see this note. It is saved to your account when you are signed in.
            </p>
            <label className="sr-only" htmlFor="study-section-note">
              Private note for this section
            </label>
            <textarea
              id="study-section-note"
              className="input study-note-input"
              rows={6}
              value={draft}
              maxLength={4000}
              placeholder="Write your own summary, a question for your tutor, or a reminder for revision…"
              onChange={(event) => {
                setDraft(event.target.value);
                setNoteStatus(null);
              }}
            />
            <div className="study-note-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void handleSaveNote()}
                disabled={savingNote}
              >
                <Save size={15} aria-hidden="true" /> {savingNote ? 'Saving…' : 'Save note'}
              </button>
              {noteUpdatedAt ? (
                <span className="study-aside-note">Saved {formatDayTime(noteUpdatedAt)}</span>
              ) : null}
            </div>
            {noteStatus ? (
              <p className="study-note-status" role="status">
                {noteStatus}
              </p>
            ) : null}
          </div>
        </aside>
      </div>

      <div className="study-reader-bottom">
        <div className="study-chapter-nav">
          {previous ? (
            <Link
              href={sectionReaderHref(paper, previous.section.id)}
              className="btn btn-secondary btn-sm"
            >
              <ArrowLeft size={16} aria-hidden="true" /> Previous: {previous.section.id}{' '}
              {previous.section.title}
            </Link>
          ) : (
            <span className="btn btn-secondary btn-sm" aria-disabled="true">
              <ArrowLeft size={16} aria-hidden="true" /> First section
            </span>
          )}
          {next ? (
            <Link
              href={sectionReaderHref(paper, next.section.id)}
              className="btn btn-secondary btn-sm"
              onClick={() => void markRead(paper, section.id)}
            >
              Next: {next.section.id} {next.section.title}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <span className="btn btn-secondary btn-sm" aria-disabled="true">
              Last section <ArrowRight size={16} aria-hidden="true" />
            </span>
          )}
        </div>
        <Link href={handleBackToChapter} className="link-more">
          <ArrowLeft size={15} aria-hidden="true" /> All chapters
        </Link>
      </div>
    </div>
  );
}
