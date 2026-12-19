'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { AttemptReview } from '@/components/AttemptReview';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { getPaperById } from '@/data/papers';
import { getDefaultPaper } from '@/lib/questions';

function AttemptPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { ready, attempts } = useProgress();
  const justCompleted = searchParams?.get('completed') === '1';

  if (!ready) return <LoadingState label="Loading session review…" />;

  const attemptId = Array.isArray(params.id) ? params.id[0] : params.id;
  const attempt = attempts.find((item) => item.id === attemptId);

  if (!attempt) {
    return (
      <div className="card empty-state">
        <span className="empty-icon">
          <BarChart3 size={30} aria-hidden="true" />
        </span>
        <h1>Session not found</h1>
        <p>
          This session is not saved in this account or browser. It may belong to a different
          account or a different device.
        </p>
        <div className="empty-actions">
          <Link href="/history" className="btn btn-primary">
            <ArrowLeft size={17} aria-hidden="true" /> Back to score history
          </Link>
          <Link href="/practice" className="btn btn-secondary">
            Start practising
          </Link>
        </div>
      </div>
    );
  }

  const paper = getPaperById(attempt.paperId) ?? getDefaultPaper();

  return <AttemptReview attempt={attempt} paper={paper} justCompleted={justCompleted} />;
}

export default function AttemptPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading session review…" />}>
      <AttemptPageContent />
    </Suspense>
  );
}
