'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { StudySession } from '@/components/StudySession';
import { isReviewDue } from '@/lib/attempts';
import { getDefaultPaper, getPaperById, getQuestionsByIds } from '@/lib/questions';

function ReviewSessionContent() {
  const { ready, reviewQueue } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Building your review session…" />;

  const orderedIds = reviewQueue
    .filter((item) => item.paperId === paper.id)
    .filter((item) => isReviewDue(item))
    .sort(
      (a, b) => new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime(),
    )
    .map((item) => item.questionId);
  const questions = getQuestionsByIds(paper, orderedIds);

  if (questions.length === 0) {
    return (
      <div className="card empty-state">
        <span className="empty-icon empty-icon-good">
          <CheckCircle2 size={30} aria-hidden="true" />
        </span>
        <h1>Nothing to review</h1>
        <p>Your review list is clear. Missed questions from practice or a mock will appear here.</p>
        <div className="empty-actions">
          <Link href={`/practice?paper=${paper.id}`} className="btn btn-primary">
            Practise a topic
          </Link>
          <Link href={`/review?paper=${paper.id}`} className="btn btn-secondary">
            <ArrowLeft size={17} aria-hidden="true" /> Back to review list
          </Link>
        </div>
      </div>
    );
  }

  return (
    <StudySession
      key={`${paper.id}-${orderedIds.join(',')}`}
      questions={questions}
      paper={paper}
      mode="review"
      topicId={null}
      title={`${paper.code} review session`}
      subtitle={`${questions.length} missed question${questions.length === 1 ? '' : 's'}${paper.taxYear ? ` · Tax year ${paper.taxYear}` : ''} · a correct answer clears the question from your list`}
      exitHref={`/review?paper=${paper.id}`}
    />
  );
}

export default function ReviewSessionPage() {
  return (
    <Suspense fallback={<LoadingState label="Building your review session…" />}>
      <ReviewSessionContent />
    </Suspense>
  );
}
