import type { StudyChapter } from '../../types';

export const bppTxAreaF: StudyChapter[] = [
  {
    number: 6,
    code: 'F1',
    title: 'Value added tax',
    practiceTopicId: null,
    sections: [
      {
        id: 'F1.1',
        title: 'VAT fundamentals',
        subsections: [
          {
            id: 'F1.1.1',
            title: 'Registration and rates',
            blocks: [
              {
                kind: 'p',
                text: 'VAT is a tax on consumer spending collected by VAT-registered businesses. Compulsory registration applies when taxable turnover exceeds the threshold. Supplies are standard-rated, reduced-rated, zero-rated or exempt.',
              },
              {
                kind: 'list',
                items: [
                  'Standard-rated supplies are charged at the prevailing standard rate.',
                  'Zero-rated supplies are taxable at 0%, allowing input tax recovery.',
                  'Exempt supplies are outside VAT and input tax is generally not recoverable.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
