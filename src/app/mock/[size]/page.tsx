'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { MockSession } from '@/components/MockSession';
import { TxRealMockSession } from '@/components/TxRealMockSession';
import { getDefaultPaper, papers } from '@/lib/questions';

const ALLOWED_SIZES = [10, 20, 30];

export default function MockSessionPage() {
  const params = useParams<{ size: string }>();
  const rawSize = Array.isArray(params.size) ? params.size[0] : params.size;

  const realMockPaper = papers.find(
    (paper) => paper.realMock && paper.realMock.route === rawSize,
  );
  if (realMockPaper) {
    return <TxRealMockSession key={realMockPaper.id} paper={realMockPaper} />;
  }

  const size = Number(rawSize);
  const paper = getDefaultPaper();

  if (!ALLOWED_SIZES.includes(size)) {
    return (
      <div className="card empty-state">
        <h1>Mock exam not found</h1>
        <p>Choose a 10, 20 or 30 question FR mock exam, or the TX-UK real exam mock.</p>
        <Link href="/mock" className="btn btn-primary">
          <ArrowLeft size={17} aria-hidden="true" /> Choose a mock
        </Link>
      </div>
    );
  }

  return <MockSession key={size} size={size} paper={paper} />;
}
