'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flag,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  OPTION_LETTERS,
  formatCorrectAnswer,
  formatUserAnswer,
  isCorrectAnswer,
  shuffle,
} from '@/lib/questions';
import { clearLiveSession, loadLiveSession, saveLiveSession, type LiveSession } from '@/lib/sessionStore';
import { studyLinkForQuestion } from '@/lib/studyLinks';
import type { AttemptAnswer, Paper, Question } from '@/types';

interface StudySessionProps {
  questions: Question[];
  paper: Paper;
  mode: 'practice' | 'review';
  topicId: string | null;
  title: string;
  subtitle: string;
  exitHref: string;
}

export function StudySession({
  questions,
  paper,
  mode,
  topicId,
  title,
  subtitle,
  exitHref,
}: StudySessionProps) {
  const router = useRouter();
  const { saveAttempt, recordAnswer } = useProgress();

  const [phase, setPhase] = useState<'loading' | 'resume' | 'active'>('loading');
  const [pending, setPending] = useState<LiveSession | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [guessed, setGuessed] = useState(false);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const startedAtRef = useRef<string>(new Date().toISOString());
  const submittedRef = useRef(false);
  const finishingRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const cardTopRef = useRef<HTMLDivElement | null>(null);
  const initialisedRef = useRef(false);

  const resumable = mode === 'practice';
  const questionById = useMemo(() => new Map(questions.map((item) => [item.id, item])), [questions]);
  const total = questions.length;

  const persist = useCallback(
    (nextIndex: number, nextAnswers: AttemptAnswer[], nextOrder: string[]) => {
      if (!resumable) return;
      saveLiveSession({
        paperId: paper.id,
        mode,
        topicId,
        questionIds: nextOrder,
        index: nextIndex,
        answers: nextAnswers,
        startedAt: startedAtRef.current,
        updatedAt: new Date().toISOString(),
      });
    },
    [mode, paper.id, resumable, topicId],
  );

  const startFresh = useCallback(() => {
    const freshOrder = shuffle(questions.map((item) => item.id));
    startedAtRef.current = new Date().toISOString();
    submittedRef.current = false;
    setPending(null);
    setOrder(freshOrder);
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setGuessed(false);
    setAnswers([]);
    setError(null);
    setPhase('active');
    persist(0, [], freshOrder);
  }, [persist, questions]);

  // Restore an unfinished topic session, or start a new shuffled one.
  // Runs once per mount: the questions prop can get a new array after each progress update.
  useEffect(() => {
    if (initialisedRef.current) return;
    const timer = window.setTimeout(() => {
      initialisedRef.current = true;
      const validIds = new Set(questions.map((item) => item.id));
      if (resumable) {
        const saved = loadLiveSession(paper.id, mode, topicId);
        if (
          saved &&
          saved.answers.length > 0 &&
          saved.answers.length < questions.length &&
          saved.questionIds.length > 0 &&
          saved.questionIds.every((id) => validIds.has(id))
        ) {
          setPending(saved);
          setPhase('resume');
          return;
        }
      }
      startFresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, paper.id, questions, resumable, startFresh, topicId]);

  const resumeSaved = () => {
    if (!pending) return;
    startedAtRef.current = pending.startedAt;
    submittedRef.current = false;
    const nextIndex = Math.max(pending.index, pending.answers.length);
    setOrder(pending.questionIds);
    setIndex(Math.max(0, Math.min(pending.questionIds.length - 1, nextIndex)));
    setAnswers(pending.answers);
    setSelected(null);
    setSubmitted(false);
    setGuessed(false);
    setError(null);
    setPhase('active');
  };

  // Focus mode hides the side menu while a question is open.
  useEffect(() => {
    if (focusMode) document.body.classList.add('focus-mode');
    else document.body.classList.remove('focus-mode');
    return () => document.body.classList.remove('focus-mode');
  }, [focusMode]);

  // Bring the feedback and explanation into view after "Check answer".
  useEffect(() => {
    if (!submitted || !feedbackRef.current) return;
    const timer = window.setTimeout(() => {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [submitted]);

  const question = questionById.get(order[index] ?? '');

  const canCheck = selected != null && selected.trim() !== '';
  const answeredCount = answers.length;
  const correctCount = answers.filter((answer) => answer.isCorrect).length;
  const progressPercent = Math.round(((index + (submitted ? 1 : 0)) / Math.max(1, total)) * 100);
  const isLast = index === total - 1;
  const correct = submitted && question ? isCorrectAnswer(question, selected) : false;
  const studyLink = question ? studyLinkForQuestion(question) : null;

  const submitCurrent = useCallback(() => {
    if (!question || submittedRef.current || saving || finishingRef.current || !canCheck) return;
    // Set the guard before any state update so a fast double click or double Enter cannot score twice.
    submittedRef.current = true;
    const normalised = question.type === 'numeric' ? (selected ?? '').trim() : selected;
    const isCorrect = isCorrectAnswer(question, normalised);
    const answer: AttemptAnswer = {
      questionId: question.id,
      selectedAnswer: normalised,
      isCorrect,
      ...(guessed ? { guessed: true } : {}),
    };
    const nextAnswers = answers.some((item) => item.questionId === question.id)
      ? answers
      : [...answers, answer];
    setAnswers(nextAnswers);
    setSubmitted(true);
    setError(null);
    persist(index, nextAnswers, order);
    // Save this answer straight away so progress and the review list are safe if the learner exits.
    void recordAnswer({
      paperId: paper.id,
      topicId,
      questionId: question.id,
      selectedAnswer: normalised,
      isCorrect,
      guessed,
      mode,
    }).catch(() => undefined);
  }, [
    answers,
    canCheck,
    guessed,
    index,
    mode,
    order,
    paper.id,
    persist,
    question,
    recordAnswer,
    saving,
    selected,
    topicId,
  ]);

  const finish = useCallback(
    async (finalAnswers: AttemptAnswer[]) => {
      setSaving(true);
      setError(null);
      try {
        const completedAt = new Date().toISOString();
        const elapsed = Math.max(
          1,
          Math.round((Date.now() - new Date(startedAtRef.current).getTime()) / 1000),
        );
        const attempt = await saveAttempt({
          paperId: paper.id,
          mode,
          topicId,
          startedAt: startedAtRef.current,
          completedAt,
          score: finalAnswers.filter((answer) => answer.isCorrect).length,
          total,
          durationSeconds: elapsed,
          answers: finalAnswers,
          skipReviewUpdate: true,
        });
        clearLiveSession(paper.id, mode, topicId);
        router.push(`/attempts/${attempt.id}?completed=1`);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Could not save this session. Try again.');
        setSaving(false);
      }
    },
    [mode, paper.id, router, saveAttempt, topicId, total],
  );

  const advance = useCallback(() => {
    if (saving || finishingRef.current || !submitted) return;
    if (isLast) {
      finishingRef.current = true;
      void finish(answers).finally(() => {
        finishingRef.current = false;
      });
      return;
    }
    const nextIndex = index + 1;
    submittedRef.current = false;
    setIndex(nextIndex);
    setSelected(null);
    setSubmitted(false);
    setGuessed(false);
    setError(null);
    persist(nextIndex, answers, order);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [answers, finish, index, isLast, order, persist, saving, submitted]);

  const toggleGuessed = () => {
    if (submitted) {
      if (guessed || !question) return;
      // Already checked: mark the saved answer as guessed so it goes to the review list.
      setGuessed(true);
      const nextAnswers = answers.map((item) =>
        item.questionId === question.id ? { ...item, guessed: true } : item,
      );
      setAnswers(nextAnswers);
      persist(index, nextAnswers, order);
      const current = answers.find((item) => item.questionId === question.id);
      void recordAnswer({
        paperId: paper.id,
        topicId,
        questionId: question.id,
        selectedAnswer: current?.selectedAnswer ?? selected,
        isCorrect: current?.isCorrect ?? correct,
        guessed: true,
        mode,
      }).catch(() => undefined);
      return;
    }
    setGuessed((value) => !value);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!submitted) submitCurrent();
    else advance();
  };

  const handleExit = () => {
    const nextQuestion = Math.min(total, answers.length + 1);
    const message =
      answers.length > 0
        ? `Leave this session? Your ${answers.length} answered question${answers.length === 1 ? '' : 's'} ${answers.length === 1 ? 'is' : 'are'} saved. You can continue from question ${nextQuestion} next time.`
        : 'Leave this session? Nothing has been answered yet.';
    if (typeof window !== 'undefined' && !window.confirm(message)) return;
    if (resumable && answers.length === 0) clearLiveSession(paper.id, mode, topicId);
    router.push(exitHref);
  };

  // Keyboard shortcuts: A-D or 1-4 to choose, Enter to check and Enter to continue.
  useEffect(() => {
    if (phase !== 'active') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (event.key === 'Enter') {
        if (submitted) {
          // Let a focused button handle its own Enter press.
          if (target && target.tagName === 'BUTTON') return;
          event.preventDefault();
          advance();
          return;
        }
        if (isTyping) return; // The form handles Enter in the numeric input.
        if (target && target.tagName === 'BUTTON') return;
        event.preventDefault();
        submitCurrent();
        return;
      }
      if (submitted || isTyping || !question || question.type !== 'mcq') return;
      const key = event.key.toLowerCase();
      const letterIndex = ['a', 'b', 'c', 'd'].indexOf(key);
      const numberIndex = ['1', '2', '3', '4'].indexOf(key);
      const optionIndex = letterIndex >= 0 ? letterIndex : numberIndex;
      if (optionIndex >= 0 && optionIndex < (question.options?.length ?? 0)) {
        event.preventDefault();
        setSelected(String(optionIndex));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advance, phase, question, submitCurrent, submitted]);

  if (phase === 'loading') {
    return (
      <div className="session-shell">
        <div className="card q-card skeleton-card" role="status" aria-live="polite">
          <span className="skeleton skeleton-line skeleton-short" />
          <span className="skeleton skeleton-line skeleton-title" />
          <span className="skeleton skeleton-line" />
          <span className="skeleton skeleton-line" />
          <span className="skeleton skeleton-block" />
          <span className="skeleton skeleton-block" />
          <span className="sr-only">Loading question</span>
        </div>
      </div>
    );
  }

  if (phase === 'resume' && pending) {
    const nextQuestion = Math.min(total, pending.answers.length + 1);
    return (
      <div className="session-shell">
        <div className="session-head">
          <Link href={exitHref} className="back-link">
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </Link>
          <span className="chip chip-soft">{mode === 'review' ? 'Review session' : 'Practice'}</span>
        </div>
        <div className="card resume-card">
          <span className="resume-icon">
            <Play size={22} aria-hidden="true" />
          </span>
          <h1 className="session-title">{title}</h1>
          <p className="session-subtitle">{subtitle}</p>
          <p className="resume-text">
            You answered {pending.answers.length} of {total} question
            {total === 1 ? '' : 's'} in your last visit. Your progress is saved.
          </p>
          <div className="resume-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={resumeSaved}>
              <Play size={17} aria-hidden="true" /> Continue from question {nextQuestion}
            </button>
            <button type="button" className="btn btn-secondary" onClick={startFresh}>
              <RotateCcw size={16} aria-hidden="true" /> Start again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return null;
  }

  return (
    <div className="session-shell">
      <div className="session-head">
        <button type="button" className="back-link" onClick={handleExit}>
          <ArrowLeft size={16} aria-hidden="true" /> Exit
        </button>
        <div className="session-head-actions">
          <button
            type="button"
            className={`btn btn-ghost btn-sm focus-toggle ${focusMode ? 'is-on' : ''}`}
            onClick={() => setFocusMode((value) => !value)}
            aria-pressed={focusMode}
          >
            {focusMode ? (
              <Minimize2 size={15} aria-hidden="true" />
            ) : (
              <Maximize2 size={15} aria-hidden="true" />
            )}
            {focusMode ? 'Exit focus' : 'Focus mode'}
          </button>
          <span className="chip chip-soft">{mode === 'review' ? 'Review session' : 'Practice'}</span>
        </div>
      </div>

      <div className="session-title-row">
        <div>
          <h1 className="session-title">{title}</h1>
          <p className="session-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="session-progress-row">
        <span>
          Question {index + 1} of {total}
        </span>
        <span>
          {answeredCount} answered · {correctCount} correct
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        aria-label="Session progress"
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <div ref={cardTopRef}>
        <form className="card q-card" onSubmit={handleFormSubmit}>
          <div className="q-kicker">
            <span className="q-count">Question {index + 1}</span>
            {question.standard ? <span className="q-standard">{question.standard}</span> : null}
            {question.taxYear ? (
              <span className="q-standard q-tax-year">Tax year {question.taxYear}</span>
            ) : null}
            {question.marks ? <span className="q-marks">{question.marks} marks</span> : null}
          </div>

          {question.caseScenario ? (
            <div className="case-scenario">
              <span className="case-scenario-label">{question.caseTitle ?? 'Case scenario'}</span>
              <p>{question.caseScenario}</p>
            </div>
          ) : null}

          <p className="q-prompt">{question.prompt}</p>

          {question.type === 'mcq' ? (
            <div className="options" role="group" aria-label="Answer options">
              {(question.options ?? []).map((option, optionIndex) => {
                const isSelected = selected === String(optionIndex);
                const isCorrectOption = question.correctOption === optionIndex;
                let stateClass = '';
                if (submitted) {
                  if (isCorrectOption) stateClass = 'correct';
                  else if (isSelected) stateClass = 'wrong';
                } else if (isSelected) {
                  stateClass = 'selected';
                }
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    className={`option ${stateClass}`}
                    onClick={() => setSelected(String(optionIndex))}
                    disabled={submitted}
                    aria-pressed={isSelected}
                  >
                    <span className="option-letter">{OPTION_LETTERS[optionIndex]}</span>
                    <span className="option-text">{option}</span>
                    {submitted && isCorrectOption ? (
                      <CheckCircle2 className="option-mark" size={20} aria-hidden="true" />
                    ) : null}
                    {submitted && isSelected && !isCorrectOption ? (
                      <XCircle className="option-mark" size={20} aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="numeric-wrap">
              <label className="numeric-label" htmlFor={`answer-${question.id}`}>
                Your answer
              </label>
              <div className="numeric-input-row">
                {question.numeric?.prefix ? (
                  <span className="numeric-affix">{question.numeric.prefix}</span>
                ) : null}
                <input
                  id={`answer-${question.id}`}
                  className="numeric-input"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type a number"
                  value={selected ?? ''}
                  onChange={(event) => setSelected(event.target.value)}
                  disabled={submitted}
                />
                {question.numeric?.suffix ? (
                  <span className="numeric-affix">{question.numeric.suffix.trim()}</span>
                ) : null}
              </div>
              <p className="numeric-hint">
                Use a dot or a comma for decimals: 2,5 means 2.5. A comma with three digits after it
                is a thousands separator: 2,500 means two thousand five hundred. Currency symbols
                are accepted.
              </p>
            </div>
          )}

          {submitted ? (
            <div
              ref={feedbackRef}
              className={`feedback ${correct ? 'correct' : 'wrong'}`}
              role="status"
            >
              <div className="feedback-head">
                {correct ? (
                  <CheckCircle2 size={22} aria-hidden="true" />
                ) : (
                  <XCircle size={22} aria-hidden="true" />
                )}
                <span className="feedback-title">{correct ? 'Correct' : 'Not quite'}</span>
                {guessed ? <span className="chip chip-amber">Marked not sure</span> : null}
              </div>
              {!correct ? (
                <p className="feedback-answer">
                  <strong>Correct answer:</strong> {formatCorrectAnswer(question)}
                </p>
              ) : null}
              {question.type === 'numeric' && selected ? (
                <p className="feedback-answer feedback-yours">
                  Your answer: {formatUserAnswer(question, selected)}
                </p>
              ) : null}
              {!correct && question.type !== 'numeric' && selected ? (
                <p className="feedback-answer feedback-yours">
                  Your answer: {formatUserAnswer(question, selected)}
                </p>
              ) : null}
              <div className="feedback-explanation">
                <p className="feedback-label">Why</p>
                <p>{question.explanation}</p>
              </div>
              {studyLink ? (
                <Link href={studyLink.href} className="study-link">
                  <BookOpen size={15} aria-hidden="true" /> {studyLink.label}
                </Link>
              ) : null}
            </div>
          ) : null}

          {error ? (
            <div className="banner banner-error" role="alert">
              <XCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="session-actions">
            {submitted ? (
              <>
                <span className="session-note">
                  {isLast ? 'You have reached the last question.' : 'Read the explanation, then continue.'}
                  <span className="key-hint">Enter continues · A–D or 1–4 choose</span>
                </span>
                <div className="session-action-buttons">
                  <button
                    type="button"
                    className={`btn btn-ghost btn-sm guessed-btn ${guessed ? 'is-on' : ''}`}
                    onClick={toggleGuessed}
                    onMouseDown={(event) => event.preventDefault()}
                    aria-pressed={guessed}
                    disabled={guessed}
                  >
                    <Flag size={15} aria-hidden="true" />
                    {guessed ? 'Marked not sure' : 'Guessed / not sure'}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    onMouseDown={(event) => event.preventDefault()}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : isLast ? 'Finish session' : 'Next question'}
                    {!saving ? <ArrowRight size={17} aria-hidden="true" /> : null}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="session-note">
                  Choose or type your answer to continue.
                  <span className="key-hint">A–D or 1–4 choose · Enter checks</span>
                </span>
                <div className="session-action-buttons">
                  <button
                    type="button"
                    className={`btn btn-ghost btn-sm guessed-btn ${guessed ? 'is-on' : ''}`}
                    onClick={toggleGuessed}
                    onMouseDown={(event) => event.preventDefault()}
                    aria-pressed={guessed}
                  >
                    <Flag size={15} aria-hidden="true" />
                    {guessed ? 'Marked not sure' : 'Guessed / not sure'}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!canCheck || saving}
                  >
                    Check answer
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
