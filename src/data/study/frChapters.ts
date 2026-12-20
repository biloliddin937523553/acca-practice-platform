/**
 * FR Study Hub chapter list from the Kaplan ACCA FR Study Text 2026-27 contents page.
 * Only chapter titles and printed page numbers are stored here. No book text is stored.
 * In the PDF, PDF page = printed page + 1 (printed page 1 is PDF page 2).
 */
export interface FrStudyChapter {
  number: number;
  title: string;
  printedStart: number;
  /** Last printed page of the chapter, or null when the end is not known. */
  printedEnd: number | null;
}

const FR_CHAPTERS: Omit<FrStudyChapter, 'printedEnd'>[] = [
  { number: 1, title: 'Published financial statements', printedStart: 1 },
  { number: 2, title: 'Tangible non-current assets', printedStart: 23 },
  { number: 3, title: 'Intangible assets', printedStart: 61 },
  { number: 4, title: 'Impairment of assets', printedStart: 75 },
  { number: 5, title: 'Non-current assets held for sale and discontinued operations', printedStart: 97 },
  { number: 6, title: 'A conceptual and regulatory framework', printedStart: 117 },
  { number: 7, title: 'Conceptual framework: Measurement', printedStart: 145 },
  { number: 8, title: 'Other standards', printedStart: 159 },
  { number: 9, title: 'Foreign currency', printedStart: 181 },
  { number: 10, title: 'Revenue', printedStart: 191 },
  { number: 11, title: 'Leases', printedStart: 229 },
  { number: 12, title: 'Financial assets and financial liabilities', printedStart: 249 },
  { number: 13, title: 'Taxation', printedStart: 285 },
  { number: 14, title: 'Earnings per share', printedStart: 311 },
  { number: 15, title: 'IAS 37 and IAS 10', printedStart: 343 },
  { number: 16, title: 'Statement of cash flows', printedStart: 371 },
  { number: 17, title: 'Principles of consolidated financial statements', printedStart: 417 },
  { number: 18, title: 'Consolidated statement of financial position', printedStart: 429 },
  { number: 19, title: 'Consolidated statement of profit or loss', printedStart: 489 },
  { number: 20, title: 'Associates', printedStart: 525 },
  { number: 21, title: 'Group disposals', printedStart: 561 },
  { number: 22, title: 'Interpretation of financial statements', printedStart: 583 },
  { number: 23, title: 'Employability and technology skills', printedStart: 653 },
  { number: 24, title: 'Appendix 1: Published financial statements', printedStart: 663 },
  { number: 25, title: 'Appendix 2: Objective case questions', printedStart: 695 },
  { number: 26, title: 'References', printedStart: 729 },
];

export const frStudyChapters: FrStudyChapter[] = FR_CHAPTERS.map((chapter, index) => {
  const next = FR_CHAPTERS[index + 1];
  return {
    ...chapter,
    // Each chapter runs to the page before the next chapter starts.
    // Chapter 26 ends before the Index. The contents list gives no printed page
    // for the Index, so its end is left open rather than guessed.
    printedEnd: next ? next.printedStart - 1 : null,
  };
});
