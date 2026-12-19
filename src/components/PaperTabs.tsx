'use client';

import Link from 'next/link';
import { papers } from '@/lib/questions';

/** Paper switcher shown on the practice and mock pages. */
export function PaperTabs({ currentPaperId, basePath }: { currentPaperId: string; basePath: string }) {
  return (
    <nav className="paper-tabs" aria-label="Choose a paper">
      {papers.map((paper) => {
        const active = paper.id === currentPaperId;
        return (
          <Link
            key={paper.id}
            href={`${basePath}?paper=${paper.id}`}
            className={`paper-tab ${active ? 'active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="paper-tab-code">{paper.code}</span>
            <span className="paper-tab-name">{paper.shortName}</span>
          </Link>
        );
      })}
    </nav>
  );
}
