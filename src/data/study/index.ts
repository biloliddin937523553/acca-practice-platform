import { frStudyContent } from './fr';
import { txStudyContent } from './tx';
import { kaplanFrStudyContent } from './kaplan/fr';
import { kaplanTxStudyContent } from './kaplan/tx';
import { bppFrStudyContent } from './bpp/fr';
import { bppTxStudyContent } from './bpp/tx';
import type {
  NoteBlock,
  StudyChapter,
  StudyPaperId,
  StudySection,
  StudySubSection,
} from './types';

export type { NoteBlock, StudyChapter, StudyPaperId, StudySection, StudySubSection };

/** Chapter lists for each paper, in study order. */
export const STUDY_CONTENT: Record<StudyPaperId, StudyChapter[]> = {
  fr: frStudyContent,
  tx: txStudyContent,
  'kaplan-fr': kaplanFrStudyContent,
  'kaplan-tx': kaplanTxStudyContent,
  'bpp-fr': bppFrStudyContent,
  'bpp-tx': bppTxStudyContent,
};

export const STUDY_PAPERS: Record<
  StudyPaperId,
  { code: string; name: string; paperId: 'FR' | 'TX-UK'; publisher: string }
> = {
  fr: { code: 'FR', name: 'Financial Reporting', paperId: 'FR', publisher: 'Original' },
  tx: { code: 'TX', name: 'Taxation – United Kingdom', paperId: 'TX-UK', publisher: 'Original' },
  'kaplan-fr': {
    code: 'FR',
    name: 'Financial Reporting',
    paperId: 'FR',
    publisher: 'Kaplan',
  },
  'kaplan-tx': {
    code: 'TX',
    name: 'Taxation – United Kingdom',
    paperId: 'TX-UK',
    publisher: 'Kaplan',
  },
  'bpp-fr': {
    code: 'FR',
    name: 'Financial Reporting',
    paperId: 'FR',
    publisher: 'BPP',
  },
  'bpp-tx': {
    code: 'TX',
    name: 'Taxation – United Kingdom',
    paperId: 'TX-UK',
    publisher: 'BPP',
  },
};

export const STUDY_PAPER_IDS: StudyPaperId[] = ['fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx'];

export function isStudyPaperId(value: string | null | undefined): value is StudyPaperId {
  return (
    value === 'fr' ||
    value === 'tx' ||
    value === 'kaplan-fr' ||
    value === 'kaplan-tx' ||
    value === 'bpp-fr' ||
    value === 'bpp-tx'
  );
}

/** Question-bank paper id ("FR" or "TX-UK") for a study paper. */
export function studyQuestionPaperId(paper: StudyPaperId): 'FR' | 'TX-UK' {
  return STUDY_PAPERS[paper].paperId;
}

/** Study paper id for a question-bank paper id. */
export function studyPaperForQuestionPaper(paperId: string | null | undefined): StudyPaperId {
  return paperId === 'TX-UK' ? 'tx' : 'fr';
}

export function getStudyChapters(paper: StudyPaperId): StudyChapter[] {
  return STUDY_CONTENT[paper];
}

export interface FlatSection {
  paper: StudyPaperId;
  chapter: StudyChapter;
  section: StudySection;
  /** Position in the paper order, from 0. */
  index: number;
}

/** Every section of a paper in reading order, with the chapter that owns it. */
export function getFlatSections(paper: StudyPaperId): FlatSection[] {
  const list: FlatSection[] = [];
  for (const chapter of STUDY_CONTENT[paper]) {
    for (const section of chapter.sections) {
      list.push({ paper, chapter, section, index: list.length });
    }
  }
  return list;
}

export function findSection(paper: StudyPaperId, sectionId: string): FlatSection | null {
  const wanted = sectionId.trim();
  return getFlatSections(paper).find((item) => item.section.id === wanted) ?? null;
}

export function sectionReaderHref(
  paper: StudyPaperId,
  sectionId: string,
  subsectionId?: string | null,
): string {
  const base = `/study/${paper}/section/${encodeURIComponent(sectionId)}`;
  return subsectionId ? `${base}#${subsectionId}` : base;
}

export function chapterListHref(paper: StudyPaperId, chapterNumber?: number): string {
  const paperId = studyQuestionPaperId(paper);
  return chapterNumber
    ? `/study?paper=${paperId}&view=chapters&tab=toc&chapter=${chapterNumber}`
    : `/study?paper=${paperId}`;
}

export function chapterLabel(chapter: StudyChapter): string {
  return `Chapter ${chapter.number}: ${chapter.title}`;
}

export function chapterSectionsCount(chapter: StudyChapter): number {
  return chapter.sections.reduce((total, section) => total + section.subsections.length, 0);
}

export function totalSections(chapters: StudyChapter[]): number {
  return chapters.reduce((total, chapter) => total + chapter.sections.length, 0);
}

export function totalSubsections(chapters: StudyChapter[]): number {
  return chapters.reduce((total, chapter) => total + chapterSectionsCount(chapter), 0);
}

