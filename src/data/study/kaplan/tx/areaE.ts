import type { StudyChapter } from '../../types';

export const kaplanTxAreaE: StudyChapter[] = [
  {
    number: 6,
    code: 'E1',
    title: 'Chargeable gains for individuals',
    practiceTopicId: null,
    sections: [
      {
        id: 'E1.1',
        title: 'Scope of capital gains tax',
        subsections: [
          {
            id: 'E1.1.1',
            title: 'Chargeable persons and assets',
            blocks: [
              {
                kind: 'p',
                text: 'Capital gains tax is charged on individuals on chargeable gains arising on the disposal of assets. Most assets are chargeable, but certain assets are exempt, including a taxpayer\'s main residence and chattels worth £6,000 or less.',
              },
              {
                kind: 'list',
                items: [
                                'Gains on disposals of shares, land and other investments are generally chargeable.',
                                'Transfers between spouses and civil partners are generally tax-free (no gain/no loss).',
                                'Gains are taxed at different rates depending on the taxpayer\'s income tax band and the type of asset.',
                              ],
              },
            ],
          },
        ],
      },
      {
        id: 'E1.2',
        title: 'Calculating the chargeable gain',
        subsections: [
          {
            id: 'E1.2.1',
            title: 'Proceeds and cost',
            blocks: [
              {
                kind: 'p',
                text: 'The chargeable gain is the disposal proceeds less the cost of the asset and any allowable incidental costs of acquisition and disposal. Enhancement expenditure incurred during ownership may also be deducted.',
              },
              {
                kind: 'list',
                items: [
                                'Disposal proceeds are normally the sale price, or market value if the asset is given away or sold at an undervalue.',
                                'Indexation allowance was abolished for companies in 2018; individuals use the current rules without indexation.',
                                'The annual exempt amount reduces the net chargeable gains for the tax year.',
                              ],
              },
            ],
          },
        ],
      },
    ],
  },
];
