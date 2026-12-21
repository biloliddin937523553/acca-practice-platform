import type { StudyChapter } from '../../types';

export const bppTxAreaA: StudyChapter[] = [
  {
    number: 1,
    code: 'A1',
    title: 'The UK tax system',
    practiceTopicId: null,
    sections: [
      {
        id: 'A1.1',
        title: 'Overall function and purpose of taxation',
        subsections: [
          {
            id: 'A1.1.1',
            title: 'Principles of a tax system',
            blocks: [
              {
                kind: 'p',
                text: 'A good tax system should satisfy the canons of taxation: equity, certainty, convenience and economy, as originally set out by Adam Smith.',
              },
              {
                kind: 'list',
                items: [
                                'Equity: taxpayers in similar positions should pay similar tax.',
                                'Certainty: taxpayers should know how much tax they owe and when it is due.',
                                'Convenience: tax should be levied at a time and in a manner convenient to the taxpayer.',
                                'Economy: the cost of collecting tax should be minimised.',
                              ],
              },
            ],
          },
        ],
      },
      {
        id: 'A1.2',
        title: 'UK taxes administered by HMRC',
        subsections: [
          {
            id: 'A1.2.1',
            title: 'Main taxes in the UK',
            blocks: [
              {
                kind: 'p',
                text: 'The principal taxes in the UK are income tax, corporation tax, capital gains tax, inheritance tax, VAT, national insurance contributions and stamp duties.',
              },
              {
                kind: 'table',
              headers: ['Tax', 'Charged on'],
              rows: [
                ['Income tax', 'Income of individuals'],
                ['Corporation tax', 'Profits of companies'],
                ['Capital gains tax', 'Chargeable gains of individuals'],
                ['VAT', 'Taxable supplies of goods and services'],
              ],
            },
          ],
        },
      ],
    },
  ],
  },
];
