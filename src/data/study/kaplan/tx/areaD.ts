import type { StudyChapter } from '../../types';

export const kaplanTxAreaD: StudyChapter[] = [
  {
    number: 5,
    code: 'D1',
    title: 'Corporation tax liabilities',
    practiceTopicId: null,
    sections: [
      {
        id: 'D1.1',
        title: 'Scope of corporation tax',
        subsections: [
          {
            id: 'D1.1.1',
            title: 'Companies chargeable to corporation tax',
            blocks: [
              {
                kind: 'p',
                text: 'Corporation tax is charged on the profits of companies, including trading profits, investment income and chargeable gains. Resident companies are taxed on worldwide profits; non-resident companies are generally taxed only on UK-source profits.',
              },
              {
                kind: 'list',
                items: [
                  'A company is UK resident if it is incorporated in the UK or its central management and control is in the UK.',
                  'Accounting periods are normally 12 months, matching the company\'s financial year.',
                  'Corporation tax is self-assessed: the company calculates and pays its own tax.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'D1.2',
        title: 'Trading profits',
        subsections: [
          {
            id: 'D1.2.1',
            title: 'Trading income and expenses',
            blocks: [
              {
                kind: 'p',
                text: 'Trading profits are calculated using normal commercial accounting principles, adjusted for tax purposes. Expenditure must be incurred wholly and exclusively for the purposes of the trade to be deductible.',
              },
              {
                kind: 'list',
                items: [
                  'Capital expenditure is not deductible as a trading expense; capital allowances may be claimed instead.',
                  'Entertaining customers is not deductible, but staff entertaining may be.',
                  'Fines and penalties are not deductible.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
