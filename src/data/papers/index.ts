import type { Paper, Question } from '@/types';
import { frPaper } from './fr';
import { txUkPaper } from './tx-uk';

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mixes the option order of every MCQ with a fixed shuffle per question id.
 * The same order is used everywhere (session, review list, score history), so
 * stored answer indexes stay correct, and the correct option is not always in
 * the same place or the longest option.
 */
function mixQuestionOptions(question: Question): Question {
  if (question.type !== 'mcq' || !question.options || question.options.length < 2) {
    return question;
  }
  const random = seededRandom(hashString(question.id));
  const order = question.options.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const correct = question.correctOption ?? 0;
  const options = order.map((index) => question.options?.[index] ?? '');
  const correctOption = order.indexOf(correct);
  return { ...question, options, correctOption };
}

function mixPaperOptions(paper: Paper): Paper {
  return { ...paper, questions: paper.questions.map(mixQuestionOptions) };
}

/**
 * Every paper is just data. To add a paper, create its topics, questions and
 * optional written questions, build a Paper object, and add it to this list.
 * Pages read from this registry instead of hard-coding a paper.
 */
export const papers: Paper[] = [mixPaperOptions(frPaper), mixPaperOptions(txUkPaper)];

export const DEFAULT_PAPER_ID = papers[0].id;

export function getPaperById(paperId: string): Paper | undefined {
  return papers.find((paper) => paper.id === paperId);
}

/** Finds the paper that owns a topic id (topic ids are unique across papers). */
export function getPaperByTopicId(topicId: string): Paper | undefined {
  return papers.find((paper) => paper.topics.some((topic) => topic.id === topicId));
}
