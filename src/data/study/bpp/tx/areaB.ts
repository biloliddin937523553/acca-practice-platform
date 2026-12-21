import type { StudyChapter } from '../../types';

export const bppTxAreaB: StudyChapter[] = [
  {
    number: 2,
    code: 'B1',
    title: 'Income tax',
    practiceTopicId: null,
    sections: [
      {
        id: 'B1.1',
        title: 'Scope of income tax',
        subsections: [
          {
            id: 'B1.1.1',
            title: 'Persons chargeable to income tax',
            blocks: [
              {
                kind: 'p',
                text: 'Income tax is charged on individuals, trustees, personal representatives and partnerships. Companies pay corporation tax, not income tax.',
              },
              {
                kind: 'list',
                items: [
                  'Individuals are taxed on worldwide income if UK resident and domiciled.',
                  'Non-residents are taxed only on UK-source income.',
                  'Partnerships are transparent; each partner is taxed on their share of profits.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'B1.2',
        title: 'Employment income and benefits',
        subsections: [
          {
            id: 'B1.2.1',
            title: 'Taxable employment income',
            blocks: [
              {
                kind: 'p',
                text: 'Employment income includes all earnings from an employment, whether in money or money\'s worth. Benefits in kind are taxed at their cash equivalent unless specifically exempt.',
              },
              {
                kind: 'tip',
                text: 'Certain expenses incurred wholly, exclusively and necessarily in the performance of employment duties may be deductible.',
              },
            ],
          },
        ],
      },
    ],
  },
];
