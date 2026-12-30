'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  RotateCcw,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { LocalModeBanner } from '@/components/LocalModeBanner';
import { useProgress } from '@/components/ProgressProvider';
import {
  attemptTitle,
  formatShortDate,
  modeLabel,
  paperProgress,
  percent,
  scoreTone,
} from '@/lib/attempts';
import { getDefaultPaper, getPaperById } from '@/lib/questions';
import { getStudyChapters } from '@/data/study';

export default function HomePage() {
  const {
    ready,
    attempts,
    reviewQueue,
    dataSource,
    displayName,
    syncError,
    supabaseEnabled,
    questionProgress,
  } = useProgress();

  if (!ready) return <LoadingState label="Loading your progress…" />;

  const paper = getDefaultPaper();
  const stats = paperStats(paper);
  const progress = paperProgress(paper, attempts, questionProgress);
  const paperAttempts = attempts
    .filter((attempt) => attempt.paperId === paper.id)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  const mockAttempts = paperAttempts.filter((attempt) => attempt.mode === 'mock');
  const bestMock = mockAttempts.reduce(
    (best, attempt) => Math.max(best, percent(attempt.score, attempt.total)),
    0,
  );
  const recentAttempts = paperAttempts.slice(0, 5);
  const firstName = displayName.split(/\s+/)[0] || 'there';
  const reviewCount = reviewQueue.length;

  const frQuestions = getPaperById('FR')?.questions.length ?? 0;
  const txPaper = getPaperById('TX-UK');
  const txOtQuestions = txPaper?.questions.length ?? 0;
  const txWrittenQuestions = txPaper?.writtenQuestions?.length ?? 0;
  const txQuestions = txOtQuestions + txWrittenQuestions;
  const frChapters = getStudyChapters('fr').length;
  const txChapters = getStudyChapters('tx').length;

  // Continue studying: most recent practice attempt with a topic.
  const lastPractice = paperAttempts.find((attempt) => attempt.mode === 'practice' && attempt.topicId);
  const continueTopic = lastPractice?.topicId
    ? paper.topics.find((topic) => topic.id === lastPractice.topicId)
    : null;

  // Weakest topic: lowest accuracy among topics with at least one attempt.
  const weakest = progress.topics
    .filter((topicProgress) => topicProgress.attempted > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];
  const weakestTopic = weakest
    ? paper.topics.find((topic) => topic.id === weakest.topicId)
    : null;

  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">Home</p>
          <h1 className="page-title">Welcome back, {firstName}</h1>
        </div>
        <div className="welcome-actions">
          <Link href="/review" className="btn btn-ghost btn-sm">
            <RotateCcw size={16} aria-hidden="true" /> Review list
            {reviewCount > 0 ? <span className="count-badge">{reviewCount}</span> : null}
          </Link>
        </div>
      </div>

      {dataSource === 'local' ? (
        <LocalModeBanner supabaseEnabled={supabaseEnabled} variant="dashboard" />
      ) : null}

      {syncError ? (
        <div className="banner banner-error" role="alert">
          <TrendingUp size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>Cloud progress could not be loaded.</strong>
            <span>{syncError}</span>
          </div>
        </div>
      ) : null}

      {/* Quick study actions */}
      <section aria-label="Continue studying" className="page-head">
        <div>
          <h2 className="section-title">Continue studying</h2>
          <p className="section-subtitle">Pick up where you left off.</p>
        </div>
      </section>

      <div className="dash-grid">
        <div className="card">
          <div className="section-title-row">
            <div>
              <h3 className="section-title">Continue</h3>
              <p className="section-subtitle">Your most recent topic.</p>
            </div>
          </div>
          {continueTopic ? (
            <Link
              href={`/practice/${continueTopic.id}`}
              className="topic-progress-item"
              style={{ ['--accent' as string]: continueTopic.accent }}
            >
              <div className="topic-progress-head">
                <div className="topic-progress-name">
                  <span className="topic-dot" aria-hidden="true" />
                  <span>{continueTopic.shortTitle}</span>
                </div>
              </div>
              <div className="topic-progress-meta">
                <span>Last practised {formatShortDate(lastPractice?.completedAt ?? '')}</span>
              </div>
            </Link>
          ) : (
            <div className="empty-inline">
              <span className="empty-inline-icon">
                <BookOpen size={22} aria-hidden="true" />
              </span>
              <h3>Nothing to continue yet</h3>
              <p>Choose a topic to start your first session.</p>
              <Link href="/practice" className="btn btn-primary btn-sm">
                Choose a topic
              </Link>
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title-row">
            <div>
              <h3 className="section-title">Weakest topic</h3>
              <p className="section-subtitle">Lowest accuracy on questions you&apos;ve attempted.</p>
            </div>
          </div>
          {weakestTopic && weakest ? (
            <Link
              href={`/practice/${weakestTopic.id}`}
              className="topic-progress-item"
              style={{ ['--accent' as string]: weakestTopic.accent }}
            >
              <div className="topic-progress-head">
                <div className="topic-progress-name">
                  <span className="topic-dot" aria-hidden="true" />
                  <span>{weakestTopic.shortTitle}</span>
                </div>
                <span className="topic-progress-count">{weakest.accuracy}% accuracy</span>
              </div>
              <div className="progress-track progress-track-sm">
                <div
                  className="progress-fill"
                  style={{ width: `${weakest.practisedPercent}%`, background: weakestTopic.accent }}
                />
              </div>
              <div className="topic-progress-meta">
                <span>
                  {weakest.attempted}/{weakest.total} attempted
                </span>
                <span>
                  {weakest.total - weakest.attempted} left to try
                </span>
              </div>
            </Link>
          ) : (
            <div className="empty-inline">
              <span className="empty-inline-icon">
                <Target size={22} aria-hidden="true" />
              </span>
              <h3>No weak topic yet</h3>
              <p>Answer a few questions and your weakest topic will appear here.</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title-row">
            <div>
              <h3 className="section-title">Reviews due</h3>
              <p className="section-subtitle">Missed questions waiting to be cleared.</p>
            </div>
            <Link href="/review" className="link-more">
              Review list <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="stat-card" style={{ padding: '26px 18px', textAlign: 'center' }}>
            <span className="stat-icon stat-amber">
              <RotateCcw size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="stat-label">Questions to review</p>
              <p className="stat-value">{reviewCount}</p>
              <p className="stat-note">
                {reviewCount > 0
                  ? 'Missed questions to clear'
                  : 'No missed questions right now'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="paper-quick-links" aria-label="Study and practice">
        <Link href="/study" className="card paper-quick-link">
          <span className="paper-quick-code">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          <span className="paper-quick-main">
            <strong>Study Hub</strong>
            <small>
              {frChapters + txChapters} study text chapters ({frChapters} FR + {txChapters} TX) ·
              flashcards · chapter quizzes · private notes
            </small>
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/practice" className="card paper-quick-link">
          <span className="paper-quick-code paper-quick-code-alt">
            <BookOpenCheck size={18} aria-hidden="true" />
          </span>
          <span className="paper-quick-main">
            <strong>Practice questions</strong>
            <small>
              {frQuestions + txQuestions} questions ({frQuestions} FR · {txOtQuestions} TX-UK
              objective-test + {txWrittenQuestions} written) · instant feedback · review list
            </small>
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot" aria-hidden="true" />
            ACCA · {paper.code} {paper.name}
          </div>
          <h2>Practice that turns into marks.</h2>
          <p>
            Work through {stats.totalQuestions} original FR questions, sit a timed mock, and keep
            every question you miss in one review list.
          </p>
          <div className="hero-actions">
            <Link href="/practice" className="btn btn-light btn-lg">
              Start practising <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/mock" className="btn btn-hero-ghost btn-lg">
              <Timer size={18} aria-hidden="true" /> Take a mock
            </Link>
          </div>
          <div className="hero-meta">
            <span>
              <CheckCircle2 size={15} aria-hidden="true" /> {stats.mcqCount} multiple choice
            </span>
            <span>
              <CheckCircle2 size={15} aria-hidden="true" /> {stats.numericCount} numeric entry
            </span>
            <span>
              <CheckCircle2 size={15} aria-hidden="true" /> {stats.totalTopics} topics
            </span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-card hero-card-main">
            <span className="hero-card-label">Questions practised</span>
            <span className="hero-card-big">
              {progress.attempted}
              <small> / {stats.totalQuestions}</small>
            </span>
            <div className="hero-progress">
              <span style={{ width: `${progress.practisedPercent}%` }} />
            </div>
            <span className="hero-card-foot">
              {progress.attempted > 0
                ? `${progress.accuracy}% accuracy on your latest answers`
                : 'Your first session starts here'}
            </span>
          </div>
          <div className="hero-card hero-card-small">
            <span className="hero-card-icon">
              <Trophy size={18} />
            </span>
            <span className="hero-card-label">Best mock</span>
            <span className="hero-card-mid">{mockAttempts.length > 0 ? `${bestMock}%` : '—'}</span>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Your stats">
        <div className="card stat-card">
          <span className="stat-icon stat-teal">
            <BookOpenCheck size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Questions practised</p>
            <p className="stat-value">
              {progress.attempted}
              <span className="stat-of"> / {stats.totalQuestions}</span>
            </p>
            <p className="stat-note">{progress.practisedPercent}% of the question bank</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-success">
            <Target size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Latest accuracy</p>
            <p className="stat-value">{progress.attempted > 0 ? `${progress.accuracy}%` : '—'}</p>
            <p className="stat-note">
              {progress.attempted > 0
                ? `${progress.correct} correct on the latest answer for each question`
                : 'Answer a question to see this'}
            </p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-amber">
            <Trophy size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Mock exam best</p>
            <p className="stat-value">
              {mockAttempts.length > 0 ? `${bestMock}%` : '—'}
            </p>
            <p className="stat-note">
              {mockAttempts.length > 0
                ? `${mockAttempts.length} timed mock${mockAttempts.length === 1 ? '' : 's'} completed`
                : 'No timed mock yet'}
            </p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-ink">
            <RotateCcw size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Review list</p>
            <p className="stat-value">{reviewCount}</p>
            <p className="stat-note">
              {reviewCount > 0 ? 'missed questions to clear' : 'no missed questions right now'}
            </p>
          </div>
        </div>
      </section>

      <div className="paper-quick-links" aria-label="Other papers">
        <Link href="/practice?paper=TX-UK" className="card paper-quick-link">
          <span className="paper-quick-code">TX-UK</span>
          <span className="paper-quick-main">
            <strong>Taxation – United Kingdom practice</strong>
            <small>
              6 syllabus areas · {txQuestions} questions ({txOtQuestions} objective-test +{' '}
              {txWrittenQuestions} written) · Tax year 2026/27
            </small>
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/mock?paper=TX-UK" className="card paper-quick-link">
          <span className="paper-quick-code paper-quick-code-alt">3h</span>
          <span className="paper-quick-main">
            <strong>TX-UK real exam mock</strong>
            <small>100 marks · Sections A, B and C with written self-marking</small>
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <section aria-label="Recent sessions">
        <div className="section-title-row">
          <div>
            <h2 className="section-title">Recent sessions</h2>
            <p className="section-subtitle">Every practice, mock and review is saved.</p>
          </div>
          {paperAttempts.length > 0 ? (
            <Link href="/history" className="link-more">
              History <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="card recent-card">
          {recentAttempts.length === 0 ? (
            <div className="empty-inline">
              <span className="empty-inline-icon">
                <BarChart3 size={22} aria-hidden="true" />
              </span>
              <h3>No sessions yet</h3>
              <p>Start with one topic. Your scores will appear here.</p>
              <Link href="/practice" className="btn btn-primary btn-sm">
                Choose a topic
              </Link>
            </div>
          ) : (
            <ul className="activity-list">
              {recentAttempts.map((attempt) => {
                const scorePercent = percent(attempt.score, attempt.total);
                const tone = scoreTone(scorePercent);
                return (
                  <li key={attempt.id}>
                    <Link href={`/attempts/${attempt.id}`} className="activity-item">
                      <span className={`activity-icon activity-${attempt.mode}`}>
                        {attempt.mode === 'mock' ? (
                          <Timer size={17} aria-hidden="true" />
                        ) : attempt.mode === 'review' ? (
                          <RotateCcw size={17} aria-hidden="true" />
                        ) : (
                          <BookOpenCheck size={17} aria-hidden="true" />
                        )}
                      </span>
                      <span className="activity-main">
                        <span className="activity-title">{attemptTitle(paper, attempt)}</span>
                        <span className="activity-meta">
                          {modeLabel(attempt.mode)} · {formatShortDate(attempt.completedAt)}
                        </span>
                      </span>
                      <span className={`score-chip score-${tone}`}>
                        {attempt.score}/{attempt.total}
                        <small>{scorePercent}%</small>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card tip-card">
          <div className="tip-icon">
            <Users size={19} aria-hidden="true" />
          </div>
          <div>
            <h3>Study with your class</h3>
            <p>
              Sign in, create a class group and share the join code. Everyone in the group can
              see each other&apos;s latest FR score.
            </p>
            <Link href="/class" className="link-more">
              Open class group <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <p className="fine-print">
        {paper.code} · {paper.name}. {paper.examNote} All questions here are original practice
        material written in the style of the exam.
      </p>
    </div>
  );
}

function paperStats(paper: ReturnType<typeof getDefaultPaper>) {
  const mcqCount = paper.questions.filter((q) => q.type === 'mcq').length;
  const numericCount = paper.questions.filter((q) => q.type === 'numeric').length;
  return {
    totalQuestions: paper.questions.length,
    mcqCount,
    numericCount,
    totalTopics: paper.topics.length,
  };
}
