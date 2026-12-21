import type { StudyChapter } from '../../types';

export const bppTxAreaD: StudyChapter[] = [
  {
    number: 4,
    code: 'D1',
    title: 'Corporation tax',
    practiceTopicId: null,
    sections: [
      {
        id: 'D1.1',
        title: 'Company taxation',
        subsections: [
          {
            id: 'D1.1.1',
            title: 'Chargeable profits',
            blocks: [
              {
                kind: 'p',
                text: 'Corporation tax is charged on the total profits of companies resident in the UK, including trading profits, investment income and chargeable gains. Profits are computed for each accounting period.',
              },
              {
                kind: 'list',
                items: [
                  'Trading income follows commercial accounting principles adjusted for tax.',
                  'Capital expenditure is not deductible but may qualify for capital allowances.',
                  'Dividends received from other UK companies are generally exempt from corporation tax.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
