import type { StudyChapter } from '../../types';

export const bppTxAreaC: StudyChapter[] = [
  {
    number: 3,
    code: 'C1',
    title: 'National insurance',
    practiceTopicId: null,
    sections: [
      {
        id: 'C1.1',
        title: 'Classes of NIC',
        subsections: [
          {
            id: 'C1.1.1',
            title: 'Overview of NIC classes',
            blocks: [
              {
                kind: 'p',
                text: 'National Insurance contributions fund state benefits such as the State Pension. Different classes apply depending on employment status and type of earnings.',
              },
              {
                kind: 'list',
                items: [
                  'Class 1: payable by employees and employers on earnings above thresholds.',
                  'Class 2: flat-rate contributions by self-employed individuals.',
                  'Class 4: percentage of profits payable by self-employed individuals.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
