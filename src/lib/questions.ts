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

export function getTopic(paper: Paper, topicId: string): Topic | undefined {
  return paper.topics.find((topic) => topic.id === topicId);
}

export function getPaperForTopic(topicId: string): Paper | undefined {
  return getPaperByTopicId(topicId);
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

function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Parses a learner's numeric input. Returns null if it is not a number.
 *
 * Both a dot and a comma are accepted as the decimal separator:
 * - "2,5" and "1,25" are read as 2.5 and 1.25 (one comma, 1 or 2 digits after it);
 * - "2,500" is read as 2500 (a comma with 3 digits after it is a thousands separator);
 * - when both a dot and a comma appear, the last one is the decimal separator;
 * - currency symbols, spaces and a trailing percent sign are ignored.
 */
export function parseNumericInput(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  let text = String(raw)
    .trim()
    .replace(/[\s\u00a0]/g, '')
    .replace(/[£$€]/g, '')
    .replace(/%$/, '');
  if (text === '') return null;

  let sign = '';
  if (text.startsWith('-')) {
    sign = '-';
    text = text.slice(1);
  } else if (text.startsWith('+')) {
    text = text.slice(1);
  }
  // Allow a trailing unit word, for example "60 days" or "6 times".
  text = text.replace(/[a-zA-Z]+$/, '');
  if (text === '' || !/^[\d.,]+$/.test(text) || !/\d/.test(text)) return null;

  const dots = (text.match(/\./g) ?? []).length;
  const commas = (text.match(/,/g) ?? []).length;
  let normalised: string;

  if (dots > 0 && commas > 0) {
    // Both separators are present. The last one is the decimal separator.
    const lastDot = text.lastIndexOf('.');
    const lastComma = text.lastIndexOf(',');
    if (lastDot > lastComma) {
      const [whole, fraction, ...rest] = text.split('.');
      if (rest.length > 0 || fraction.length === 0) return null;
      if (whole.includes(',') && !/^\d{1,3}(,\d{3})*$/.test(whole)) return null;
      normalised = `${whole.replace(/,/g, '')}.${fraction}`;
    } else {
      const [whole, fraction, ...rest] = text.split(',');
      if (rest.length > 0 || fraction.length === 0) return null;
      if (whole.includes('.') && !/^\d{1,3}(\.\d{3})*$/.test(whole)) return null;
      normalised = `${whole.replace(/\./g, '')}.${fraction}`;
    }
  } else if (dots > 0) {
    if (dots > 1) {
      // Several dots can only be thousands separators, for example 1.234.567.
      if (!/^\d{1,3}(\.\d{3})+$/.test(text)) return null;
      normalised = text.replace(/\./g, '');
    } else {
      if (text.startsWith('.') && text.length === 1) return null;
      normalised = text;
    }
  } else if (commas > 0) {
    if (commas > 1) {
      // Several commas can only be thousands separators, for example 1,234,567.
      if (!/^\d{1,3}(,\d{3})+$/.test(text)) return null;
      normalised = text.replace(/,/g, '');
    } else {
      const [whole, fraction] = text.split(',');
      if (fraction.length === 0) return null;
      if (fraction.length === 3) {
        // One comma with three digits after it is a thousands separator: 2,500 = 2500.
        normalised = `${whole}${fraction}`;
      } else if (fraction.length <= 2) {
        // One comma with one or two digits after it is a decimal comma: 2,5 = 2.5.
        normalised = `${whole === '' ? '0' : whole}.${fraction}`;
      } else {
        return null;
      }
    }
  } else {
    normalised = text;
  }

  const value = Number(`${sign}${normalised}`);
  return Number.isFinite(value) ? value : null;
}

/** Formats a number the learner typed, keeping the value they entered. */
export function formatRecognisedNumber(value: number): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(value);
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
  // Show the number that was recognised, not rounded to the answer's decimal places.
  return `${spec?.prefix ?? ''}${formatRecognisedNumber(value)}${spec?.suffix ?? ''}`;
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
