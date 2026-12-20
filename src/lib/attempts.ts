import type {
  Attempt,
  AttemptAnswer,
  AttemptMode,
  Paper,
  QuestionProgressEntry,
} from '@/types';

export const MODE_LABELS: Record<AttemptMode, string> = {
  practice: 'Practice',
  mock: 'Mock exam',
  review: 'Review session',
};

export function modeLabel(mode: AttemptMode): string {
  return MODE_LABELS[mode] ?? mode;
}

export function topicName(paper: Paper, topicId: string | null): string {
  if (!topicId) return 'All topics';
  return paper.topics.find((topic) => topic.id === topicId)?.shortTitle ?? topicId;
}

export function attemptTitle(paper: Paper, attempt: Attempt): string {
  if (attempt.mode === 'mock') {
    return attempt.topicId === 'real-exam' ? 'Real exam mock' : 'Mock exam';
  }
  if (attempt.mode === 'review') return 'Review session';
  return topicName(paper, attempt.topicId);
}

export function percent(score: number, total: number): number {
  if (!total) return 0;
  return Math.round((score / total) * 100);
}

export function scoreTone(value: number): 'good' | 'mid' | 'low' {
  if (value >= 80) return 'good';
  if (value >= 60) return 'mid';
  return 'low';
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  if (minutes < 60) return `${minutes}m ${remaining}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

/** Human-readable relative time for admin lists and audit entries. */
export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return 'never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'never';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 30) return 'just now';
  if (seconds < 90) return '1 minute ago';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 7200) return '1 hour ago';
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 172800) return '1 day ago';
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Returns the most recent answer for each question (attempts must be newest first). */
export function latestAnswersByQuestion(attempts: Attempt[]): Map<string, AttemptAnswer> {
  const sorted = [...attempts].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );
  const latest = new Map<string, AttemptAnswer>();
  for (const attempt of sorted) {
    for (const answer of attempt.answers) {
      if (!latest.has(answer.questionId)) latest.set(answer.questionId, answer);
    }
  }
  return latest;
}

export interface TopicProgress {
  topicId: string;
  total: number;
  attempted: number;
  correct: number;
  accuracy: number;
  practisedPercent: number;
}

export interface PaperProgress {
  totalQuestions: number;
  attempted: number;
  correct: number;
  accuracy: number;
  practisedPercent: number;
  topics: TopicProgress[];
}

export function paperProgress(
  paper: Paper,
  allAttempts: Attempt[],
  progressEntries?: QuestionProgressEntry[],
): PaperProgress {
  const attempts = allAttempts.filter((attempt) => attempt.paperId === paper.id);
  const latest = latestAnswersByQuestion(attempts);
  const questionsById = new Map(paper.questions.map((question) => [question.id, question]));

  // Merge answers saved straight away during a session (even if the session was left early).
  if (progressEntries) {
    const latestAttemptAt = new Map<string, number>();
    for (const attempt of attempts) {
      const time = new Date(attempt.completedAt).getTime();
      for (const answer of attempt.answers) {
        const current = latestAttemptAt.get(answer.questionId) ?? -Infinity;
        if (time > current) latestAttemptAt.set(answer.questionId, time);
      }
    }
    for (const entry of progressEntries) {
      if (entry.paperId !== paper.id || !questionsById.has(entry.questionId)) continue;
      const savedAt = new Date(entry.answeredAt).getTime();
      if (savedAt >= (latestAttemptAt.get(entry.questionId) ?? -Infinity)) {
        latest.set(entry.questionId, {
          questionId: entry.questionId,
          selectedAnswer: entry.selectedAnswer,
          isCorrect: entry.isCorrect,
          ...(entry.guessed ? { guessed: true } : {}),
        });
      }
    }
  }

  const topics: TopicProgress[] = paper.topics.map((topic) => {
    const questions = paper.questions.filter((question) => question.topicId === topic.id);
    let attempted = 0;
    let correct = 0;
    for (const question of questions) {
      const answer = latest.get(question.id);
      if (answer) {
        attempted += 1;
        if (answer.isCorrect) correct += 1;
      }
    }
    return {
      topicId: topic.id,
      total: questions.length,
      attempted,
      correct,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
      practisedPercent: questions.length ? Math.round((attempted / questions.length) * 100) : 0,
    };
  });

  let attempted = 0;
  let correct = 0;
  for (const [questionId, answer] of latest.entries()) {
    if (!questionsById.has(questionId)) continue;
    attempted += 1;
    if (answer.isCorrect) correct += 1;
  }

  return {
    totalQuestions: paper.questions.length,
    attempted,
    correct,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    practisedPercent: paper.questions.length
      ? Math.round((attempted / paper.questions.length) * 100)
      : 0,
    topics,
  };
}
