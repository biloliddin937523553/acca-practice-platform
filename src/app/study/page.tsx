'use client';

import Link from 'next/link';
import { Suspense, useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  Brain,
  CheckCircle2,
  ChevronRight,
  Filter,
  Highlighter,
  ListChecks,
  NotebookPen,
  Search,
  Trash2,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { PaperTabs } from '@/components/PaperTabs';
import { useProgress } from '@/components/ProgressProvider';
import { useStudyData } from '@/components/StudyDataProvider';
import { StudyFlashcards } from '@/components/study/StudyFlashcards';
import {
  chapterFlashcards,
  chapterLabel,
  chapterSectionsCount,
  getStudyChapters,
  searchStudy,
  sectionReaderHref,
  sectionText,
  STUDY_PAPERS,
  subsectionText,
  type StudyChapter,
  type StudyPaperId,
  type StudySearchResult,
  type StudySection,
  type StudySubSection,
} from '@/data/study';
import { getDefaultPaper, getPaperById, getQuestionsForTopic } from '@/lib/questions';
import './study.css';

type HubView = 'chapters' | 'flashcards' | 'quizzes' | 'search';
type HubTab = 'toc' | 'notes' | 'bookmarks' | 'highlights';

const VIEWS: { id: HubView; label: string; icon: typeof BookOpen }[] = [
  { id: 'chapters', label: 'Chapters', icon: BookOpen },
  { id: 'flashcards', label: 'Flashcards', icon: Brain },
  { id: 'quizzes', label: 'Quizzes', icon: ListChecks },
  { id: 'search', label: 'Search', icon: Search },
];

const TABS: { id: HubTab; label: string }[] = [
  { id: 'toc', label: 'Table of Contents' },
  { id: 'notes', label: 'Notes' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'highlights', label: 'Highlights' },
];

const RECENT_KEY = 'reconcile-study-recent-v1';

function formatShort(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function matchesTerms(haystack: string, terms: string[]): boolean {
  if (terms.length === 0) return true;
  const lower = haystack.toLowerCase();
  return terms.every((term) => lower.includes(term));
}

/** Filters the sections and sub-sections inside one chapter for the TOC filter box. */
function filterChapterSections(
  chapter: StudyChapter,
  filter: string,
): { section: StudySection; subsections: StudySubSection[] }[] {
  const terms = filter.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return chapter.sections.map((section) => ({
      section,
      subsections: section.subsections,
    }));
  }
  if (matchesTerms(chapter.title, terms)) {
    return chapter.sections.map((section) => ({
      section,
      subsections: section.subsections,
    }));
  }
  const result: { section: StudySection; subsections: StudySubSection[] }[] = [];
  for (const section of chapter.sections) {
    const sectionMatches = matchesTerms(
      `${section.id} ${section.title} ${sectionText(section)}`,
      terms,
    );
    if (sectionMatches) {
      result.push({ section, subsections: section.subsections });
      continue;
    }
    const subsections = section.subsections.filter((subsection) =>
      matchesTerms(`${subsection.id} ${subsection.title} ${subsectionText(subsection)}`, terms),
    );
    if (subsections.length > 0) result.push({ section, subsections });
  }
  return result;
}

function usePracticeInfo(questionPaperId: 'FR' | 'TX-UK') {
  const questionPaper = getPaperById(questionPaperId);
  return (chapter: StudyChapter): { href: string; count: number; topicTitle: string } | null => {
    if (!questionPaper || !chapter.practiceTopicId) return null;
    const topic = questionPaper.topics.find((item) => item.id === chapter.practiceTopicId);
    if (!topic) return null;
    const topicQuestions = getQuestionsForTopic(questionPaper, topic.id);
    const matched = chapter.code
      ? topicQuestions.filter((question) => question.chapterId === chapter.code)
      : topicQuestions;
    if (matched.length === 0) return null;
    return { href: `/practice/${topic.id}`, count: matched.length, topicTitle: topic.title };
  };
}

function useRecentRaw(): string | null {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('storage', onChange);
      window.addEventListener('study-recent-change', onChange);
      return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener('study-recent-change', onChange);
      };
    },
    () => {
      try {
        return window.localStorage.getItem(RECENT_KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

type Publisher = 'original' | 'kaplan' | 'bpp';

function publisherFor(value: string | null | undefined): Publisher {
  switch (value) {
    case 'kaplan':
      return 'kaplan';
    case 'bpp':
      return 'bpp';
    default:
      return 'original';
  }
}

function studyPaperId(questionPaperId: 'FR' | 'TX-UK', publisher: Publisher): StudyPaperId {
  if (questionPaperId === 'TX-UK') {
    return publisher === 'kaplan' ? 'kaplan-tx' : publisher === 'bpp' ? 'bpp-tx' : 'tx';
  }
  return publisher === 'kaplan' ? 'kaplan-fr' : publisher === 'bpp' ? 'bpp-fr' : 'fr';
}

function StudyHub({ paperId, publisher }: { paperId: 'FR' | 'TX-UK'; publisher: Publisher }) {
  const searchParams = useSearchParams();
  const { isAdmin } = useProgress();
  const study = useStudyData();
  const {
    ready: studyReady,
    progress: studyProgress,
    notes: studyNotes,
    bookmarks: studyBookmarks,
    highlights: studyHighlights,
    progressKey,
  } = study;

  const paper: StudyPaperId = studyPaperId(paperId, publisher);
  const paperInfo = STUDY_PAPERS[paper];
  const chapters = useMemo(() => getStudyChapters(paper), [paper]);
  const practiceInfo = usePracticeInfo(paperId);

  const rawView = searchParams?.get('view');
  const rawTab = searchParams?.get('tab');
  const rawChapter = Number(searchParams?.get('chapter') ?? '');
  const rawQuery = searchParams?.get('q') ?? '';
  const initialView: HubView =
    rawView === 'flashcards' || rawView === 'quizzes' || rawView === 'search' ? rawView : 'chapters';
  const initialTab: HubTab =
    rawTab === 'notes' || rawTab === 'bookmarks' || rawTab === 'highlights' ? rawTab : 'toc';
  const initialChapter =
    Number.isFinite(rawChapter) && rawChapter > 0 && chapters.some((c) => c.number === rawChapter)
      ? rawChapter
      : null;

  const [view, setView] = useState<HubView>(initialView);
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [filter, setFilter] = useState('');
  const [searchInput, setSearchInput] = useState(initialView === 'search' ? rawQuery : '');
  const [openChapters, setOpenChapters] = useState<Set<number>>(
    () => new Set(initialChapter ? [initialChapter] : []),
  );

  const filterTerms = filter.toLowerCase().split(/\s+/).filter(Boolean);

  const visibleChapters = useMemo(() => {
    if (filterTerms.length === 0) {
      return chapters.map((chapter) => ({
        chapter,
        sections: chapter.sections.map((section) => ({
          section,
          subsections: section.subsections,
        })),
      }));
    }
    return chapters
      .map((chapter) => ({ chapter, sections: filterChapterSections(chapter, filter) }))
      .filter((item) => item.sections.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters, filter]);

  const searchResults = useMemo<StudySearchResult[]>(() => {
    if (view !== 'search') return [];
    const query = searchInput.trim();
    if (query.length < 2) return [];
    return searchStudy(query).slice(0, 80);
  }, [searchInput, view]);

  const filtered = filterTerms.length > 0;

  const toggleChapter = (chapterNumber: number) => {
    setOpenChapters((current) => {
      const next = new Set(current);
      if (next.has(chapterNumber)) next.delete(chapterNumber);
      else next.add(chapterNumber);
      return next;
    });
  };

  const expandAll = () => setOpenChapters(new Set(visibleChapters.map((item) => item.chapter.number)));
  const collapseAll = () => setOpenChapters(new Set());

  const isChapterOpen = (chapter: StudyChapter) => filtered || openChapters.has(chapter.number);

  const flatOrder = useMemo(() => {
    const order: { sectionId: string; chapter: StudyChapter; section: StudySection }[] = [];
    for (const chapter of chapters) {
      for (const section of chapter.sections) order.push({ sectionId: section.id, chapter, section });
    }
    return order;
  }, [chapters]);

  const readCount = chapters.reduce((total, chapter) => {
    return (
      total +
      chapter.sections.filter((section) => Boolean(studyProgress[progressKey(paper, section.id)]?.readAt))
        .length
    );
  }, 0);
  const totalSectionsCount = flatOrder.length;

  const notesForPaper = useMemo(() => {
    if (!studyReady) return [];
    return flatOrder
      .map((item) => {
        const note = studyNotes[progressKey(paper, item.sectionId)];
        return note ? { ...item, note } : null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [flatOrder, paper, progressKey, studyNotes, studyReady]);

  const bookmarksForPaper = useMemo(() => {
    if (!studyReady) return [];
    const byId = new Map(flatOrder.map((item) => [item.sectionId, item]));
    return studyBookmarks
      .filter((item) => item.paper === paper)
      .map((bookmark) => ({ bookmark, target: byId.get(bookmark.sectionId) ?? null }))
      .filter((item): item is { bookmark: (typeof studyBookmarks)[number]; target: NonNullable<typeof item.target> } => Boolean(item.target))
      .sort((a, b) => b.bookmark.createdAt.localeCompare(a.bookmark.createdAt));
  }, [flatOrder, paper, studyBookmarks, studyReady]);

  const highlightsForPaper = useMemo(() => {
    if (!studyReady) return [];
    const byId = new Map(flatOrder.map((item) => [item.sectionId, item]));
    return studyHighlights
      .filter((item) => item.paper === paper)
      .map((highlight) => ({ highlight, target: byId.get(highlight.sectionId) ?? null }))
      .filter((item): item is { highlight: (typeof studyHighlights)[number]; target: NonNullable<typeof item.target> } => Boolean(item.target))
      .sort((a, b) => b.highlight.createdAt.localeCompare(a.highlight.createdAt));
  }, [flatOrder, paper, studyHighlights, studyReady]);

  // Remember the last section the learner opened, for a quick "Continue studying" link.
  const recentRaw = useRecentRaw();
  const recentHref = useMemo(() => {
    if (!recentRaw) return null;
    try {
      const parsed = JSON.parse(recentRaw) as { paper?: string; sectionId?: string; title?: string };
      if (
        parsed.paper !== paper ||
        !parsed.sectionId ||
        !flatOrder.some((item) => item.sectionId === parsed.sectionId)
      ) {
        return null;
      }
      return {
        href: sectionReaderHref(paper, parsed.sectionId),
        title: parsed.title ?? parsed.sectionId,
      };
    } catch {
      return null;
    }
  }, [flatOrder, paper, recentRaw]);

  const flashcardCount = useMemo(
    () => chapters.reduce((total, chapter) => total + chapterFlashcards(chapter).length, 0),
    [chapters],
  );

  const quizChapterCount = useMemo(
    () => chapters.filter((chapter) => practiceInfo(chapter) !== null).length,
    [chapters, practiceInfo],
  );

  return (
    <div>
      <PaperTabs currentPaperId={paperId} basePath="/study" />

      <nav className="publisher-tabs" aria-label="Choose publisher">
        <Link
          href={`/study?paper=${paperId}&publisher=original`}
          className={`publisher-tab ${publisher === 'original' ? 'active' : ''}`}
          aria-current={publisher === 'original' ? 'page' : undefined}
        >
          Original
        </Link>
        <Link
          href={`/study?paper=${paperId}&publisher=kaplan`}
          className={`publisher-tab ${publisher === 'kaplan' ? 'active' : ''}`}
          aria-current={publisher === 'kaplan' ? 'page' : undefined}
        >
          Kaplan
        </Link>
        <Link
          href={`/study?paper=${paperId}&publisher=bpp`}
          className={`publisher-tab ${publisher === 'bpp' ? 'active' : ''}`}
          aria-current={publisher === 'bpp' ? 'page' : undefined}
        >
          BPP
        </Link>
      </nav>

      <div className="page-head">
        <div>
          <p className="eyebrow">
            Study Hub · {paperInfo.code} · {paperInfo.name}
          </p>
          <h1 className="page-title">Study Hub</h1>
          <p className="page-subtitle">
            Revision notes, flashcards and chapter quizzes for {paperInfo.code}, available in Original,
            Kaplan and BPP editions. Read a section, rate your confidence and save private notes as you go.
          </p>
        </div>
        <Link href={`/practice?paper=${paperId}`} className="btn btn-secondary">
          <BookOpenCheck size={17} aria-hidden="true" /> Practice {paperInfo.code}
        </Link>
      </div>

      {study.syncError ? (
        <div className="banner banner-error" role="alert">
          <span className="banner-body">
            <strong>Study data is not synced to your account.</strong>
            <span>{study.syncError}</span>
          </span>
        </div>
      ) : null}
      {!study.syncError && study.dataSource === 'local' && study.supabaseEnabled && !study.signedIn ? (
        <p className="study-store-note">
          You are not signed in. Your confidence ratings, notes, bookmarks and highlights are saved
          in this browser only. Sign in to save them to your account.
        </p>
      ) : null}

      <div className="studyhub">
        <aside className="studyhub-menu" aria-label="Study Hub menu">
          <p className="studyhub-menu-label">Study tools</p>
          {VIEWS.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`studyhub-menu-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setView(item.id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <Link href={`/practice?paper=${paperId}`} className="studyhub-menu-btn">
            <BookOpenCheck size={17} aria-hidden="true" />
            <span>Practice</span>
          </Link>
          {(() => {
            const item = VIEWS[3];
            const Icon = item.icon;
            const active = view === 'search';
            return (
              <button
                type="button"
                className={`studyhub-menu-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setView('search')}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })()}
        </aside>

        <div className="studyhub-main">
          {recentHref ? (
            <div className="study-continue-strip">
              <span>
                <strong>Continue studying:</strong> {recentHref.title}
              </span>
              <Link href={recentHref.href} className="btn btn-secondary btn-sm">
                Open section <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : null}

          {view === 'chapters' ? (
            <>
              <div className="studyhub-tabs" role="tablist" aria-label="Study Hub tabs">
                {TABS.map((item) => {
                  const active = tab === item.id;
                  const count =
                    item.id === 'notes'
                      ? notesForPaper.length
                      : item.id === 'bookmarks'
                        ? bookmarksForPaper.length
                        : item.id === 'highlights'
                          ? highlightsForPaper.length
                          : null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`studyhub-tab ${active ? 'is-active' : ''}`}
                      onClick={() => setTab(item.id)}
                    >
                      {item.label}
                      {count ? <span className="studyhub-tab-count">{count}</span> : null}
                    </button>
                  );
                })}
              </div>

              {tab === 'toc' ? (
                <div className="study-toc" role="tabpanel" aria-label="Table of Contents">
                  <div className="study-toc-head">
                    <div>
                      <h2 className="study-panel-title">
                        {paperInfo.code} chapters
                      </h2>
                      <p className="study-panel-sub">
                        {chapters.length} chapters · {totalSectionsCount} sections ·{' '}
                        {readCount} marked as read
                      </p>
                    </div>
                    <div className="progress-track study-progress-track" aria-hidden="true">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${totalSectionsCount > 0 ? Math.round((readCount / totalSectionsCount) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="study-toc-toolbar">
                    <label className="study-filter">
                      <Filter size={15} aria-hidden="true" />
                      <span className="sr-only">Filter chapters and sections</span>
                      <input
                        className="input"
                        type="search"
                        value={filter}
                        placeholder={`Filter ${paperInfo.code} chapters and sections…`}
                        onChange={(event) => setFilter(event.target.value)}
                      />
                    </label>
                    <div className="study-toc-actions">
                      <button type="button" className="study-text-btn" onClick={expandAll}>
                        Expand All
                      </button>
                      <span aria-hidden="true">|</span>
                      <button type="button" className="study-text-btn" onClick={collapseAll}>
                        Collapse All
                      </button>
                    </div>
                  </div>

                  {visibleChapters.length === 0 ? (
                    <div className="card empty-state study-empty">
                      <span className="empty-icon">
                        <Search size={28} aria-hidden="true" />
                      </span>
                      <h3>No chapters match &ldquo;{filter}&rdquo;</h3>
                      <p>Try a different word, or clear the filter to see every chapter.</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setFilter('')}
                      >
                        Clear filter
                      </button>
                    </div>
                  ) : (
                    <div className="study-accordion">
                      {visibleChapters.map(({ chapter, sections }) => {
                        const open = isChapterOpen(chapter);
                        const info = practiceInfo(chapter);
                        const readInChapter = chapter.sections.filter((section) =>
                          Boolean(studyProgress[progressKey(paper, section.id)]?.readAt),
                        ).length;
                        return (
                          <section
                            key={chapter.number}
                            className={`study-chapter ${open ? 'is-open' : ''}`}
                            id={`chapter-${chapter.number}`}
                          >
                            <button
                              type="button"
                              className="study-chapter-toggle"
                              aria-expanded={open}
                              onClick={() => toggleChapter(chapter.number)}
                            >
                              <ChevronRight
                                className="study-chevron"
                                size={18}
                                aria-hidden="true"
                              />
                              <span className="study-chapter-title">{chapterLabel(chapter)}</span>
                              <span className="study-chapter-meta">
                                {readInChapter}/{chapter.sections.length} read
                              </span>
                            </button>

                            {open ? (
                              <div className="study-chapter-body">
                                <div className="study-chapter-tools">
                                  <span className="study-chapter-count">
                                    {chapter.sections.length} sections ·{' '}
                                    {chapterSectionsCount(chapter)} sub-sections
                                  </span>
                                  {info ? (
                                    <Link
                                      href={info.href}
                                      className="btn btn-secondary btn-sm"
                                    >
                                      <ListChecks size={15} aria-hidden="true" /> Practise this
                                      chapter
                                    </Link>
                                  ) : null}
                                  {paper === 'fr' && isAdmin ? (
                                    <Link
                                      href={`/study/fr/${chapter.number}`}
                                      className="btn btn-ghost btn-sm"
                                    >
                                      <BookOpen size={15} aria-hidden="true" /> Private PDF chapter
                                    </Link>
                                  ) : null}
                                </div>

                                {sections.map(({ section, subsections }) => {
                                  const entry = studyProgress[progressKey(paper, section.id)];
                                  const confidence = entry?.confidence ?? null;
                                  return (
                                    <div key={section.id} className="study-toc-section">
                                      <Link
                                        href={sectionReaderHref(paper, section.id)}
                                        className="study-toc-section-link"
                                      >
                                        <span className="study-toc-section-num">{section.id}</span>
                                        <span className="study-toc-section-title">
                                          {section.title}
                                        </span>
                                        {entry?.readAt ? (
                                          <CheckCircle2
                                            size={15}
                                            className="study-read-icon"
                                            aria-label="Marked as read"
                                          />
                                        ) : null}
                                        {confidence ? (
                                          <span className={`study-conf-dot confidence-${confidence}`}>
                                            {confidence}
                                          </span>
                                        ) : null}
                                      </Link>
                                      {subsections.length > 0 ? (
                                        <ul className="study-toc-subs">
                                          {subsections.map((subsection) => (
                                            <li key={subsection.id}>
                                              <Link
                                                href={sectionReaderHref(
                                                  paper,
                                                  section.id,
                                                  subsection.id,
                                                )}
                                              >
                                                <span className="study-toc-sub-num">
                                                  {subsection.id}
                                                </span>{' '}
                                                {subsection.title}
                                              </Link>
                                            </li>
                                          ))}
                                        </ul>
                                      ) : null}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : null}
                          </section>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}

              {tab === 'notes' ? (
                <div className="study-list-panel" role="tabpanel" aria-label="My notes">
                  <div className="study-toc-head">
                    <div>
                      <h2 className="study-panel-title">My notes</h2>
                      <p className="study-panel-sub">
                        Private notes you wrote for {paperInfo.code} sections. Only you can see
                        them.
                      </p>
                    </div>
                  </div>
                  {!study.ready ? (
                    <LoadingState label="Loading your notes…" />
                  ) : notesForPaper.length === 0 ? (
                    <div className="card empty-state study-empty">
                      <span className="empty-icon">
                        <NotebookPen size={28} aria-hidden="true" />
                      </span>
                      <h3>No notes yet</h3>
                      <p>
                        Open a section and write a note in the &ldquo;My private note&rdquo; box.
                        It will appear here.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setTab('toc')}
                      >
                        Open the Table of Contents
                      </button>
                    </div>
                  ) : (
                    <ul className="study-saved-list">
                      {notesForPaper.map(({ chapter, section, note }) => (
                        <li key={section.id} className="card study-saved-item">
                          <div className="study-saved-head">
                            <div>
                              <span className="study-saved-meta">
                                {paperInfo.code} · {chapterLabel(chapter)}
                              </span>
                              <h3>
                                <span className="study-saved-num">{section.id}</span> {section.title}
                              </h3>
                            </div>
                            <span className="study-saved-date">{formatShort(note.updatedAt)}</span>
                          </div>
                          <p className="study-saved-body">{note.body}</p>
                          <div className="study-saved-actions">
                            <Link
                              href={sectionReaderHref(paper, section.id)}
                              className="btn btn-secondary btn-sm"
                            >
                              Open section <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}

              {tab === 'bookmarks' ? (
                <div className="study-list-panel" role="tabpanel" aria-label="My bookmarks">
                  <div className="study-toc-head">
                    <div>
                      <h2 className="study-panel-title">My bookmarks</h2>
                      <p className="study-panel-sub">
                        Sections you saved to read again for {paperInfo.code}.
                      </p>
                    </div>
                  </div>
                  {!study.ready ? (
                    <LoadingState label="Loading your bookmarks…" />
                  ) : bookmarksForPaper.length === 0 ? (
                    <div className="card empty-state study-empty">
                      <span className="empty-icon">
                        <Bookmark size={28} aria-hidden="true" />
                      </span>
                      <h3>No bookmarks yet</h3>
                      <p>
                        Use &ldquo;Bookmark this section&rdquo; in the reader to keep a section
                        here.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setTab('toc')}
                      >
                        Open the Table of Contents
                      </button>
                    </div>
                  ) : (
                    <ul className="study-saved-list">
                      {bookmarksForPaper.map(({ bookmark, target }) => (
                        <li key={target.sectionId} className="card study-saved-item study-saved-row">
                          <div className="study-saved-head">
                            <div>
                              <span className="study-saved-meta">
                                {paperInfo.code} · {chapterLabel(target.chapter)}
                              </span>
                              <h3>
                                <Link href={sectionReaderHref(paper, target.sectionId)}>
                                  <span className="study-saved-num">{target.section.id}</span>{' '}
                                  {target.section.title}
                                </Link>
                              </h3>
                            </div>
                            <span className="study-saved-date">
                              {formatShort(bookmark.createdAt)}
                            </span>
                          </div>
                          <div className="study-saved-actions">
                            <Link
                              href={sectionReaderHref(paper, target.sectionId)}
                              className="btn btn-secondary btn-sm"
                            >
                              Open section <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => void study.toggleBookmark(paper, target.sectionId)}
                            >
                              <Trash2 size={14} aria-hidden="true" /> Remove
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}

              {tab === 'highlights' ? (
                <div className="study-list-panel" role="tabpanel" aria-label="My highlights">
                  <div className="study-toc-head">
                    <div>
                      <h2 className="study-panel-title">My highlights</h2>
                      <p className="study-panel-sub">
                        Text you highlighted in the {paperInfo.code} notes.
                      </p>
                    </div>
                  </div>
                  {!study.ready ? (
                    <LoadingState label="Loading your highlights…" />
                  ) : highlightsForPaper.length === 0 ? (
                    <div className="card empty-state study-empty">
                      <span className="empty-icon">
                        <Highlighter size={28} aria-hidden="true" />
                      </span>
                      <h3>No highlights yet</h3>
                      <p>
                        Select text in any section and press &ldquo;Highlight&rdquo; to save it
                        here.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setTab('toc')}
                      >
                        Open the Table of Contents
                      </button>
                    </div>
                  ) : (
                    <ul className="study-saved-list">
                      {highlightsForPaper.map(({ highlight, target }) => (
                        <li key={highlight.id} className="card study-saved-item study-saved-row">
                          <div className="study-saved-head">
                            <div>
                              <span className="study-saved-meta">
                                {paperInfo.code} · {chapterLabel(target.chapter)}
                              </span>
                              <h3>
                                <Link href={sectionReaderHref(paper, target.sectionId)}>
                                  <span className="study-saved-num">{target.section.id}</span>{' '}
                                  {target.section.title}
                                </Link>
                              </h3>
                            </div>
                            <span className="study-saved-date">
                              {formatShort(highlight.createdAt)}
                            </span>
                          </div>
                          <blockquote className="study-saved-quote">
                            &ldquo;{highlight.quote}&rdquo;
                          </blockquote>
                          <div className="study-saved-actions">
                            <Link
                              href={sectionReaderHref(paper, target.sectionId)}
                              className="btn btn-secondary btn-sm"
                            >
                              Open section <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => void study.removeHighlight(highlight.id)}
                            >
                              <Trash2 size={14} aria-hidden="true" /> Remove
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </>
          ) : null}

          {view === 'flashcards' ? (
            <StudyFlashcards chapters={chapters} />
          ) : null}

          {view === 'quizzes' ? (
            <div className="study-quiz-panel">
              <div className="study-toc-head">
                <div>
                  <h2 className="study-panel-title">Chapter quizzes</h2>
                  <p className="study-panel-sub">
                    Practise {paperInfo.code} chapters with the existing question bank. Feedback
                    and explanations appear after every question.
                  </p>
                </div>
                <Link href={`/practice?paper=${paperId}`} className="btn btn-secondary btn-sm">
                  <BookOpenCheck size={15} aria-hidden="true" /> All practice topics
                </Link>
              </div>
              <ul className="study-quiz-list">
                {chapters.map((chapter) => {
                  const info = practiceInfo(chapter);
                  return (
                    <li key={chapter.number} className="card study-quiz-row">
                      <div>
                        <span className="study-saved-meta">
                          {chapter.code ? `${chapter.code} · ` : ''}
                          {chapter.sections.length} sections
                        </span>
                        <h3>{chapterLabel(chapter)}</h3>
                        {info ? (
                          <p className="study-quiz-topic">
                            {info.count} questions · {info.topicTitle}
                          </p>
                        ) : (
                          <p className="study-quiz-topic study-quiz-muted">
                            No matching practice questions for this chapter yet.
                          </p>
                        )}
                      </div>
                      {info ? (
                        <Link
                          href={info.href}
                          className="btn btn-primary btn-sm study-quiz-btn"
                        >
                          Practise this chapter <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {view === 'search' ? (
            <div className="study-search-panel">
              <div className="study-toc-head">
                <div>
                  <h2 className="study-panel-title">Search the notes</h2>
                  <p className="study-panel-sub">
                    Finds sections and sub-sections by title and note text in both FR and TX.
                  </p>
                </div>
              </div>
              <label className="study-search-box">
                <Search size={18} aria-hidden="true" />
                <span className="sr-only">Search study notes</span>
                <input
                  className="input"
                  type="search"
                  value={searchInput}
                  placeholder="Search both papers, for example: goodwill, leases, inheritance tax…"
                  onChange={(event) => setSearchInput(event.target.value)}
                />
              </label>

              {searchInput.trim().length < 2 ? (
                <p className="study-search-hint">
                  Type at least two letters to search the notes of both papers.
                </p>
              ) : searchResults.length === 0 ? (
                <div className="card empty-state study-empty">
                  <span className="empty-icon">
                    <Search size={28} aria-hidden="true" />
                  </span>
                  <h3>No notes match &ldquo;{searchInput.trim()}&rdquo;</h3>
                  <p>Check the spelling or try a shorter word.</p>
                </div>
              ) : (
                <ul className="study-search-results">
                  {searchResults.map((result) => {
                    const resultPaper = STUDY_PAPERS[result.paper];
                    return (
                      <li key={`${result.paper}:${result.sectionId}:${result.subsectionId ?? ''}`}>
                        <Link
                          href={sectionReaderHref(
                            result.paper,
                            result.sectionId,
                            result.subsectionId,
                          )}
                          className="card study-search-result"
                        >
                          <span className="study-search-result-top">
                            <span className="chip chip-soft">{resultPaper.code}</span>
                            <span className="study-search-result-meta">
                              Chapter {result.chapterNumber}: {result.chapterTitle}
                              {result.subsectionId
                                ? ` · Section ${result.sectionId} ${result.sectionTitle}`
                                : ''}
                            </span>
                          </span>
                          <strong>{result.title}</strong>
                          <span className="study-search-result-snippet">{result.snippet}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : null}

          <div className="card info-strip study-about-strip">
            <div className="info-strip-icon">
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <div>
              <h3>About these notes</h3>
              <p>
                Every section is an original revision note written for this Study Hub in simple
                English, based on the ACCA {paperInfo.code} syllabus. {chapters.length} chapters ·{' '}
                {flashcardCount} flashcards · {quizChapterCount} chapters with a quiz. Notes are
                available in Original, Kaplan and BPP editions. Your confidence ratings, notes,
                bookmarks and highlights are private to you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudyPageContent() {
  const { ready } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const publisher = publisherFor(searchParams?.get('publisher'));
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Loading Study Hub…" />;

  return (
    <StudyHub
      key={`${paper.id}|${publisher}|${searchParams?.toString() ?? ''}`}
      paperId={paper.id === 'TX-UK' ? 'TX-UK' : 'FR'}
      publisher={publisher}
    />
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Study Hub…" />}>
      <StudyPageContent />
    </Suspense>
  );
}
