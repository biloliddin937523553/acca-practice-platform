'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Send,
  Timer,
} from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import { LoadingState } from '@/components/LoadingState';
import {
  OPTION_LETTERS,
  buildRealMockQuestions,
  isCorrectAnswer,
} from '@/lib/questions';
import type { AttemptAnswer, Paper, Question, WrittenQuestion } from '@/types';

type MockItem =
  | { kind: 'ot'; question: Question }
  | { kind: 'written'; question: WrittenQuestion };

function itemId(item: MockItem): string {
  return item.question.id;
}

function sectionLabel(item: MockItem): string {
  if (item.kind === 'written') return 'Section C';
  return item.question.section === 'B' ? 'Section B' : 'Section A';
}

export function TxRealMockSession({ paper }: { paper: Paper }) {
  const router = useRouter();
  const { saveAttempt } = useProgress();
  const spec = paper.realMock;
  const totalSeconds = (spec?.timeMinutes ?? 180) * 60;

  const [items, setItems] = useState<MockItem[]>([]);
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<'exam' | 'marking'>('exam');
  const [remaining, setRemaining] = useState(totalSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [selfMarks, setSelfMarks] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoRef = useRef(false);
  const savingRef = useRef(false);
  const startedAtRef = useRef<string>(new Date().toISOString());
  const elapsedRef = useRef<number>(totalSeconds);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const ot = buildRealMockQuestions(paper).map(
        (question): MockItem => ({ kind: 'ot', question }),
      );
      const written = (paper.writtenQuestions ?? []).map(
        (question): MockItem => ({ kind: 'written', question }),
      );
      startedAtRef.current = new Date().toISOString();
      setItems([...ot, ...written]);
      setStarted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [paper]);

  useEffect(() => {
    if (!started || phase !== 'exam') return;
    const timer = window.setInterval(() => {
      setRemaining((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, phase]);

  const enterMarking = () => {
    if (phase !== 'exam') return;
    elapsedRef.current = Math.min(
      totalSeconds,
      Math.max(1, totalSeconds - remaining),
    );
    setPhase('marking');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    if (
      started &&
      phase === 'exam' &&
      remaining === 0 &&
      items.length > 0 &&
      !autoRef.current
    ) {
      autoRef.current = true;
      elapsedRef.current = totalSeconds;
      const timer = window.setTimeout(() => setPhase('marking'), 0);
      return () => window.clearTimeout(timer);
    }
  }, [items.length, phase, remaining, started, totalSeconds]);

  const otItems = useMemo(
    () => items.filter((item): item is { kind: 'ot'; question: Question } => item.kind === 'ot'),
    [items],
  );
  const writtenItems = useMemo(
    () =>
      items.filter(
        (item): item is { kind: 'written'; question: WrittenQuestion } => item.kind === 'written',
      ),
    [items],
  );

  const otScore = useMemo(() => {
    let score = 0;
    for (const item of otItems) {
      const question = item.question;
      const raw = (answers[question.id] ?? '').trim();
      if (raw !== '' && isCorrectAnswer(question, raw)) {
        score += question.marks ?? 2;
      }
    }
    return score;
  }, [answers, otItems]);

  const otMax = otItems.reduce((sum, item) => sum + (item.question.marks ?? 2), 0);
  const writtenMax = writtenItems.reduce((sum, item) => sum + item.question.marks, 0);

  const parsedSelfMarks = (question: WrittenQuestion): number => {
    const raw = selfMarks[question.id];
    if (raw == null || raw === '') return 0;
    const value = Number(raw);
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(question.marks, Math.round(value)));
  };

  const selfTotal = writtenItems.reduce(
    (sum, item) => sum + parsedSelfMarks(item.question),
    0,
  );
  const totalScore = otScore + selfTotal;
  const totalMarks = spec?.totalMarks ?? otMax + writtenMax;

  const answeredCount = useMemo(
    () =>
      items.filter((item) => {
        const id = itemId(item);
        if (item.kind === 'written') return (writtenAnswers[id] ?? '').trim() !== '';
        return (answers[id] ?? '').trim() !== '';
      }).length,
    [answers, items, writtenAnswers],
  );

  const finishMock = async () => {
    if (savingRef.current || saving) return;
    const activeElapsed =
      phase === 'marking' ? elapsedRef.current : Math.max(1, totalSeconds - remaining);
    savingRef.current = true;
    setSaving(true);
    setError(null);

    const attemptAnswers: AttemptAnswer[] = [];
    for (const item of otItems) {
      const question = item.question;
      const raw = (answers[question.id] ?? '').trim();
      const selectedAnswer = raw === '' ? null : raw;
      attemptAnswers.push({
        questionId: question.id,
        selectedAnswer,
        isCorrect: isCorrectAnswer(question, selectedAnswer),
      });
    }
    for (const item of writtenItems) {
      const question = item.question;
      const text = (writtenAnswers[question.id] ?? '').trim();
      const awarded = parsedSelfMarks(question);
      attemptAnswers.push({
        questionId: question.id,
        selectedAnswer: text === '' ? null : text,
        isCorrect: awarded === question.marks,
        awardedMarks: awarded,
        maxMarks: question.marks,
        isWritten: true,
      });
    }

    const score =
      otItems.reduce((sum, item) => {
        const question = item.question;
        const raw = (answers[question.id] ?? '').trim();
        return sum + (isCorrectAnswer(question, raw) ? question.marks ?? 2 : 0);
      }, 0) + writtenItems.reduce((sum, item) => sum + parsedSelfMarks(item.question), 0);

    try {
      const attempt = await saveAttempt({
        paperId: paper.id,
        mode: 'mock',
        topicId: 'real-exam',
        startedAt: startedAtRef.current,
        completedAt: new Date().toISOString(),
        score,
        total: totalMarks,
        durationSeconds: Math.min(totalSeconds, Math.max(1, activeElapsed)),
        answers: attemptAnswers,
      });
      router.push(`/attempts/${attempt.id}?completed=1`);
    } catch (caught) {
      savingRef.current = false;
      setSaving(false);
      setError(caught instanceof Error ? caught.message : 'Could not save the mock exam.');
    }
  };

  if (!started || items.length === 0 || !spec) {
    return <LoadingState label="Building your TX-UK real exam mock…" />;
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const lowTime = remaining <= 300;
  const isTimeUp = remaining === 0;

  if (phase === 'marking') {
    return (
      <div className="session-shell session-shell-wide tx-marking">
        <div className="session-head">
          <Link href="/mock?paper=TX-UK" className="back-link">
            <ArrowLeft size={16} aria-hidden="true" /> Back to TX-UK mocks
          </Link>
          <span className="chip chip-soft">
            <Clock size={14} aria-hidden="true" /> {isTimeUp ? 'Time is up' : 'Submitted'}
          </span>
        </div>

        <div className="mock-head-row">
          <div>
            <p className="eyebrow">TX-UK real exam mock · Section C self-marking</p>
            <h1 className="session-title">Self-mark your written answers</h1>
            <p className="session-subtitle">
              Section A and B objective-test questions are marked automatically. Read the model
              answer for each Section C question and award yourself marks out of the maximum.
            </p>
          </div>
        </div>

        <div className="tx-marking-summary">
          <div className="card stat-card">
            <span className="stat-icon stat-teal">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="stat-label">Sections A and B (marked)</p>
              <p className="stat-value">
                {otScore}
                <span className="stat-of"> / {otMax}</span>
              </p>
              <p className="stat-note">
                {otItems.length} objective-test items at 2 marks each
              </p>
            </div>
          </div>
          <div className="card stat-card">
            <span className="stat-icon stat-amber">
              <FileText size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="stat-label">Section C (self-marked)</p>
              <p className="stat-value">
                {selfTotal}
                <span className="stat-of"> / {writtenMax}</span>
              </p>
              <p className="stat-note">Enter your marks in the boxes below</p>
            </div>
          </div>
          <div className="card stat-card">
            <span className="stat-icon stat-blue">
              <Timer size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="stat-label">Total</p>
              <p className="stat-value">
                {totalScore}
                <span className="stat-of"> / {totalMarks}</span>
              </p>
              <p className="stat-note">Pass mark is 50</p>
            </div>
          </div>
        </div>

        {error ? (
          <div className="banner banner-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="written-marking-list">
          {writtenItems.map((item, index) => {
            const question = item.question;
            const studentAnswer = (writtenAnswers[question.id] ?? '').trim();
            const awarded = parsedSelfMarks(question);
            return (
              <article key={question.id} className="card written-marking-card">
                <div className="review-head">
                  <span className="review-number">Q{otItems.length + index + 1}</span>
                  <span className="chip chip-soft">
                    <FileText size={14} aria-hidden="true" /> {question.title}
                  </span>
                  {question.taxYear ? (
                    <span className="q-standard q-tax-year">Tax year {question.taxYear}</span>
                  ) : null}
                  <span className="q-marks">{question.marks} marks</span>
                </div>

                <details className="written-prompt-details">
                  <summary>Show question</summary>
                  <p className="review-prompt written-preline">{question.prompt}</p>
                </details>

                <div className="written-answer-grid">
                  <div>
                    <span className="written-box-label">Your answer</span>
                    <div className="written-answer-box">
                      {studentAnswer ? (
                        <p className="written-preline">{studentAnswer}</p>
                      ) : (
                        <p className="written-empty">You did not write an answer for this question.</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="written-box-label">Model answer and marking guide</span>
                    <div className="written-model-box">
                      <p className="written-preline">{question.modelAnswer}</p>
                    </div>
                  </div>
                </div>

                <div className="self-mark-row">
                  <label htmlFor={`self-mark-${question.id}`}>
                    Your mark (0 to {question.marks})
                  </label>
                  <input
                    id={`self-mark-${question.id}`}
                    className="numeric-input self-mark-input"
                    type="number"
                    min={0}
                    max={question.marks}
                    step={1}
                    inputMode="numeric"
                    value={selfMarks[question.id] ?? ''}
                    onChange={(event) =>
                      setSelfMarks((previous) => ({
                        ...previous,
                        [question.id]: event.target.value,
                      }))
                    }
                  />
                  <span className="self-mark-of">/ {question.marks} marks</span>
                </div>
                {awarded === question.marks && question.marks > 0 ? (
                  <p className="self-mark-note">Full marks recorded.</p>
                ) : null}
              </article>
            );
          })}
        </div>

        <div className="card info-strip">
          <div className="info-strip-icon">
            <FileText size={20} aria-hidden="true" />
          </div>
          <div>
            <h3>Save the result</h3>
            <p>
              Your score out of 100 is the {otMax} marks from Sections A and B plus the Section C
              marks you award yourself ({writtenMax} available). The saved attempt shows the OT
              review and your written answers with the model answers.
            </p>
          </div>
        </div>

        <div className="tx-marking-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => void finishMock()}
            disabled={saving}
          >
            <Send size={17} aria-hidden="true" />
            {saving ? 'Saving…' : `Save result — ${totalScore}/${totalMarks}`}
          </button>
        </div>
      </div>
    );
  }

  const currentItem = items[currentIndex];
  const progressPercent = Math.round((answeredCount / items.length) * 100);
  const isLast = currentIndex === items.length - 1;

  const goTo = (nextIndex: number) => {
    setCurrentIndex(Math.max(0, Math.min(items.length - 1, nextIndex)));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = () => {
    const unanswered = items.filter((item) => {
      const id = itemId(item);
      if (item.kind === 'written') return (writtenAnswers[id] ?? '').trim() === '';
      return (answers[id] ?? '').trim() === '';
    }).length;
    if (
      unanswered > 0 &&
      typeof window !== 'undefined' &&
      !window.confirm(
        `You have ${unanswered} unanswered item${unanswered === 1 ? '' : 's'}. Submit the mock exam and move to Section C self-marking?`,
      )
    ) {
      return;
    }
    enterMarking();
  };

  const sectionAEnd = (spec.sectionAQuestions ?? 15) - 1;
  const sectionBEnd =
    (spec.sectionAQuestions ?? 15) +
    (spec.sectionACaseCount ?? 3) * (spec.sectionACaseItems ?? 5) -
    1;

  const renderPalette = (from: number, to: number, label: string) => (
    <div className="palette-section">
      <p className="palette-section-label">{label}</p>
      <div className="palette-grid">
        {items.slice(from, to + 1).map((item, offset) => {
          const index = from + offset;
          const id = itemId(item);
          const itemAnswered =
            item.kind === 'written'
              ? (writtenAnswers[id] ?? '').trim() !== ''
              : (answers[id] ?? '').trim() !== '';
          const current = index === currentIndex;
          return (
            <button
              key={id}
              type="button"
              className={`palette-btn ${itemAnswered ? 'answered' : ''} ${current ? 'current' : ''}`}
              onClick={() => goTo(index)}
              aria-label={`Question ${index + 1}${itemAnswered ? ', answered' : ', not answered'}${
                current ? ', current' : ''
              }`}
              aria-current={current ? 'true' : undefined}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="session-shell session-shell-wide">
      <div className="session-head">
        <Link href="/mock?paper=TX-UK" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Exit mock
        </Link>
        <span className="chip chip-soft">
          <Clock size={14} aria-hidden="true" /> TX-UK real exam mock · {totalMarks} marks
        </span>
      </div>

      <div className="mock-head-row">
        <div>
          <h1 className="session-title">{paper.code} real exam mock</h1>
          <p className="session-subtitle">
            {items.length} items · 100 marks · 3 hours · Section A {spec.sectionAQuestions} questions,
            Section B {spec.sectionACaseCount} cases of {spec.sectionACaseItems} items, Section C{' '}
            {writtenItems.length} written questions
          </p>
        </div>
        <div
          className={`timer-chip ${lowTime ? 'low' : ''}`}
          role="timer"
          aria-label={`Time remaining ${minutes} minutes ${seconds} seconds`}
        >
          <Timer size={19} aria-hidden="true" />
          <span>{clock}</span>
        </div>
      </div>

      <div className="session-progress-row">
        <span>
          Question {currentIndex + 1} of {items.length}
        </span>
        <span>
          {answeredCount} of {items.length} answered
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        aria-label="Items answered"
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="mock-layout">
        <section className="card q-card mock-q-card" aria-label={`Question ${currentIndex + 1}`}>
          <div className="q-kicker">
            <span className="q-count">Question {currentIndex + 1}</span>
            <span className="q-standard">{sectionLabel(currentItem)}</span>
            {currentItem.kind === 'ot' && currentItem.question.standard ? (
              <span className="q-standard q-standard-soft">{currentItem.question.standard}</span>
            ) : null}
            {currentItem.kind === 'ot' && currentItem.question.taxYear ? (
              <span className="q-standard q-tax-year">
                Tax year {currentItem.question.taxYear}
              </span>
            ) : null}
            <span className="q-marks">
              {currentItem.kind === 'written'
                ? `${currentItem.question.marks} marks`
                : `${currentItem.question.marks ?? 2} marks`}
            </span>
          </div>

          {currentItem.kind === 'ot' ? (
            <>
              {currentItem.question.caseScenario ? (
                <div className="case-scenario">
                  <span className="case-scenario-label">
                    {currentItem.question.caseTitle ?? 'Case scenario'}
                  </span>
                  <p>{currentItem.question.caseScenario}</p>
                </div>
              ) : null}
              <p className="q-prompt">{currentItem.question.prompt}</p>
              {currentItem.question.type === 'mcq' ? (
                <div className="options" role="group" aria-label="Answer options">
                  {(currentItem.question.options ?? []).map((option, optionIndex) => {
                    const selected = (answers[currentItem.question.id] ?? '') === String(optionIndex);
                    return (
                      <button
                        key={optionIndex}
                        type="button"
                        className={`option ${selected ? 'selected' : ''}`}
                        onClick={() =>
                          setAnswers((previous) => ({
                            ...previous,
                            [currentItem.question.id]: String(optionIndex),
                          }))
                        }
                        aria-pressed={selected}
                      >
                        <span className="option-letter">{OPTION_LETTERS[optionIndex]}</span>
                        <span className="option-text">{option}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="numeric-wrap">
                  <label
                    className="numeric-label"
                    htmlFor={`tx-mock-answer-${currentItem.question.id}`}
                  >
                    Your answer
                  </label>
                  <div className="numeric-input-row">
                    {currentItem.question.numeric?.prefix ? (
                      <span className="numeric-affix">{currentItem.question.numeric.prefix}</span>
                    ) : null}
                    <input
                      id={`tx-mock-answer-${currentItem.question.id}`}
                      className="numeric-input"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="Type a number"
                      value={answers[currentItem.question.id] ?? ''}
                      onChange={(event) =>
                        setAnswers((previous) => ({
                          ...previous,
                          [currentItem.question.id]: event.target.value,
                        }))
                      }
                    />
                    {currentItem.question.numeric?.suffix ? (
                      <span className="numeric-affix">
                        {currentItem.question.numeric.suffix.trim()}
                      </span>
                    ) : null}
                  </div>
                  <p className="numeric-hint">
                    Enter numbers only. Commas and currency symbols are accepted.
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="q-prompt written-preline">{currentItem.question.prompt}</p>
              <div className="written-answer-area">
                <label
                  className="numeric-label"
                  htmlFor={`tx-mock-written-${currentItem.question.id}`}
                >
                  Your answer ({currentItem.question.marks} marks)
                </label>
                <textarea
                  id={`tx-mock-written-${currentItem.question.id}`}
                  className="written-textarea"
                  rows={12}
                  placeholder="Show your workings and write your answer here. You will self-mark this answer against the model answer after time is up."
                  value={writtenAnswers[currentItem.question.id] ?? ''}
                  onChange={(event) =>
                    setWrittenAnswers((previous) => ({
                      ...previous,
                      [currentItem.question.id]: event.target.value,
                    }))
                  }
                />
                <p className="numeric-hint">
                  This question is not marked automatically. After you submit, the model answer and
                  marking guide will be shown so you can award your own marks.
                </p>
              </div>
            </>
          )}

          <div className="mock-card-nav">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => goTo(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={17} aria-hidden="true" /> Previous
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => goTo(currentIndex + 1)}
              disabled={isLast}
            >
              Next <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>

        <aside className="card palette-card" aria-label="Question palette">
          <h2 className="palette-title">Question palette</h2>
          <p className="palette-hint">
            Questions 1–{spec.sectionAQuestions} are Section A, {spec.sectionAQuestions + 1}–
            {sectionBEnd + 1} are Section B cases, and {sectionBEnd + 2}–{items.length} are Section C
            written questions.
          </p>
          {renderPalette(0, sectionAEnd, 'Section A')}
          {sectionBEnd > sectionAEnd
            ? renderPalette(sectionAEnd + 1, sectionBEnd, 'Section B')
            : null}
          {items.length - 1 > sectionBEnd
            ? renderPalette(sectionBEnd + 1, items.length - 1, 'Section C')
            : null}

          <div className="palette-legend">
            <span>
              <i className="legend-dot answered-dot" /> Answered
            </span>
            <span>
              <i className="legend-dot current-dot" /> Current
            </span>
            <span>
              <i className="legend-dot" /> Not answered
            </span>
          </div>

          {error ? (
            <div className="banner banner-error palette-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="button"
            className="btn btn-dark btn-block"
            onClick={handleSubmit}
            disabled={isTimeUp}
          >
            <Send size={16} aria-hidden="true" />
            {isTimeUp ? 'Time is up — self-mark now' : 'Submit and self-mark Section C'}
          </button>
          <p className="palette-footnote">
            {isTimeUp
              ? 'The timer has finished. Move to Section C self-marking to complete your result.'
              : 'You can submit at any time. Sections A and B are marked automatically, then you self-mark Section C.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
