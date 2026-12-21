import type { StudyChapter } from '../../types';

export const kaplanTxAreaF: StudyChapter[] = [
  {
    number: 7,
    code: 'F1',
    title: 'Value added tax',
    practiceTopicId: null,
    sections: [
      {
        id: 'F1.1',
        title: 'VAT registration',
        subsections: [
          {
            id: 'F1.1.1',
            title: 'Compulsory registration',
            blocks: [
              {
                kind: 'p',
                text: 'A business must register for VAT when its taxable turnover exceeds the registration threshold (£90,000) in a rolling 12-month period, or expects to exceed it in the next 30 days. Voluntary registration is available below the threshold.',
              },
              {
                kind: 'list',
                items: [
                                'Taxable turnover includes standard-rated, reduced-rated and zero-rated supplies, but not exempt supplies.',
                                'A business must notify HMRC within 30 days of the end of the month in which the threshold is exceeded.',
                                'Registration takes effect from the first day of the second month after the threshold is exceeded.',
                              ],
              },
            ],
          },
        ],
      },
      {
        id: 'F1.2',
        title: 'VAT rates and supplies',
        subsections: [
          {
            id: 'F1.2.1',
            title: 'Standard, reduced and zero-rated supplies',
            blocks: [
              {
                kind: 'p',
                text: 'Most goods and services are standard-rated (20%). Some supplies are reduced-rated (5%), such as domestic fuel and power, and others are zero-rated (0%), such as most food and children\'s clothing. Exempt supplies are outside the scope of VAT.',
              },
              {
                kind: 'list',
                items: [
                                'Input tax on purchases can generally be recovered where the business makes taxable supplies.',
                                'Input tax is not recoverable on exempt supplies or non-business use.',
                                'Partial exemption applies where a business makes both taxable and exempt supplies.',
                              ],
              },
            ],
          },
        ],
      },
    ],
  },
];
