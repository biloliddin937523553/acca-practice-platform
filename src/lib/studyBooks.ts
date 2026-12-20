import type { StudyPaperId } from '@/data/study/types';

export type { StudyPaperId };

export const STUDY_BUCKET = 'study-books';
export const STUDY_MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
export const STUDY_SIGNED_URL_SECONDS = 60 * 10;

export const STUDY_PAPERS: { id: StudyPaperId; code: string; name: string }[] = [
  { id: 'fr', code: 'FR', name: 'Financial Reporting' },
  { id: 'tx', code: 'TX', name: 'Taxation – United Kingdom' },
];

export interface StudyBookRow {
  paper_id: StudyPaperId;
  file_path: string;
  original_name: string | null;
  updated_at: string | null;
  updated_by?: string | null;
}

/** Stable storage path for each paper's private PDF. */
export function studyBookPath(paper: StudyPaperId): string {
  return `${paper}/study-text.pdf`;
}

export function studyPaperCode(paper: StudyPaperId): string {
  return paper === 'fr' ? 'FR' : 'TX';
}

export function studyPaperName(paper: StudyPaperId): string {
  return paper === 'fr' ? 'Financial Reporting' : 'Taxation – United Kingdom';
}

/** PDF page number for a printed book page (PDF page = printed page + 1). */
export function studyPdfPage(printedPage: number): number {
  return printedPage + 1;
}

export function printedPageLabel(chapter: {
  printedStart: number;
  printedEnd: number | null;
}): string {
  if (chapter.printedEnd === null) {
    return `Printed page ${chapter.printedStart} onward`;
  }
  if (chapter.printedEnd === chapter.printedStart) {
    return `Printed page ${chapter.printedStart}`;
  }
  return `Printed pages ${chapter.printedStart}–${chapter.printedEnd}`;
}
