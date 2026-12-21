'use client';

import { useParams } from 'next/navigation';
import { StudySectionReader } from '@/components/StudySectionReader';
import '../../../study.css';

export default function KaplanTxSectionPage() {
  const params = useParams<{ sectionId: string }>();
  const raw = Array.isArray(params?.sectionId) ? params.sectionId[0] : params?.sectionId;
  return <StudySectionReader paper="kaplan-tx" rawSectionId={raw ?? ''} />;
}
