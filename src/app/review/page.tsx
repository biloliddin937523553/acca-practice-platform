'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { PaperTabs } from '@/components/PaperTabs';
import { useProgress } from '@/components/ProgressProvider';
import { formatShortDate, isReviewDue } from '@/lib/attempts';
import { getDefaultPaper, getPaperById, getQuestion } from '@/lib/questions';
import type { Question, ReviewItem } from '@/types';

interface ReviewEntry {
  item: ReviewItem;
  question: Question;
}

function ReviewPageContent() {
  const { ready, reviewQueue, removeReviewItem, syncError } = useProgress();
  const [localError, setLocalError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Loading your review list…" />;

  const entries: ReviewEntry[] = reviewQueue
    .filter((item) => item.paperId === paper.id)
    .filter((item) => isReviewDue(item))
    .map((item) => ({ item, question: getQuestion(paper, item.questionId) }))
    .filter((entry): entry is ReviewEntry => Boolean(entry.question))
    .sort(
      (a, b) => new Date(b.item.lastWrongAt).getTime() - new Date(a.item.lastWrongAt).getTime(),
    );

  const groups = paper.topics
    .map((topic) => ({
      topic,
      entries: entries.filter((entry) => entry.question.topicId === topic.id),
    }))
    .filter((group) => group.entries.length > 0);

  const handleRemove = async (questionId: string) => {
    setLocalError(null);
    setRemovingId(questionId);
    try {
      await removeReviewItem(paper.id, questionId);
    } catch (caught) {
      setLocalError(caught instanceof Error ? caught.message : 'Could not remove the question.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div>
      <PaperTabs currentPaperId={paper.id} basePath="/review" />

      <div className="page-head">
        <div>
          <p className="eyebrow">Wrong answers · {paper.code}</p>
          <h1 className="page-title">Review list</h1>
          <p className="page-subtitle">
            Every question you miss in practice or a mock exam lands here. Practise the list again
            and clear a question when you get it right.
          </p>
        </div>
      </div>

      {syncError || localError ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>Something needs attention.</strong>
            <span>{localError ?? syncError}</span>
          </div>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="card empty-state">
          <span className="empty-icon empty-icon-good">
            <CheckCircle2 size={30} aria-hidden="true" />
          </span>
          <h2>Your {paper.code} review list is clear</h2>
          <p>
            No missed questions are waiting. When you miss a question in practice or a mock, it
            will appear here so you can try it again.
          </p>
          <div className="empty-actions">
            <Link href={`/practice?paper=${paper.id}`} className="btn btn-primary">
              <BookOpenCheck size={17} aria-hidden="true" /> Practise a topic
            </Link>
            <Link href={`/mock?paper=${paper.id}`} className="btn btn-secondary">
              Take a mock exam
            </Link>
          </div>
        </div>
      ) : (
        <>
          <section className="card review-hero">
            <div className="review-hero-main">
              <span className="review-hero-icon">
                <RotateCcw size={24} aria-hidden="true" />
              </span>
              <div>
                <h2>
                  {entries.length} question{entries.length === 1 ? '' : 's'} to clear
                </h2>
                <p>
                  In a review session you get instant feedback. A correct answer removes the
                  question from this list. A wrong answer, or an answer marked “Guessed / not
                  sure”, keeps it here and adds to its miss count.
                </p>
              </div>
            </div>
            <Link href={`/review/session?paper=${paper.id}`} className="btn btn-primary btn-lg">
              Start review session <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>

          {groups.map((group) => (
            <section key={group.topic.id} className="review-group" aria-label={group.topic.title}>
              <div className="review-group-head">
                <div className="review-group-title">
                  <span className="topic-dot" style={{ background: group.topic.accent }} />
                  <h2>{group.topic.title}</h2>
                </div>
                <span className="chip chip-soft">
                  {group.entries.length} question{group.entries.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="review-list">
                {group.entries.map(({ item, question }) => (
                  <article key={question.id} className="card review-list-card">
                    <div className="review-list-main">
                      <div className="review-head">
                        {item.guessed && item.wrongCount <= 1 ? (
                          <span className="chip chip-amber">Marked not sure</span>
                        ) : (
                          <>
                            <span className={`chip ${item.wrongCount > 1 ? 'chip-bad' : 'chip-amber'}`}>
                              Missed {item.wrongCount} time{item.wrongCount === 1 ? '' : 's'}
                            </span>
                            {item.guessed ? (
                              <span className="chip chip-amber">Marked not sure</span>
                            ) : null}
                          </>
                        )}
                        {question.standard ? (
                          <span className="q-standard">{question.standard}</span>
                        ) : null}
                        {question.taxYear ? (
                          <span className="q-standard q-tax-year">
                            Tax year {question.taxYear}
                          </span>
                        ) : null}
                        <span className="review-list-date">
                          Last missed {formatShortDate(item.lastWrongAt)}
                        </span>
                      </div>
                      {question.caseScenario ? (
                        <div className="case-scenario case-scenario-compact">
                          <span className="case-scenario-label">
                            {question.caseTitle ?? 'Case scenario'}
                          </span>
                          <p>{question.caseScenario}</p>
                        </div>
                      ) : null}
                      <p className="review-list-prompt">{question.prompt}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm review-remove"
                      onClick={() => void handleRemove(question.id)}
                      disabled={removingId === question.id}
                      title="Remove this question from the review list"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      {removingId === question.id ? 'Removing…' : 'Remove'}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading your review list…" />}>
      <ReviewPageContent />
    </Suspense>
  );
}
