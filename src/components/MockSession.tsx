'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ChevronLeft, ChevronRight, Clock, Send, Timer } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import { LoadingState } from '@/components/LoadingState';
import { OPTION_LETTERS, buildMockQuestions, isCorrectAnswer } from '@/lib/questions';
import type { AttemptAnswer, Paper, Question } from '@/types';

const SECONDS_PER_QUESTION = 108; // 1.8 minutes per objective-test question

export function MockSession({ size, paper }: { size: number; paper: Paper }) {
  const router = useRouter();
  const { saveAttempt } = useProgress();

  const totalSeconds = size * SECONDS_PER_QUESTION;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [started, setStarted] = useState(false);
  const [remaining, setRemaining] = useState(totalSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);
  const submittingRef = useRef(false);
  const startedAtRef = useRef<string>(new Date().toISOString());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const mockQuestions = buildMockQuestions(paper, size);
      startedAtRef.current = new Date().toISOString();
      setQuestions(mockQuestions);
      setStarted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [paper, size]);

  useEffect(() => {
    if (!started || finished) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, finished]);

  const submitMock = useCallback(
    async (auto: boolean) => {
      if (finished || submittingRef.current || questions.length === 0) return;

      if (!auto) {
        const unanswered = questions.filter(
          (question) => (answers[question.id] ?? '').trim() === '',
        ).length;
        if (
          unanswered > 0 &&
          typeof window !== 'undefined' &&
          !window.confirm(
            `You have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Submit the mock exam anyway?`,
          )
        ) {
          return;
        }
      }

      submittingRef.current = true;
      setSubmitting(true);
      setError(null);

      const attemptAnswers: AttemptAnswer[] = questions.map((question) => {
        const raw = (answers[question.id] ?? '').trim();
        const selectedAnswer = raw === '' ? null : raw;
        return {
          questionId: question.id,
          selectedAnswer,
          isCorrect: isCorrectAnswer(question, selectedAnswer),
        };
      });
      const score = attemptAnswers.filter((answer) => answer.isCorrect).length;
      const elapsed = auto
        ? totalSeconds
        : Math.min(totalSeconds, Math.max(1, totalSeconds - remaining));

      try {
        const attempt = await saveAttempt({
          paperId: paper.id,
          mode: 'mock',
          topicId: null,
          startedAt: startedAtRef.current,
          completedAt: new Date().toISOString(),
          score,
          total: questions.length,
          durationSeconds: elapsed,
          answers: attemptAnswers,
        });
        setFinished(true);
        router.push(`/attempts/${attempt.id}?completed=1`);
      } catch (caught) {
        submittingRef.current = false;
        setError(caught instanceof Error ? caught.message : 'Could not save the mock exam.');
        setSubmitting(false);
      }
    },
    [answers, finished, paper.id, questions, remaining, router, saveAttempt, totalSeconds],
  );

  useEffect(() => {
    if (
      started &&
      remaining === 0 &&
      questions.length > 0 &&
      !finished &&
      !submitting &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      void submitMock(true);
    }
  }, [finished, questions.length, remaining, started, submitMock, submitting]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () =>
      questions.filter((question) => (answers[question.id] ?? '').trim() !== '').length,
    [answers, questions],
  );

  if (!started || !currentQuestion) {
    return <LoadingState label="Building your mock exam…" />;
  }

  const isTimeUp = remaining === 0;
  const lowTime = remaining <= 120;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const selected = answers[currentQuestion.id] ?? '';
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const isLast = currentIndex === questions.length - 1;

  const setAnswer = (value: string) => {
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: value }));
  };

  const goTo = (nextIndex: number) => {
    setCurrentIndex(Math.max(0, Math.min(questions.length - 1, nextIndex)));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="session-shell session-shell-wide">
      <div className="session-head">
        <Link href="/mock" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Exit mock
        </Link>
        <span className="chip chip-soft">
          <Clock size={14} aria-hidden="true" /> Timed mock
        </span>
      </div>

      <div className="mock-head-row">
        <div>
          <h1 className="session-title">{paper.code} mock exam</h1>
          <p className="session-subtitle">
            {size} questions · {Math.round((totalSeconds / 60) * 10) / 10} minutes · answers are
            checked after you submit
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
          Question {currentIndex + 1} of {questions.length}
        </span>
        <span>
          {answeredCount} of {questions.length} answered
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        aria-label="Questions answered"
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="mock-layout">
        <section className="card q-card mock-q-card" aria-label={`Question ${currentIndex + 1}`}>
          <div className="q-kicker">
            <span className="q-count">Question {currentIndex + 1}</span>
            {currentQuestion.standard ? (
              <span className="q-standard">{currentQuestion.standard}</span>
            ) : null}
            {currentQuestion.taxYear ? (
              <span className="q-standard q-tax-year">Tax year {currentQuestion.taxYear}</span>
            ) : null}
            {currentQuestion.marks ? (
              <span className="q-marks">{currentQuestion.marks} marks</span>
            ) : null}
          </div>

          {currentQuestion.caseScenario ? (
            <div className="case-scenario">
              <span className="case-scenario-label">
                {currentQuestion.caseTitle ?? 'Case scenario'}
              </span>
              <p>{currentQuestion.caseScenario}</p>
            </div>
          ) : null}

          <p className="q-prompt">{currentQuestion.prompt}</p>

          {currentQuestion.type === 'mcq' ? (
            <div className="options" role="group" aria-label="Answer options">
              {(currentQuestion.options ?? []).map((option, optionIndex) => {
                const isSelected = selected === String(optionIndex);
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    className={`option ${isSelected ? 'selected' : ''}`}
                    onClick={() => setAnswer(String(optionIndex))}
                    aria-pressed={isSelected}
                  >
                    <span className="option-letter">{OPTION_LETTERS[optionIndex]}</span>
                    <span className="option-text">{option}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="numeric-wrap">
              <label className="numeric-label" htmlFor={`mock-answer-${currentQuestion.id}`}>
                Your answer
              </label>
              <div className="numeric-input-row">
                {currentQuestion.numeric?.prefix ? (
                  <span className="numeric-affix">{currentQuestion.numeric.prefix}</span>
                ) : null}
                <input
                  id={`mock-answer-${currentQuestion.id}`}
                  className="numeric-input"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type a number"
                  value={selected}
                  onChange={(event) => setAnswer(event.target.value)}
                />
                {currentQuestion.numeric?.suffix ? (
                  <span className="numeric-affix">{currentQuestion.numeric.suffix.trim()}</span>
                ) : null}
              </div>
              <p className="numeric-hint">
                Enter numbers only. Commas and currency symbols are accepted.
              </p>
            </div>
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
          <p className="palette-hint">Tap a number to jump to that question.</p>
          <div className="palette-grid">
            {questions.map((question, questionIndex) => {
              const answered = (answers[question.id] ?? '').trim() !== '';
              const current = questionIndex === currentIndex;
              return (
                <button
                  key={question.id}
                  type="button"
                  className={`palette-btn ${answered ? 'answered' : ''} ${current ? 'current' : ''}`}
                  onClick={() => goTo(questionIndex)}
                  aria-label={`Question ${questionIndex + 1}${answered ? ', answered' : ', not answered'}${
                    current ? ', current' : ''
                  }`}
                  aria-current={current ? 'true' : undefined}
                >
                  {questionIndex + 1}
                </button>
              );
            })}
          </div>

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
            onClick={() => void submitMock(autoSubmittedRef.current || isTimeUp)}
            disabled={submitting || finished}
          >
            <Send size={16} aria-hidden="true" />
            {submitting
              ? 'Saving…'
              : error
                ? 'Try saving again'
                : isTimeUp
                  ? 'Time is up — submit now'
                  : 'Submit mock exam'}
          </button>
          <p className="palette-footnote">
            {isTimeUp
              ? 'The timer has finished. Submit to see your score and review every question.'
              : 'You can submit at any time. Unanswered questions are marked as incorrect.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
