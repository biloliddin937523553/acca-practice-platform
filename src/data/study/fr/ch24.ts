import type { StudyChapter } from '../types';

export const frChapter24: StudyChapter = {
  number: 24,
  title: 'Appendix 1: Published financial statements',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '24.1',
      title: 'Reading a published annual report',
      subsections: [
        {
          id: '24.1.1',
          title: 'Where the statements and notes fit',
          blocks: [
            {
              kind: 'p',
              text: 'A published annual report contains more than the financial statements. It usually includes a strategic report, a directors\' report, the corporate governance statement, the auditor\'s report and the financial statements with their notes. For FR you mainly need the financial statements, the accounting policies and the detailed notes.',
            },
            {
              kind: 'list',
              items: [
                'The statement of financial position gives a snapshot at one date. The statement of profit or loss and OCI and the statement of cash flows cover a period.',
                'The statement of changes in equity links the two by showing how each reserve moved.',
                'The notes explain the accounting policies and break down the amounts on the face of the statements.',
              ],
            },
          ],
        },
        {
          id: '24.1.2',
          title: 'Using the notes to answer questions',
          blocks: [
            {
              kind: 'p',
              text: 'Exam questions with published accounts give you extracts rather than the whole report. Use the notes to find the detail you need for adjustments, such as the carrying amount of PPE, the tax charge or the split of borrowings.',
            },
            {
              kind: 'list',
              items: [
                'Check the accounting policies for depreciation rates, revenue recognition and consolidation principles.',
                'Use the notes to find items that do not appear on the face of the statements, such as operating lease commitments, contingencies and share-based payments.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '24.2',
      title: 'Preparing published accounts in the exam',
      subsections: [
        {
          id: '24.2.1',
          title: 'Typical adjustments',
          blocks: [
            {
              kind: 'p',
              text: 'Constructed-response questions often give a trial balance with additional information. You make adjustments for accruals and prepayments, depreciation, tax, revaluations, provisions and events after the reporting period, then prepare the required statement.',
            },
            {
              kind: 'list',
              items: [
                'Read the additional information once and mark each item: which statement does it affect, and what is the double entry?',
                'Calculate the tax charge and any deferred tax before you prepare the statement of profit or loss.',
                'For the statement of financial position, ensure total assets equal total equity and liabilities before you move on.',
              ],
            },
          ],
        },
        {
          id: '24.2.2',
          title: 'Marks and presentation',
          blocks: [
            {
              kind: 'p',
              text: 'Give the statements clear headings, show workings beside each figure and use the format expected by the question. Marks are given for the method as well as the final figures.',
            },
            {
              kind: 'list',
              items: [
                'Use the line items required by IAS 1, such as operating profit, finance costs and profit before tax.',
                'Keep comparative figures in a separate column if the question asks for them.',
                'Write a short note for each accounting treatment that needs an explanation.',
              ],
            },
            {
              kind: 'tip',
              text: 'If you run out of time, write the proforma and the workings for the items you have not finished. You can still earn method marks.',
            },
          ],
        },
      ],
    },
  ],
};
