import type { StudyChapter } from '../../types';

export const kaplanTxAreaC: StudyChapter[] = [
  {
    number: 4,
    code: 'C1',
    title: 'National insurance contributions',
    practiceTopicId: null,
    sections: [
      {
        id: 'C1.1',
        title: 'Classes of NIC',
        subsections: [
          {
            id: 'C1.1.1',
            title: 'Class 1, 1A, 1B and 4',
            blocks: [
              {
                kind: 'p',
                text: 'National Insurance contributions are payable by employees, employers and self-employed individuals. Different classes apply to different types of earnings and income.',
              },
              {
                kind: 'list',
                items: [
                  'Class 1 NIC is payable on employment earnings by employees and employers.',
                  'Class 1A is payable by employers on most benefits in kind.',
                  'Class 4 is payable by self-employed individuals on profits.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