/** Plain text of one content block, used by search and flashcard building. */
export function blockText(block: NoteBlock): string {
  switch (block.kind) {
    case 'p':
    case 'h':
    case 'tip':
    case 'example':
      return block.text;
    case 'list':
      return block.items.join(' ');
    case 'table':
      return [block.headers.join(' '), ...block.rows.map((row) => row.join(' '))].join(' ');
    default:
      return '';
  }
}

export function subsectionText(subsection: StudySubSection): string {
  return subsection.blocks.map(blockText).join(' ');
}

export function sectionText(section: StudySection): string {
  return section.subsections.map(subsectionText).join(' ');
}

export interface StudySearchResult {
  paper: StudyPaperId;
  chapterNumber: number;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  /** Set when the match is a sub-section; null for a section-level match. */
  subsectionId: string | null;
  title: string;
  snippet: string;
}

function makeSnippet(text: string, terms: string[]): string {
  const lower = text.toLowerCase();
  let position = -1;
  for (const term of terms) {
    const found = lower.indexOf(term);
    if (found >= 0 && (position < 0 || found < position)) position = found;
  }
  if (position < 0 || text.length <= 170) return text.length > 190 ? `${text.slice(0, 187)}…` : text;
  const start = Math.max(0, position - 60);
  const end = Math.min(text.length, start + 170);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
}

/**
 * Finds sections and sub-sections in both papers by title and note text.
 * Every search term must appear somewhere in the entry.
 */
export function searchStudy(query: string): StudySearchResult[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
  if (terms.length === 0) return [];

  const results: StudySearchResult[] = [];
  for (const paper of STUDY_PAPER_IDS) {
    for (const chapter of STUDY_CONTENT[paper]) {
      for (const section of chapter.sections) {
        const sectionEntry = `${chapter.title} ${section.id} ${section.title}`.toLowerCase();
        if (terms.every((term) => sectionEntry.includes(term))) {
          const text = sectionText(section);
          results.push({
            paper,
            chapterNumber: chapter.number,
            chapterTitle: chapter.title,
            sectionId: section.id,
            sectionTitle: section.title,
            subsectionId: null,
            title: `${section.id} ${section.title}`,
            snippet: makeSnippet(text, terms),
          });
        }
        for (const subsection of section.subsections) {
          const text = subsectionText(subsection);
          const haystack = `${chapter.title} ${section.title} ${subsection.id} ${subsection.title} ${text}`.toLowerCase();
          if (!terms.every((term) => haystack.includes(term))) continue;
          results.push({
            paper,
            chapterNumber: chapter.number,
            chapterTitle: chapter.title,
            sectionId: section.id,
            sectionTitle: section.title,
            subsectionId: subsection.id,
            title: `${subsection.id} ${subsection.title}`,
            snippet: makeSnippet(text, terms),
          });
        }
      }
    }
  }
  return results;
}

export interface StudyFlashcard {
  id: string;
  front: string;
  back: string;
}

function trimSentence(text: string, maxLength = 260): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength);
  const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return lastStop > 80 ? cut.slice(0, lastStop + 1) : `${cut.trimEnd()}…`;
}

/** Mental summary of one sub-section for a flashcard back. */
function subsectionAnswer(subsection: StudySubSection): string {
  const firstList = subsection.blocks.find((block) => block.kind === 'list');
  if (firstList && firstList.kind === 'list') {
    return trimSentence(firstList.items.slice(0, 3).join('; '));
  }
  const firstParagraph = subsection.blocks.find((block) => block.kind === 'p');
  if (firstParagraph && firstParagraph.kind === 'p') return trimSentence(firstParagraph.text);
  const tip = subsection.blocks.find((block) => block.kind === 'tip');
  if (tip && tip.kind === 'tip') return trimSentence(tip.text);
  return trimSentence(subsection.title);
}

/**
 * Builds a short flashcard set for one chapter from its own notes.
 * Front: the section title. Back: the key points of that section.
 */
export function chapterFlashcards(chapter: StudyChapter): StudyFlashcard[] {
  const cards: StudyFlashcard[] = [];
  for (const section of chapter.sections) {
    const parts: string[] = [];
    for (const subsection of section.subsections.slice(0, 2)) {
      parts.push(subsectionAnswer(subsection));
      if (parts.join(' ').length > 300) break;
    }
    if (parts.length === 0) continue;
    cards.push({
      id: `${chapter.number}-${section.id}`,
      front: `${section.id} ${section.title}`,
      back: trimSentence(parts.join(' '), 340),
    });
    if (cards.length >= 10) break;
  }
  return cards;
}

export function studyStats(): Record<StudyPaperId, { chapters: number; sections: number; subsections: number }> {
  const result = {} as Record<StudyPaperId, { chapters: number; sections: number; subsections: number }>;
  for (const paper of STUDY_PAPER_IDS) {
    const chapters = STUDY_CONTENT[paper];
    result[paper] = {
      chapters: chapters.length,
      sections: totalSections(chapters),
      subsections: totalSubsections(chapters),
    };
  }
  return result;
}
