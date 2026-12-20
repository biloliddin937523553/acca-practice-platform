'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { StudySession } from '@/components/StudySession';
import { getPaperForTopic, getQuestionsForTopic, getTopic } from '@/lib/questions';

export default function PracticeTopicPage() {
  const params = useParams<{ topicId: string }>();
  const { ready } = useProgress();

  if (!ready) return <LoadingState label="Loading questions…" />;

  const topicId = Array.isArray(params.topicId) ? params.topicId[0] : params.topicId;
  const paper = getPaperForTopic(topicId ?? '');
  const topic = paper ? getTopic(paper, topicId ?? '') : undefined;
  const questions = paper && topic ? getQuestionsForTopic(paper, topic.id) : [];

  if (!paper || !topic || questions.length === 0) {
    return (
      <div className="card empty-state">
        <h1>Topic not found</h1>
        <p>This topic does not exist in the paper list yet.</p>
        <Link href="/practice" className="btn btn-primary">
          <ArrowLeft size={17} aria-hidden="true" /> Back to topics
        </Link>
      </div>
    );
  }

  const taxYearNote = paper.taxYear ? `Tax year ${paper.taxYear} · ` : '';
  const subtitle = `${questions.length} questions · ${taxYearNote}instant feedback · every answer saved as you go`;

  return (
    <StudySession
      key={topic.id}
      questions={questions}
      paper={paper}
      mode="practice"
      topicId={topic.id}
      title={topic.title}
      subtitle={subtitle}
      exitHref={`/practice?paper=${paper.id}`}
    />
  );
}
