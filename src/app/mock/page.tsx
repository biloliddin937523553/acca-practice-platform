'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Clock3, FileText, Info, ListChecks, Timer, Trophy } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { PaperTabs } from '@/components/PaperTabs';
import { useProgress } from '@/components/ProgressProvider';
import { attemptTitle, formatShortDate, percent, scoreTone } from '@/lib/attempts';
import { getDefaultPaper, getPaperById } from '@/lib/questions';

const FR_MOCK_OPTIONS = [
  {
    size: 10,
    name: 'Quick mock',
    minutes: 18,
    blurb: 'A short, sharp sitting. Good for a busy day or a first timed attempt.',
    tone: 'teal',
  },
  {
    size: 20,
    name: 'Standard mock',
    minutes: 36,
    blurb: 'A balanced workout across all six FR topics. The best regular check-in.',
    tone: 'amber',
    featured: true,
  },
  {
    size: 30,
    name: 'Long mock',
    minutes: 54,
    blurb: 'A deeper test of stamina and topic coverage before exam week.',
    tone: 'blue',
  },
];

function MockPage() {
  const { ready, attempts } = useProgress();
  const searchParams = useSearchParams();
  const requestedId = searchParams?.get('paper');
  const paper = (requestedId && getPaperById(requestedId)) || getDefaultPaper();

  if (!ready) return <LoadingState label="Loading mock exams…" />;

  const mockAttempts = attempts
    .filter((attempt) => attempt.paperId === paper.id && attempt.mode === 'mock')
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  const best = mockAttempts.reduce(
    (max, attempt) => Math.max(max, percent(attempt.score, attempt.total)),
    0,
  );

  return (
    <div>
      <PaperTabs currentPaperId={paper.id} basePath="/mock" />

      <div className="page-head">
        <div>
          <p className="eyebrow">Timed mock exam · {paper.code}</p>
          <h1 className="page-title">
            {paper.realMock ? 'Sit the TX-UK real exam mock' : 'Sit a mock under exam conditions'}
          </h1>
          <p className="page-subtitle">
            {paper.realMock
              ? `${paper.realMock.description} Tax year ${paper.taxYear}.`
              : `Choose a length. Questions are mixed across all six FR topics. The countdown runs until you submit, or until time runs out.`}
          </p>
        </div>
        {mockAttempts.length > 0 ? (
          <div className="card best-mock-card">
            <span className="stat-icon stat-amber">
              <Trophy size={20} aria-hidden="true" />
            </span>
            <div>
              <span className="stat-label">Personal best</span>
              <p className="best-mock-value">{best}%</p>
            </div>
          </div>
        ) : null}
      </div>

      {paper.realMock ? (
        <>
          <div className="card tx-real-mock-card">
            <div className="tx-real-mock-head">
              <div>
                <span className="chip chip-amber">
                  <Timer size={14} aria-hidden="true" /> {paper.realMock.timeMinutes / 60} hours ·{' '}
                  {paper.realMock.totalMarks} marks
                </span>
                <h2>{paper.realMock.label}</h2>
                <p>
                  All questions are compulsory, just like the real TX-UK exam. Sections A and B are
                  marked automatically. For Section C you write your answers, then self-mark them
                  against the model answers and marking guide when time is up.
                </p>
              </div>
              <Link href={`/mock/${paper.realMock.route}`} className="btn btn-primary btn-lg">
                Start real exam mock <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>

            <div className="tx-section-grid">
              <div className="tx-section-card">
                <span className="tx-section-label">Section A</span>
                <strong>15 objective-test questions</strong>
                <span>2 marks each · 30 marks</span>
                <p>Multiple choice or numeric entry, drawn from any area of the syllabus.</p>
              </div>
              <div className="tx-section-card">
                <span className="tx-section-label">Section B</span>
                <strong>3 case-style questions</strong>
                <span>5 items × 2 marks each · 30 marks</span>
                <p>
                  Each case has one common scenario with five objective-test items around it (income
                  tax, VAT and corporation tax cases).
                </p>
              </div>
              <div className="tx-section-card">
                <span className="tx-section-label">Section C</span>
                <strong>3 written questions</strong>
                <span>10 + 15 + 15 marks · 40 marks</span>
                <p>
                  One 10-mark question and two 15-mark questions: one on income tax (area B) and one
                  on corporation tax (area E). Self-marked with model answers.
                </p>
              </div>
            </div>
          </div>

          <div className="mock-notes-grid">
            <div className="card info-strip">
              <div className="info-strip-icon">
                <CheckCircle2 size={20} aria-hidden="true" />
              </div>
              <div>
                <h3>How the TX-UK real exam mock works</h3>
                <ul className="tick-list">
                  <li>The timer runs for 3 hours (180 minutes). You can submit early if you finish.</li>
                  <li>Use Previous, Next or the question palette to move around all 33 items.</li>
                  <li>When time runs out, the mock moves to Section C self-marking.</li>
                  <li>Read each model answer, enter your own marks, then save the result.</li>
                  <li>The saved attempt is out of 100 marks and shows the review for Sections A and B plus your written answers and model answers.</li>
                </ul>
              </div>
            </div>
            <div className="card info-strip">
              <div className="info-strip-icon">
                <Info size={20} aria-hidden="true" />
              </div>
              <div>
                <h3>About the real TX-UK exam</h3>
                <p>{paper.examNote}</p>
                <p>
                  Rates and allowances for {paper.taxYear} ({paper.ratesNote})
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="mock-setup-grid">
            {FR_MOCK_OPTIONS.map((option) => (
              <article
                key={option.size}
                className={`card mock-option-card ${option.featured ? 'featured' : ''}`}
              >
                {option.featured ? <span className="mock-featured-tag">Most popular</span> : null}
                <span className={`mock-option-icon mock-icon-${option.tone}`}>
                  <Timer size={23} aria-hidden="true" />
                </span>
                <h2>{option.name}</h2>
                <p className="mock-option-blurb">{option.blurb}</p>
                <div className="mock-facts">
                  <span>
                    <ListChecks size={16} aria-hidden="true" /> {option.size} questions
                  </span>
                  <span>
                    <Clock3 size={16} aria-hidden="true" /> {option.minutes} minutes
                  </span>
                </div>
                <Link href={`/mock/${option.size}`} className="btn btn-primary btn-block">
                  Start {option.name.toLowerCase()} <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          <div className="mock-notes-grid">
            <div className="card info-strip">
              <div className="info-strip-icon">
                <CheckCircle2 size={20} aria-hidden="true" />
              </div>
              <div>
                <h3>How the mock works</h3>
                <ul className="tick-list">
                  <li>Questions come from every FR topic, spread as evenly as the length allows.</li>
                  <li>Move between questions with Previous, Next or the question palette.</li>
                  <li>You can change answers until you submit. There is no feedback during the mock.</li>
                  <li>When the timer reaches zero, the mock submits automatically.</li>
                  <li>You get a score, a full review of every question and an updated review list.</li>
                </ul>
              </div>
            </div>
            <div className="card info-strip">
              <div className="info-strip-icon">
                <FileText size={20} aria-hidden="true" />
              </div>
              <div>
                <h3>About the real FR exam</h3>
                <p>{paper.examNote}</p>
                <p>
                  These mocks use <strong>1.8 minutes per question</strong>, which matches the pace
                  of the objective-test sections. They do not include written Section C questions.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {mockAttempts.length > 0 ? (
        <section aria-label={`Recent ${paper.code} mock exams`}>
          <div className="section-title-row">
            <div>
              <h2 className="section-title">Recent {paper.code} mock exams</h2>
              <p className="section-subtitle">Open any attempt to review every question.</p>
            </div>
            <Link href="/history" className="link-more">
              Full history <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="card history-card">
            <ul className="history-list">
              {mockAttempts.slice(0, 5).map((attempt) => {
                const pct = percent(attempt.score, attempt.total);
                return (
                  <li key={attempt.id}>
                    <Link href={`/attempts/${attempt.id}`} className="history-row">
                      <span className="history-row-main">
                        <span className="history-title">{attemptTitle(paper, attempt)}</span>
                        <span className="history-meta">
                          {formatShortDate(attempt.completedAt)}
                        </span>
                      </span>
                      <span className={`score-chip score-${scoreTone(pct)}`}>
                        {attempt.score}/{attempt.total}
                        <small>{pct}%</small>
                      </span>
                      <span className="history-open">
                        Review <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function MockPageWrapper() {
  return (
    <Suspense fallback={<LoadingState label="Loading mock exams…" />}>
      <MockPage />
    </Suspense>
  );
}
