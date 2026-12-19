import { DEFAULT_PAPER_ID, getPaperById, getPaperByTopicId, papers } from '@/data/papers';
import type { Paper, Question, Topic, WrittenQuestion } from '@/types';

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function getDefaultPaper(): Paper {
  const paper = getPaperById(DEFAULT_PAPER_ID);
  if (!paper) {
    throw new Error('No papers are registered.');
  }
  return paper;
}

export function getPaperOrThrow(paperId: string = DEFAULT_PAPER_ID): Paper {
  const paper = getPaperById(paperId);
  if (!paper) {
    throw new Error(`Unknown paper: ${paperId}`);
  }
  return paper;
}

export function getTopic(paper: Paper, topicId: string): Topic | undefined {
  return paper.topics.find((topic) => topic.id === topicId);
}

export function getPaperForTopic(topicId: string): Paper | undefined {
  return getPaperByTopicId(topicId);
}

export function getChapter(paper: Paper, topicId: string, chapterId: string) {
  return getTopic(paper, topicId)?.chapters?.find((chapter) => chapter.id === chapterId);
}

export function getWrittenQuestion(paper: Paper, questionId: string): WrittenQuestion | undefined {
  return paper.writtenQuestions?.find((question) => question.id === questionId);
}

/**
 * Builds the TX-UK real exam structure: 15 Section A OT questions spread
 * across all topics, then the three case studies with five items each, then
 * the Section C written questions (kept separately in paper.writtenQuestions).
 */
export function buildRealMockQuestions(paper: Paper): Question[] {
  const spec = paper.realMock;
  if (!spec) return [];

  const sectionA = shuffle(paper.questions.filter((question) => question.section === 'A'));
  const picked: Question[] = [];
  const byTopic = new Map<string, Question[]>();
  for (const question of sectionA) {
    const list = byTopic.get(question.topicId) ?? [];
    list.push(question);
    byTopic.set(question.topicId, list);
  }
  // Spread the Section A questions across topics where possible.
  const topicOrder = shuffle(Array.from(byTopic.keys()));
  const maxRound = Math.max(0, ...Array.from(byTopic.values()).map((list) => list.length));
  for (let round = 0; round < maxRound && picked.length < spec.sectionAQuestions; round += 1) {
    for (const topicId of topicOrder) {
      const list = byTopic.get(topicId) ?? [];
      if (round < list.length && picked.length < spec.sectionAQuestions) {
        picked.push(list[round]);
      }
    }
  }

  const caseIds = Array.from(
    new Set(
      paper.questions
        .filter((question) => question.section === 'B' && question.caseId)
        .map((question) => question.caseId as string),
    ),
  ).slice(0, spec.sectionACaseCount);

  const sectionB: Question[] = [];
  for (const caseId of caseIds) {
    const items = paper.questions
      .filter((question) => question.caseId === caseId)
      .slice(0, spec.sectionACaseItems);
    sectionB.push(...items);
  }

  return [...picked, ...sectionB];
}

export function getQuestionsForTopic(paper: Paper, topicId: string): Question[] {
  return paper.questions.filter((question) => question.topicId === topicId);
}

export function getQuestionsByIds(paper: Paper, ids: string[]): Question[] {
  const byId = new Map(paper.questions.map((question) => [question.id, question]));
  return ids
    .map((id) => byId.get(id))
    .filter((question): question is Question => Boolean(question));
}

export function getQuestion(paper: Paper, questionId: string): Question | undefined {
  return paper.questions.find((question) => question.id === questionId);
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Parses a learner's numeric input. Returns null if it is not a number. */
export function parseNumericInput(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const cleaned = raw
    .trim()
    .replace(/[£$€,\s]/g, '')
    .replace(/%$/, '')
    .replace(/[^0-9.-]/g, '');
  if (cleaned === '' || cleaned === '-' || cleaned === '.' || cleaned === '-.') {
    return null;
  }
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function formatCorrectAnswer(question: Question): string {
  if (question.type === 'mcq') {
    const index = question.correctOption ?? -1;
    const option = question.options?.[index];
    return option ? `${OPTION_LETTERS[index]}. ${option}` : '—';
  }
  const spec = question.numeric;
  if (!spec) return '—';
  const decimals = spec.decimals ?? 0;
  return `${spec.prefix ?? ''}${formatNumber(spec.answer, decimals)}${spec.suffix ?? ''}`;
}

/** Formats a stored answer for display on the review screen. */
export function formatUserAnswer(question: Question, selectedAnswer: string | null): string {
  if (selectedAnswer == null || selectedAnswer === '') return 'Not answered';
  if (question.type === 'mcq') {
    const index = Number(selectedAnswer);
    const option = question.options?.[index];
    return option ? `${OPTION_LETTERS[index]}. ${option}` : 'Not answered';
  }
  const value = parseNumericInput(selectedAnswer);
  if (value == null) return selectedAnswer;
  const spec = question.numeric;
  const decimals = spec?.decimals ?? 0;
  return `${spec?.prefix ?? ''}${formatNumber(value, decimals)}${spec?.suffix ?? ''}`;
}

export function isCorrectAnswer(question: Question, selectedAnswer: string | null): boolean {
  if (selectedAnswer == null || selectedAnswer === '') return false;
  if (question.type === 'mcq') {
    return selectedAnswer === String(question.correctOption);
  }
  const value = parseNumericInput(selectedAnswer);
  const spec = question.numeric;
  if (value == null || !spec) return false;
  return Math.abs(value - spec.answer) <= spec.tolerance + 1e-9;
}

/** Shuffles an array (Fisher-Yates) without changing the input. */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a mock paper with a spread across topics: each topic contributes
 * in turn before any topic contributes a second question.
 */
export function buildMockQuestions(paper: Paper, size: number): Question[] {
  const byTopic = paper.topics.map((topic) => shuffle(getQuestionsForTopic(paper, topic.id)));
  const picked: Question[] = [];
  let round = 0;
  let addedInRound = true;

  while (picked.length < size && addedInRound) {
    addedInRound = false;
    const order = shuffle(byTopic.map((_, index) => index));
    for (const topicIndex of order) {
      const pool = byTopic[topicIndex];
      if (round < pool.length && picked.length < size) {
        picked.push(pool[round]);
        addedInRound = true;
      }
    }
    round += 1;
  }

  return shuffle(picked);
}

export function paperStats(paper: Paper) {
  return {
    totalQuestions: paper.questions.length,
    totalTopics: paper.topics.length,
    mcqCount: paper.questions.filter((q) => q.type === 'mcq').length,
    numericCount: paper.questions.filter((q) => q.type === 'numeric').length,
  };
}

export { papers, getPaperById, getPaperByTopicId };
export type { Paper, Question, Topic, WrittenQuestion };
