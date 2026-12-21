import type { StudyChapter } from '../../types';

export const kaplanTxAreaB: StudyChapter[] = [
  {
    number: 3,
    code: 'B1',
    title: 'Income tax liabilities',
    practiceTopicId: null,
    sections: [
      {
        id: 'B1.1',
        title: 'Scope of income tax',
        subsections: [
          {
            id: 'B1.1.1',
            title: 'Taxable income',
            blocks: [
              {
                kind: 'p',
                text: 'Income tax is charged on an individual\'s income from various sources, including employment, self-employment, property, pensions, savings and dividends.',
              },
              {
                kind: 'list',
                items: [
                  'Non-savings income includes employment profits, self-employment profits and property income.',
                  'Savings income includes interest from banks and building societies.',
                  'Dividend income is taxed at dividend rates after the dividend allowance.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'B1.2',
        title: 'Employment income',
        subsections: [
          {
            id: 'B1.2.1',
            title: 'Taxable and exempt benefits',
            blocks: [
              {
                kind: 'p',
                text: 'Employment income includes salary, wages, bonuses, commissions and taxable benefits in kind. Some benefits are exempt from tax.',
              },
              {
                kind: 'table',
              headers: ['Taxable benefits', 'Exempt benefits'],
              rows: [
                ['Company car fuel', 'Workplace nursery'],
                ['Private medical insurance', 'Employer pension contributions'],
                ['Interest-free loans', 'Mobile phone for business use'],
              ],
            },
          ],
        },
      ],
    },
  ],
  },
];
