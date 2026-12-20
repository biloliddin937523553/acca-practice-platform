import {
  getStudyChapters,
  sectionReaderHref,
  studyPaperForQuestionPaper,
  type StudyChapter,
  type StudySection,
} from '@/data/study';
import type { Question } from '@/types';

export interface StudyLink {
  href: string;
  label: string;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'under',
  'which',
  'what',
  'when',
  'following',
  'statement',
  'correct',
  'true',
  'false',
  'most',
  'best',
  'company',
  'entity',
]);

function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word));
}

function scoreSection(section: StudySection, chapter: StudyChapter, words: string[]): number {
  const sectionTitle = section.title.toLowerCase();
  const chapterTitle = chapter.title.toLowerCase();
  const body = section.subsections
    .map((item) =>
      `${item.title} ${item.blocks
        .map((block) => {
          if (block.kind === 'list') return block.items.join(' ');
          if (block.kind === 'table') {
            return `${block.headers.join(' ')} ${block.rows.flat().join(' ')}`;
          }
          return block.text;
        })
        .join(' ')}`,
    )
    .join(' ')
    .toLowerCase();
  let score = 0;
  for (const word of words) {
    if (sectionTitle.includes(word)) score += 4;
    else if (chapterTitle.includes(word)) score += 2;
    else if (body.includes(word)) score += 1;
  }
  return score;
}

/**
 * Finds the Study Hub section that matches a practice question.
 * TX questions carry a chapter code (for example "B1"), so the match is exact.
 * FR questions are matched by topic, then by the standard tag and prompt words.
 */
export function studyLinkForQuestion(question: Question): StudyLink | null {
  const paper = studyPaperForQuestionPaper(question.paperId);
  const chapters = getStudyChapters(paper).filter(
    (chapter) => chapter.practiceTopicId === question.topicId,
  );
  if (chapters.length === 0) return null;

  let chapter: StudyChapter | undefined;
  if (question.chapterId) {
    chapter = chapters.find((item) => item.code === question.chapterId);
  }

  const makeLink = (owner: StudyChapter, section: StudySection): StudyLink => ({
    href: sectionReaderHref(paper, section.id),
    label: `Revise this in Study Hub: ${section.id} ${section.title}`,
  });

  if (chapter && chapter.sections.length > 0) {
    return makeLink(chapter, chapter.sections[0]);
  }

  const words = keywords(`${question.standard ?? ''} ${question.prompt}`);
  if (words.length > 0) {
    let best: { chapter: StudyChapter; section: StudySection; score: number } | null = null;
    for (const candidate of chapters) {
      for (const section of candidate.sections) {
        const score = scoreSection(section, candidate, words);
        if (!best || score > best.score) best = { chapter: candidate, section, score };
      }
    }
    if (best && best.score >= 2) {
      return makeLink(best.chapter, best.section);
    }
  }

  const first = chapters[0];
  if (first.sections.length === 0) return null;
  return makeLink(first, first.sections[0]);
}
