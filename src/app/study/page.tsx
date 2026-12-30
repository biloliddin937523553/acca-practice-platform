'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { StudyHub } from '@/app/study/components/StudyHub';
import { getDefaultPaper, getPaperById } from '@/lib/questions';

function StudyPageContent() {
  const { ready } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Loading Study Hub…" />;

  return (
    <StudyHub
      key={`${paper.id}|${searchParams?.toString() ?? ''}`}
      paperId={paper.id === 'TX-UK' ? 'TX-UK' : 'FR'}
      publisher={searchParams?.get('publisher') === 'kaplan' ? 'kaplan' : searchParams?.get('publisher') === 'bpp' ? 'bpp' : 'original'}
    />
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Study Hub…" />}>
      <StudyPageContent />
    </Suspense>
  );
}
