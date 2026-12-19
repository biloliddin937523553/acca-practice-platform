'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  OPTION_LETTERS,
  formatCorrectAnswer,
  formatUserAnswer,
  isCorrectAnswer,
} from '@/lib/questions';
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
  const { saveAttempt } = useProgress();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedAtRef = useRef<string>(new Date().toISOString());
  const submittedRef = useRef(false);
  const finishingRef = useRef(false);

  const total = questions.length;
  const question = questions[index] as Question | undefined;

  if (!question) {
    return null;
  }

  const correct = submitted && isCorrectAnswer(question, selected);
  const canCheck = selected != null && selected.trim() !== '';
  // The current answer is added to `answers` when it is checked, so it is already included here.
  const answeredCount = answers.length;
  const correctCount = answers.filter((answer) => answer.isCorrect).length;
  const progressPercent = Math.round(((index + (submitted ? 1 : 0)) / total) * 100);
  const isLast = index === total - 1;

  const submitCurrent = () => {
    if (submittedRef.current || saving || finishingRef.current || !canCheck) return;
    // Set the guard before any state update so a fast double click or double Enter cannot score twice.
    submittedRef.current = true;
    const normalised = question.type === 'numeric' ? (selected ?? '').trim() : selected;
    const isCorrect = isCorrectAnswer(question, normalised);
    setAnswers((previous) =>
      previous.some((answer) => answer.questionId === question.id)
        ? previous
        : [...previous, { questionId: question.id, selectedAnswer: normalised, isCorrect }],
    );
    setSubmitted(true);
    setError(null);
  };

  const finish = async (finalAnswers: AttemptAnswer[]) => {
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
      });
      router.push(`/attempts/${attempt.id}?completed=1`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this session. Try again.');
      setSaving(false);
    }
  };

  const advance = () => {
    if (saving || finishingRef.current || !submitted) return;
    if (isLast) {
      finishingRef.current = true;
      void finish(answers).finally(() => {
        finishingRef.current = false;
      });
      return;
    }
    submittedRef.current = false;
    setIndex((value) => value + 1);
    setSelected(null);
    setSubmitted(false);
    setError(null);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!submitted) submitCurrent();
    else advance();
  };

  return (
    <div className="session-shell">
      <div className="session-head">
        <Link href={exitHref} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Exit
        </Link>
        <span className="chip chip-soft">{mode === 'review' ? 'Review session' : 'Practice'}</span>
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
              Enter numbers only. Commas and currency symbols are accepted. The answer is marked
              within a small rounding tolerance.
            </p>
          </div>
        )}

        {submitted ? (
          <div className={`feedback ${correct ? 'correct' : 'wrong'}`} role="status">
            <div className="feedback-head">
              {correct ? (
                <CheckCircle2 size={22} aria-hidden="true" />
              ) : (
                <XCircle size={22} aria-hidden="true" />
              )}
              <span className="feedback-title">{correct ? 'Correct' : 'Not quite'}</span>
            </div>
            {!correct ? (
              <p className="feedback-answer">
                <strong>Correct answer:</strong> {formatCorrectAnswer(question)}
                {selected ? (
                  <>
                    {' '}
                    <span className="feedback-yours">
                      (Your answer: {formatUserAnswer(question, selected)})
                    </span>
                  </>
                ) : null}
              </p>
            ) : null}
            <div className="feedback-explanation">
              <p className="feedback-label">Why</p>
              <p>{question.explanation}</p>
            </div>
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
              </span>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : isLast ? 'Finish session' : 'Next question'}
                {!saving ? <ArrowRight size={17} aria-hidden="true" /> : null}
              </button>
            </>
          ) : (
            <>
              <span className="session-note">Choose or type your answer to continue.</span>
              <button type="submit" className="btn btn-primary" disabled={!canCheck || saving}>
                Check answer
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
