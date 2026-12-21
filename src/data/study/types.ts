/**
 * Study Hub content types.
 * All notes are original revision notes written for this app. No book text is stored here.
 */

export type StudyPaperId = 'fr' | 'tx' | 'kaplan-fr' | 'kaplan-tx' | 'bpp-fr' | 'bpp-tx';

/** A small content block inside a note sub-section. */
export type NoteBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'tip'; text: string }
  | { kind: 'example'; text: string };

export interface StudySubSection {
  /** Numbered id, for example "1.1.1" or "A1.1.1". */
  id: string;
  title: string;
  blocks: NoteBlock[];
}

export interface StudySection {
  /** Numbered id, for example "1.1" or "A1.1". Used in the reader URL. */
  id: string;
  title: string;
  subsections: StudySubSection[];
}

export interface StudyChapter {
  /** Chapter number shown in the Study Hub. */
  number: number;
  /** Syllabus code for TX-UK chapters, for example "B2". FR chapters have no code. */
  code?: string;
  title: string;
  /** Existing practice topic that matches this chapter, or null when there is no quiz yet. */
  practiceTopicId: string | null;
  sections: StudySection[];
}
