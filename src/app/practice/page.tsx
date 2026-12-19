'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Clock3,
  Compass,
  FileText,
  GitMerge,
  Layers,
  LineChart,
  Scale,
  Timer,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { PaperTabs } from '@/components/PaperTabs';
import { useProgress } from '@/components/ProgressProvider';
import { paperProgress } from '@/lib/attempts';
import {
  getDefaultPaper,
  getPaperById,
  getQuestionsForTopic,
  type Paper,
} from '@/lib/questions';

const TOPIC_ICONS: Record<string, typeof Compass> = {
  'conceptual-framework': Compass,
  'ifrs-standards': Layers,
  'financial-statements': FileText,
  'consolidated-statements': GitMerge,
  'analysis-interpretation': LineChart,
  ethics: Scale,
  'tx-a-system': Scale,
  'tx-b-income-tax': LineChart,
  'tx-c-cgt': Layers,
  'tx-d-iht': FileText,
  'tx-e-corporation-tax': GitMerge,
  'tx-f-vat': Compass,
};

function PracticeIndex({ paper }: { paper: Paper }) {
  const { attempts, supabaseEnabled, dataSource } = useProgress();
  const progress = paperProgress(paper, attempts);
  const progressByTopic = new Map(progress.topics.map((item) => [item.topicId, item]));

  return (
    <>
      <PaperTabs currentPaperId={paper.id} basePath="/practice" />

      <div className="page-head">
        <div>
          <p className="eyebrow">Practice mode · {paper.code}</p>
          <h1 className="page-title">Choose a topic</h1>
          <p className="page-subtitle">
            Work through one syllabus area at a time. You get instant feedback and a short
            explanation after every question.
          </p>
        </div>
        <Link href={`/mock?paper=${paper.id}`} className="btn btn-secondary">
          <Timer size={17} aria-hidden="true" /> Try a timed mock
        </Link>
      </div>

      {paper.taxYear ? (
        <div className="card info-strip paper-rates-strip">
          <div className="info-strip-icon">
            <FileText size={20} aria-hidden="true" />
          </div>
          <div>
            <h3>
              Tax year {paper.taxYear} — Finance Act 2025
            </h3>
            <p>{paper.ratesNote}</p>
            <p>
              Questions that use rates and allowances show the tax year. All questions are original
              practice material written for this project.
            </p>
          </div>
        </div>
      ) : null}

      {dataSource === 'local' && supabaseEnabled ? (
        <div className="banner banner-info">
          <Clock3 size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>You are practising in local mode.</strong>
            <span>Sign in to save your scores to your account and join a class group.</span>
          </div>
          <Link href="/login" className="btn btn-secondary btn-sm">
            Sign in
          </Link>
        </div>
      ) : null}

      <div className="topic-grid">
        {paper.topics.map((topic) => {
          const questions = getQuestionsForTopic(paper, topic.id);
          const topicProgress = progressByTopic.get(topic.id);
          const Icon = TOPIC_ICONS[topic.id] ?? Compass;
          const started = (topicProgress?.attempted ?? 0) > 0;
          return (
            <div key={topic.id} className="card topic-card topic-card-paper" style={{ ['--accent' as string]: topic.accent }}>
              <div className="topic-card-top">
                <span className="topic-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="chip chip-soft">{questions.length} questions</span>
              </div>
              <Link href={`/practice/${topic.id}`} className="topic-card-link">
                <h2>{topic.title}</h2>
              </Link>
              <p>{topic.description}</p>

              {topic.chapters && topic.chapters.length > 0 ? (
                <ul className="chapter-list" aria-label={`Chapters in ${topic.title}`}>
                  {topic.chapters.map((chapter) => {
                    const chapterCount = questions.filter(
                      (question) => question.chapterId === chapter.id,
                    ).length;
                    return (
                      <li key={chapter.id}>
                        <span className="chapter-code">{chapter.id}</span>
                        <span className="chapter-title">{chapter.title}</span>
                        <span className="chapter-count">{chapterCount}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              <div className="topic-card-foot">
                <div className="topic-card-stats">
                  <span>
                    <strong>{topicProgress?.attempted ?? 0}</strong> / {questions.length} seen
                  </span>
                  {started ? (
                    <span>
                      <strong>{topicProgress?.accuracy ?? 0}%</strong> accuracy
                    </span>
                  ) : (
                    <span>Not started</span>
                  )}
                </div>
                <Link href={`/practice/${topic.id}`} className="topic-card-cta">
                  Practise <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="progress-track progress-track-sm">
                <div
                  className="progress-fill"
                  style={{
                    width: `${topicProgress?.practisedPercent ?? 0}%`,
                    background: topic.accent,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card info-strip">
        <div className="info-strip-icon">
          <Compass size={20} aria-hidden="true" />
        </div>
        <div>
          <h3>How practice works</h3>
          <p>
            Select an answer or type a number, then check it. The correct answer and explanation
            appear straight away. A session is saved in your score history when you finish the last
            question. Any question you miss is added to your review list automatically.
          </p>
        </div>
      </div>
    </>
  );
}

function PracticePageContent() {
  const { ready } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Loading practice topics…" />;

  return (
    <div>
      <PracticeIndex paper={paper} />
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<LoadingState label="Loading practice topics…" />}>
      <PracticePageContent />
    </Suspense>
  );
}
