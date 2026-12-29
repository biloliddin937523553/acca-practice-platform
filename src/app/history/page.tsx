'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  RotateCcw,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import {
  attemptTitle,
  areaProgress,
  formatDateTime,
  formatDuration,
  modeLabel,
  paperProgress,
  percent,
  scoreTone,
} from '@/lib/attempts';
import { getDefaultPaper, getPaperById } from '@/lib/questions';

export default function HistoryPage() {
  const { ready, attempts, questionProgress } = useProgress();

  if (!ready) return <LoadingState label="Loading your score history…" />;

  const defaultPaper = getDefaultPaper();
  const progress = paperProgress(defaultPaper, attempts, questionProgress);
  const areas = areaProgress(defaultPaper, progress);
  const history = [...attempts].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );

  const average = history.length
    ? Math.round(
        history.reduce((sum, attempt) => sum + percent(attempt.score, attempt.total), 0) /
          history.length,
      )
    : 0;
  const best = history.reduce(
    (value, attempt) => Math.max(value, percent(attempt.score, attempt.total)),
    0,
  );
  const totalQuestions = history.reduce((sum, attempt) => sum + attempt.total, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <p className="eyebrow">Progress</p>
          <h1 className="page-title">Score history</h1>
          <p className="page-subtitle">
            Every practice session, mock exam and review session is saved with its date and score.
            Open any one to see the full question review.
          </p>
        </div>
        {history.length > 0 ? (
          <Link href="/practice" className="btn btn-primary">
            <BookOpenCheck size={17} aria-hidden="true" /> Start a session
          </Link>
        ) : null}
      </div>

      {history.length === 0 ? (
        <div className="card empty-state">
          <span className="empty-icon">
            <BarChart3 size={30} aria-hidden="true" />
          </span>
          <h2>No scores yet</h2>
          <p>
            Finish a practice session or a mock exam and your score will be saved here with the
            date and a full review.
          </p>
          <div className="empty-actions">
            <Link href="/practice" className="btn btn-primary">
              Start practising
            </Link>
            <Link href="/mock" className="btn btn-secondary">
              Take a mock exam
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="stats-grid stats-grid-three">
            <div className="card stat-card">
              <span className="stat-icon stat-teal">
                <BarChart3 size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="stat-label">Sessions completed</p>
                <p className="stat-value">{history.length}</p>
                <p className="stat-note">{totalQuestions} questions answered in total</p>
              </div>
            </div>
            <div className="card stat-card">
              <span className="stat-icon stat-blue">
                <Target size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="stat-label">Average score</p>
                <p className="stat-value">{average}%</p>
                <p className="stat-note">Mean percentage across all saved sessions</p>
              </div>
            </div>
            <div className="card stat-card">
              <span className="stat-icon stat-amber">
                <Trophy size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="stat-label">Best score</p>
                <p className="stat-value">{best}%</p>
                <p className="stat-note">Your highest percentage so far</p>
              </div>
            </div>
          </div>

          {areas.length > 0 ? (
            <section aria-label="Accuracy by syllabus area">
              <div className="section-title-row">
                <div>
                  <h2 className="section-title">Accuracy by syllabus area</h2>
                  <p className="section-subtitle">
                    Based on your latest answer to each question.
                  </p>
                </div>
              </div>
              <div className="dash-grid" style={{ marginBottom: 26 }}>
                {areas.map((area) => {
                  const tone = scoreTone(area.accuracy);
                  return (
                    <div key={area.areaId} className="card stat-card">
                      <div>
                        <p className="stat-label">{area.areaTitle}</p>
                        <p className="stat-value">
                          {area.attempted > 0 ? `${area.accuracy}%` : '—'}
                        </p>
                        <p className="stat-note">
                          {area.attempted > 0
                            ? `${area.correct} / ${area.attempted} correct`
                            : 'Not attempted yet'}
                        </p>
                        <span className={`score-chip score-${tone}`}>
                          {area.attempted}/{area.total}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          <div className="card history-card">
            <ul className="history-list">
              {history.map((attempt) => {
                const attemptPaper = getPaperById(attempt.paperId) ?? defaultPaper;
                const pct = percent(attempt.score, attempt.total);
                const tone = scoreTone(pct);
                return (
                  <li key={attempt.id}>
                    <Link href={`/attempts/${attempt.id}`} className="history-row">
                      <span className={`activity-icon activity-${attempt.mode}`}>
                        {attempt.mode === 'mock' ? (
                          <Timer size={17} aria-hidden="true" />
                        ) : attempt.mode === 'review' ? (
                          <RotateCcw size={17} aria-hidden="true" />
                        ) : (
                          <BookOpenCheck size={17} aria-hidden="true" />
                        )}
                      </span>
                      <span className="history-row-main">
                        <span className="history-title">
                          {attemptPaper.code} · {attemptTitle(attemptPaper, attempt)}
                        </span>
                        <span className="history-meta">
                          {modeLabel(attempt.mode)} · {formatDateTime(attempt.completedAt)} ·{' '}
                          {formatDuration(attempt.durationSeconds)}
                        </span>
                      </span>
                      <span className={`score-chip score-${tone}`}>
                        {attempt.score}/{attempt.total}
                        <small>{pct}%</small>
                      </span>
                      <span className="history-open">
                        Review <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
