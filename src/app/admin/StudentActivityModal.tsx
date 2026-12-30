'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Clock, FileText, XCircle } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { formatDateTime, formatDuration, modeLabel, percent } from '@/lib/attempts';
import { getPaperById } from '@/data/papers';
import type { AdminAccount } from '@/app/admin/types';
import type { AttemptAnswer, AttemptMode } from '@/types';
import { AttemptReview } from '@/components/AttemptReview';

interface SavedAttempt {
  id: string;
  paperId: string;
  mode: string;
  topicId: string | null;
  startedAt: string;
  completedAt: string;
  score: number;
  total: number;
  durationSeconds: number;
}

interface SyllabusAreaAccuracy {
  area: string;
  correct: number;
  total: number;
}

interface StudentActivityModalProps {
  account: AdminAccount | null;
  open: boolean;
  onClose: () => void;
}

export function StudentActivityModal({ account, open, onClose }: StudentActivityModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<SavedAttempt[]>([]);
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);
  const [answersLoading, setAnswersLoading] = useState(false);
  const [answersError, setAnswersError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);

  const loadAttempts = useCallback(async () => {
    if (!account) return;
    setError(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }
    try {
      const { data, error: dbError } = await supabase
        .from('attempts')
        .select('*')
        .eq('user_id', account.id)
        .order('completed_at', { ascending: false })
        .limit(100);
      if (dbError) throw dbError;
      const rows: SavedAttempt[] = ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
        id: String(row.id),
        paperId: String(row.paper_id),
        mode: String(row.mode),
        topicId: (row.topic_id ?? null) as string | null,
        startedAt: String(row.started_at),
        completedAt: String(row.completed_at),
        score: Number(row.score),
        total: Number(row.total),
        durationSeconds: Number(row.duration_seconds ?? 0),
      }));
      setAttempts(rows);
      setSelectedAttemptId(rows.length ? rows[0].id : null);
    } catch (caught) {
      setError((caught as Error)?.message ?? 'Could not load attempts.');
    }
  }, [account]);

  useEffect(() => {
    if (!open || !account) return;
    const timer = window.setTimeout(() => void loadAttempts(), 0);
    return () => window.clearTimeout(timer);
  }, [open, account, loadAttempts]);

  const loadAnswers = useCallback(async (attemptId: string) => {
    setAnswersLoading(true);
    setAnswersError(null);
    setAnswers([]);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAnswersError('Supabase is not configured.');
      setAnswersLoading(false);
      return;
    }
    try {
      const { data, error: dbError } = await supabase
        .from('attempt_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .order('answered_at', { ascending: true });
      if (dbError) throw dbError;
      setAnswers(
        ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
          questionId: String(row.question_id),
          selectedAnswer: (row.selected_answer ?? null) as string | null,
          isCorrect: Boolean(row.is_correct),
          ...(row.awarded_marks != null ? { awardedMarks: Number(row.awarded_marks) } : {}),
          ...(row.max_marks != null ? { maxMarks: Number(row.max_marks) } : {}),
          ...(row.is_written ? { isWritten: true } : {}),
        })),
      );
    } catch (caught) {
      setAnswersError((caught as Error)?.message ?? 'Could not load answers.');
    } finally {
      setAnswersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedAttemptId) {
      const timer = window.setTimeout(() => setAnswers([]), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => void loadAnswers(selectedAttemptId), 0);
    return () => window.clearTimeout(timer);
  }, [selectedAttemptId, loadAnswers]);

  const selected = attempts.find((attempt) => attempt.id === selectedAttemptId);
  const paper = selected ? getPaperById(selected.paperId) : null;

  // Build accuracy by syllabus area (A, B, C, ...) from answers.
  const areaAccuracies: SyllabusAreaAccuracy[] = (() => {
    const questionToArea = new Map<string, string>();
    if (paper) {
      for (const topic of paper.topics) {
        if (!topic.area) continue;
        for (const q of paper.questions) {
          if (q.topicId === topic.id) questionToArea.set(q.id, topic.area);
        }
      }
    }
    const byArea = new Map<string, { correct: number; total: number }>();
    for (const answer of answers) {
      const area = questionToArea.get(answer.questionId);
      if (!area) continue;
      const entry = byArea.get(area) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (answer.isCorrect) entry.correct += 1;
      byArea.set(area, entry);
    }
    return [...byArea.entries()].map(([area, entry]) => ({
      area,
      correct: entry.correct,
      total: entry.total,
    }));
  })();

  const close = () => {
    setSelectedAttemptId(null);
    setAnswers([]);
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') close();
  };

  if (!open) return null;

  return (
    <div
      ref={modalRef}
      className="admin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-activity-title"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={onKeyDown}
    >
      <div className="admin-dialog-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="admin-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="admin-dialog-head">
          <span className="admin-dialog-icon" aria-hidden="true">
            <FileText size={18} />
          </span>
          <h2 id="student-activity-title" className="admin-dialog-title">
            Activity for {account?.display_name ?? 'Student'}
          </h2>
          <button type="button" className="admin-dialog-close" onClick={close} aria-label="Close">
            <XCircle size={18} />
          </button>
        </div>

        <div className="admin-dialog-message" style={{ padding: '16px 20px 0' }}>
          <p style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {account?.email ? <span>{account.email}</span> : <span>No email on file</span>}
            {account?.role && <span>Role: {account.role}</span>}
            {account?.banned && (
              <span style={{ color: 'var(--danger-ink)', fontWeight: 650 }}>
                Banned{account.ban_reason ? ` (${account.ban_reason})` : ''}
              </span>
            )}
          </p>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', gap: 12, flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 12,
            }}
          >
            <span className="chip chip-soft">
              {attempts.length} saved attempt{attempts.length === 1 ? '' : 's'}
            </span>
            {selected && (
              <>
                <span className="chip chip-soft">
                  {selected.score} / {selected.total} ({percent(selected.score, selected.total)}%)
                </span>
                <span className="chip chip-soft">{modeLabel(selected.mode as AttemptMode)}</span>
              </>
            )}
          </div>

          {areaAccuracies.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 8 }}>
                Accuracy by syllabus area
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {areaAccuracies.map((entry) => (
                  <span key={entry.area} className="chip chip-soft">
                    Area {entry.area}: {entry.correct} / {entry.total} ({percent(entry.correct, entry.total)}%)
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="admin-activity-grid">
            <aside className="admin-attempt-list">
              <div className="admin-attempt-header">Saved sessions</div>
              <div className="admin-attempt-items">
                {attempts.length === 0 ? (
                  <div className="admin-attempt-empty">No saved sessions found for this account.</div>
                ) : (
                  attempts.map((attempt) => {
                    const isSelected = attempt.id === selectedAttemptId;
                    const paperLabel = getPaperById(attempt.paperId)?.code ?? attempt.paperId;
                    return (
                      <div
                        key={attempt.id}
                        className={`admin-attempt-item${isSelected ? ' admin-attempt-item--selected' : ''}`}
                        onClick={() => setSelectedAttemptId(attempt.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedAttemptId(attempt.id);
                          }
                        }}
                      >
                        <div className="admin-attempt-meta">
                          <span className="admin-attempt-title">
                            {paperLabel} · {modeLabel(attempt.mode as AttemptMode)}
                          </span>
                          <span className="admin-attempt-score">
                            {formatDateTime(attempt.completedAt)} ·
                            {formatDuration(attempt.durationSeconds)}
                          </span>
                        </div>
                        <ChevronRight size={14} aria-hidden="true" />
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            <section style={{ minWidth: 0 }}>
              {error ? (
                <div className="card" style={{ padding: 16 }}>
                  <p style={{ margin: 0, color: 'var(--danger-ink)' }}>{error}</p>
                </div>
              ) : selected && paper ? (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <Clock size={14} aria-hidden="true" />
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {paper.code} · {modeLabel(selected.mode as AttemptMode)}
                    </span>
                    <span className="chip chip-soft">
                      {selected.score} / {selected.total} ({percent(selected.score, selected.total)}%)
                    </span>
                  </div>
                  {answersLoading ? (
                    <p style={{ color: 'var(--muted)' }}>Loading answers…</p>
                  ) : answersError ? (
                    <p style={{ color: 'var(--danger-ink)' }}>{answersError}</p>
                  ) : (
                    <AttemptReview
                      attempt={{
                        id: selected.id,
                        paperId: selected.paperId,
                        mode: selected.mode as AttemptMode,
                        topicId: selected.topicId,
                        startedAt: selected.startedAt,
                        completedAt: selected.completedAt,
                        score: selected.score,
                        total: selected.total,
                        durationSeconds: selected.durationSeconds,
                        answers,
                      }}
                      paper={paper}
                      readOnly
                    />
                  )}
                </div>
              ) : selected && !paper ? (
                <div className="card" style={{ padding: 16 }}>
                  <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
                    Question data for paper <strong>{selected.paperId}</strong> is not available in
                    this build, so answers cannot be displayed with question text.
                  </p>
                  <ul style={{ marginTop: 10, fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
                    {answers.map((answer) => (
                      <li key={answer.questionId}>
                        {answer.questionId}: {answer.selectedAnswer ?? 'Not answered'}
                        {answer.isCorrect ? ' · correct' : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: 20 }}>
                  Select a saved session to review its answers.
                </p>
              )}
            </section>
          </div>
        </div>

        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
