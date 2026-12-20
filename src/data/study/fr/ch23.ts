import type { StudyChapter } from '../types';

export const frChapter23: StudyChapter = {
  number: 23,
  title: 'Employability and technology skills',
  practiceTopicId: null,
  sections: [
    {
      id: '23.1',
      title: 'Communication and spreadsheet skills',
      subsections: [
        {
          id: '23.1.1',
          title: 'Using spreadsheets for FR calculations',
          blocks: [
            {
              kind: 'p',
              text: 'Spreadsheets help you build a clear working for consolidation, ratio analysis and cash flows. A good working has labelled inputs, simple formulas and a check figure. The same habits make your exam answers easier to follow.',
            },
            {
              kind: 'list',
              items: [
                'Keep inputs separate from calculations, and use absolute references for fixed rates and totals.',
                'Label every column and state the units, such as $000.',
                'Use a check: total assets should equal total equity and liabilities, and the cash flow statement should agree to closing cash.',
              ],
            },
          ],
        },
        {
          id: '23.1.2',
          title: 'Presenting your answer',
          blocks: [
            {
              kind: 'p',
              text: 'Written answers should be clear and structured. Use short paragraphs, headings that match the question and workings next to the figure that uses them. Professional communication means the reader can follow your answer without asking what you meant.',
            },
            {
              kind: 'list',
              items: [
                'Answer the verb in the question: state, explain, calculate, discuss or advise.',
                'Show the figures behind each ratio or adjustment, not only the final number.',
                'When you give advice, say what the user should do and why, using the figures as evidence.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '23.2',
      title: 'Digital skills and exam technique',
      subsections: [
        {
          id: '23.2.1',
          title: 'Working with financial data',
          blocks: [
            {
              kind: 'p',
              text: 'The exam may ask you to use a spreadsheet or a word processor to prepare or present financial information. Accuracy and clear formatting matter as much as the final answer. Always check the totals and the links between statements.',
            },
            {
              kind: 'list',
              items: [
                'Read the required format before you start, such as a consolidated statement of financial position or a report.',
                'Check rounding, currency and whether figures are in $ or $000.',
                'Save time at the end to check the balance of the statement of financial position and the cash flow reconciliation.',
              ],
            },
            {
              kind: 'tip',
              text: 'A clear working earns marks even if a small arithmetic slip changes the final number. Do not erase your method.',
            },
          ],
        },
      ],
    },
  ],
};
