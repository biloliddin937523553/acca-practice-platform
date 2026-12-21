import type { StudyChapter } from '../../types';

export const bppTxAreaE: StudyChapter[] = [
  {
    number: 5,
    code: 'E1',
    title: 'Chargeable gains',
    practiceTopicId: null,
    sections: [
      {
        id: 'E1.1',
        title: 'Capital gains tax for individuals',
        subsections: [
          {
            id: 'E1.1.1',
            title: 'Chargeable disposals',
            blocks: [
              {
                kind: 'p',
                text: 'Capital gains tax applies to individuals on gains from the disposal of chargeable assets. The gain is calculated as proceeds less cost, allowable expenditure and indexation where applicable, reduced by the annual exempt amount.',
              },
              {
                kind: 'list',
                items: [
                  'Principal private residence relief can exempt gains on a taxpayer\'s main home.',
                  'Chattels worth £6,000 or less are exempt from capital gains tax.',
                  'Transfers between spouses are generally treated as no gain/no loss.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
