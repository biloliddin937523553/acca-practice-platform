import type { Paper } from '@/types';
import { frPaper } from './fr';
import { txUkPaper } from './tx-uk';

/**
 * Every paper is just data. To add a paper, create its topics, questions and
 * optional written questions, build a Paper object, and add it to this list.
 * Pages read from this registry instead of hard-coding a paper.
 */
export const papers: Paper[] = [frPaper, txUkPaper];

export const DEFAULT_PAPER_ID = papers[0].id;

export function getPaperById(paperId: string): Paper | undefined {
  return papers.find((paper) => paper.id === paperId);
}

/** Finds the paper that owns a topic id (topic ids are unique across papers). */
export function getPaperByTopicId(topicId: string): Paper | undefined {
  return papers.find((paper) => paper.topics.some((topic) => topic.id === topicId));
}
