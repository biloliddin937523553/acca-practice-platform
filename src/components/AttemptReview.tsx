'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { BookOpen, Check, CheckCircle2, FileText, RotateCcw, XCircle } from 'lucide-react';
import {
  attemptTitle,
  formatDateTime,
  formatDuration,
  modeLabel,
  percent,
  scoreTone,
  topicName,
} from '@/lib/attempts';
import {
  OPTION_LETTERS,
  formatCorrectAnswer,
  formatUserAnswer,
} from '@/lib/questions';
import { studyLinkForQuestion } from '@/lib/studyLinks';
import type { Attempt, AttemptAnswer, Paper, Question, WrittenQuestion } from '@/types';

interface AttemptReviewProps {
  attempt: Attempt;
  paper: Paper;
  justCompleted?: boolean;
  readOnly?: boolean;
}

type ReviewEntry =
  | { kind: 'ot'; question: Question; answer: AttemptAnswer | undefined }
  | { kind: 'written'; question: WrittenQuestion; answer: AttemptAnswer };

export function AttemptReview({ attempt, paper, justCompleted = false, readOnly = false }: AttemptReviewProps) {
  const scorePercent = percent(attempt.score, attempt.total);
  const tone = scoreTone(scorePercent);

  const otById = new Map(paper.questions.map((question) => [question.id, question]));
  const writtenById = new Map(
    (paper.writtenQuestions ?? []).map((question) => [question.id, question]),
  );

  const entries: ReviewEntry[] = [];
  for (const answer of attempt.answers) {
    const otQuestion = otById.get(answer.questionId);
    if (otQuestion) {
      entries.push({ kind: 'ot', question: otQuestion, answer });
      continue;
    }
    const writtenQuestion = writtenById.get(answer.questionId);
    if (writtenQuestion) {
      entries.push({ kind: 'written', question: writtenQuestion, answer });
    }
  }

  const hasWritten = entries.some((entry) => entry.kind === 'written');
  const missedOtCount = entries.filter(
    (entry) => entry.kind === 'ot' && !(entry.answer?.isCorrect ?? false),
  ).length;
  const missedWrittenCount = entries.filter(
    (entry) =>
      entry.kind === 'written' &&
      (entry.answer.awardedMarks ?? 0) < entry.question.marks,
  ).length;
  const missedCount = missedOtCount + missedWrittenCount;
  const unansweredCount = entries.filter((entry) => {
    const selected = entry.answer?.selectedAnswer;
    return selected == null || selected === '';
  }).length;
  const correctOtCount = entries.filter(
    (entry) => entry.kind === 'ot' && entry.answer?.isCorrect,
  ).length;

  const ringStyle = {
    '--score-angle': `${Math.max(0, Math.min(100, scorePercent)) * 3.6}deg`,
  } as CSSProperties;

  // Weak subtopics: group missed or "not sure" answers by their subtopic tag.
  const weakMap = new Map<string, { label: string; missed: number; total: number }>();
  for (const entry of entries) {
    if (entry.kind !== 'ot') continue;
    const label = entry.question.standard ?? topicName(paper, entry.question.topicId);
    const key = entry.question.chapterId ?? label;
    const current = weakMap.get(key) ?? { label, missed: 0, total: 0 };
    current.total += 1;
    const wrong = !(entry.answer?.isCorrect ?? false);
    if (wrong || entry.answer?.guessed) current.missed += 1;
    weakMap.set(key, current);
  }
  const weakAreas = Array.from(weakMap.values())
    .filter((item) => item.missed > 0)
    .sort((a, b) => b.missed - a.missed || a.label.localeCompare(b.label));

  return (
    <div className="result-shell">
      <section className="card result-hero">
        <div
          className={`score-ring tone-${tone}`}
          style={ringStyle}
          role="img"
          aria-label={`Score ${scorePercent} percent`}
        >
          <div className="score-ring-inner">
            <span className="score-big">{scorePercent}%</span>
            <span className="score-small">
              {attempt.score} / {attempt.total} {hasWritten ? 'marks' : 'correct'}
            </span>
          </div>
        </div>

        <div className="result-info">
          <span className="eyebrow">{justCompleted ? 'Session complete' : 'Session review'}</span>
          <h1 className="page-title">{attemptTitle(paper, attempt)}</h1>
          <p className="page-subtitle">
            {paper.code} · {modeLabel(attempt.mode)}
            {attempt.mode === 'practice' && attempt.topicId
              ? ` · ${topicName(paper, attempt.topicId)}`
              : ''}
            {' · '}
            {formatDateTime(attempt.completedAt)}
            {' · '}
            {formatDuration(attempt.durationSeconds)}
          </p>

          <div className="result-mini-stats">
            <span className="chip chip-good">
              <CheckCircle2 size={14} aria-hidden="true" />{' '}
              {hasWritten
                ? `${attempt.score} / ${attempt.total} marks`
                : `${correctOtCount} correct`}
            </span>
            <span className={`chip ${missedCount > 0 ? 'chip-bad' : 'chip-soft'}`}>
              <XCircle size={14} aria-hidden="true" /> {missedCount} missed
            </span>
            {unansweredCount > 0 ? (
              <span className="chip chip-soft">{unansweredCount} not answered</span>
            ) : null}
            {hasWritten ? (
              <span className="chip chip-soft">
                <FileText size={14} aria-hidden="true" /> Section C self-marked
              </span>
            ) : null}
          </div>

          {!readOnly && (
            <div className="result-actions">
              {missedOtCount > 0 ? (
                <Link href={`/review/session?paper=${paper.id}`} className="btn btn-primary">
                  <RotateCcw size={17} aria-hidden="true" /> Practise missed questions
                </Link>
              ) : null}
              {attempt.mode === 'mock' ? (
                <Link href={`/mock?paper=${paper.id}`} className="btn btn-secondary">
                  Take another mock
                </Link>
              ) : attempt.mode === 'review' ? (
                <Link href={`/review?paper=${paper.id}`} className="btn btn-secondary">
                  Back to review list
                </Link>
              ) : (
                <Link
                  href={attempt.topicId ? `/practice/${attempt.topicId}` : `/practice?paper=${paper.id}`}
                  className="btn btn-secondary"
                >
                  Practise this topic again
                </Link>
              )}
              <Link href="/history" className="btn btn-ghost">
                All scores
              </Link>
            </div>
          )}
        </div>
      </section>

      {justCompleted ? (
        <section className="card weak-summary" aria-label="Session summary">
          <h2 className="section-title">Session summary</h2>
          {weakAreas.length > 0 ? (
            <>
              <p className="section-subtitle">
                Subtopics to revise next (missed answers or answers marked not sure):
              </p>
              <ul className="weak-list">
                {weakAreas.slice(0, 6).map((item) => (
                  <li key={item.label}>
                    <span className="weak-name">{item.label}</span>
                    <span className="weak-count">
                      {item.missed} of {item.total} to review
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="section-subtitle">
              No weak subtopics in this session. Every answer was correct and none were marked
              not sure.
            </p>
          )}
        </section>
      ) : null}

      <div className="section-title-row">
        <div>
          <h2 className="section-title">Question review</h2>
          <p className="section-subtitle">
            {hasWritten
              ? 'Sections A and B are marked automatically. Section C shows your answer, the model answer and your self-mark.'
              : 'Check every answer and read the explanation. Questions you missed are in your review list.'}
          </p>
        </div>
      </div>

      <div className="review-list">
        {entries.map((entry, questionIndex) => {
          if (entry.kind === 'written') {
            const question = entry.question;
            const answer = entry.answer;
            const awarded = answer.awardedMarks ?? 0;
            const studentAnswer = (answer.selectedAnswer ?? '').trim();
            return (
              <article key={question.id} className="card review-card written-review-card">
                <div className="review-head">
                  <span className="review-number">Q{questionIndex + 1}</span>
                  <span className="chip chip-soft">
                    <FileText size={14} aria-hidden="true" /> Section C · written
                  </span>
                  <span className="chip chip-amber">
                    Self-mark: {awarded} / {question.marks}
                  </span>
                  {question.taxYear ? (
                    <span className="q-standard q-tax-year">Tax year {question.taxYear}</span>
                  ) : null}
                </div>

                <p className="review-prompt written-preline">{question.prompt}</p>

                <div className="written-answer-grid">
                  <div>
                    <span className="written-box-label">Your answer</span>
                    <div className="written-answer-box">
                      {studentAnswer ? (
                        <p className="written-preline">{studentAnswer}</p>
                      ) : (
                        <p className="written-empty">No answer was written for this question.</p>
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
              </article>
            );
          }

          const question = entry.question;
          const answer = entry.answer;
          const selectedAnswer = answer?.selectedAnswer ?? null;
          const isCorrect = answer?.isCorrect ?? false;
          const wasAnswered = selectedAnswer != null && selectedAnswer !== '';

          return (
            <article
              key={question.id}
              className={`card review-card ${isCorrect ? 'is-correct' : 'is-wrong'}`}
            >
              <div className="review-head">
                <span className="review-number">Q{questionIndex + 1}</span>
                <span className={`chip ${isCorrect ? 'chip-good' : 'chip-bad'}`}>
                  {isCorrect ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <XCircle size={14} aria-hidden="true" />
                  )}
                  {isCorrect ? 'Correct' : wasAnswered ? 'Incorrect' : 'Not answered'}
                </span>
                {question.standard ? <span className="q-standard">{question.standard}</span> : null}
                {answer?.guessed ? <span className="chip chip-amber">Marked not sure</span> : null}
                {question.taxYear ? (
                  <span className="q-standard q-tax-year">Tax year {question.taxYear}</span>
                ) : null}
                {question.marks ? <span className="q-marks">{question.marks} marks</span> : null}
              </div>

              {question.caseScenario ? (
                <div className="case-scenario">
                  <span className="case-scenario-label">
                    {question.caseTitle ?? 'Case scenario'}
                  </span>
                  <p>{question.caseScenario}</p>
                </div>
              ) : null}

              <p className="review-prompt">{question.prompt}</p>

              {question.type === 'mcq' ? (
                <div className="review-options">
                  {(question.options ?? []).map((option, optionIndex) => {
                    const isCorrectOption = question.correctOption === optionIndex;
                    const isSelected = selectedAnswer === String(optionIndex);
                    return (
                      <div
                        key={optionIndex}
                        className={`review-option ${isCorrectOption ? 'correct-option' : ''} ${
                          isSelected && !isCorrectOption ? 'wrong-option' : ''
                        }`}
                      >
                        <span className="option-letter">{OPTION_LETTERS[optionIndex]}</span>
                        <span className="option-text">{option}</span>
                        {isCorrectOption ? (
                          <CheckCircle2 className="option-mark" size={19} aria-hidden="true" />
                        ) : null}
                        {isSelected && !isCorrectOption ? (
                          <XCircle className="option-mark" size={19} aria-hidden="true" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="review-answer-grid">
                  <div className={`answer-box ${isCorrect ? 'correct-answer' : 'wrong-answer'}`}>
                    <span className="answer-label">Your answer</span>
                    <span className="answer-value">
                      {formatUserAnswer(question, selectedAnswer)}
                    </span>
                  </div>
                  <div className="answer-box correct-answer">
                    <span className="answer-label">Correct answer</span>
                    <span className="answer-value">{formatCorrectAnswer(question)}</span>
                  </div>
                </div>
              )}

              <div className="review-explanation">
                <span className="review-explanation-label">Explanation</span>
                <p>{question.explanation}</p>
                {(() => {
                  const link = studyLinkForQuestion(question);
                  return link ? (
                    <Link href={link.href} className="study-link">
                      <BookOpen size={15} aria-hidden="true" /> {link.label}
                    </Link>
                  ) : null;
                })()}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
