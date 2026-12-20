import type { StudyChapter } from '../types';

export const frChapter05: StudyChapter = {
  number: 5,
  title: 'Non-current assets held for sale and discontinued operations',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '5.1',
      title: 'Classification as held for sale',
      subsections: [
        {
          id: '5.1.1',
          title: 'IFRS 5 conditions',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 5 applies to non-current assets (or disposal groups) that are available for immediate sale in their present condition and whose sale is highly probable. A disposal group is a group of assets to be disposed of together in a single transaction, with any liabilities directly associated with them.',
            },
            {
              kind: 'list',
              items: [
                'For a sale to be highly probable, management must be committed to a plan, an active programme to find a buyer must be started, the asset must be actively marketed at a reasonable price, the sale should be expected to complete within one year, and the plan should not be likely to change.',
                'An asset acquired exclusively with a view to resale is classified as held for sale at acquisition if the sale is expected within one year.',
                'A held-for-sale asset is presented separately from other assets in the statement of financial position.',
              ],
            },
          ],
        },
        {
          id: '5.1.2',
          title: 'Measurement of a held-for-sale asset',
          blocks: [
            {
              kind: 'p',
              text: 'A non-current asset or disposal group classified as held for sale is measured at the lower of its carrying amount and its fair value less costs to sell. It is not depreciated (or amortised) while it is held for sale.',
            },
            {
              kind: 'list',
              items: [
                'An impairment loss on initial classification is recognised in profit or loss, unless the asset had been revalued and the loss is treated as a revaluation decrease.',
                'A gain on a later increase in fair value less costs to sell is recognised, but not above the cumulative impairment loss recognised since the asset was classified as held for sale.',
                'Assets in a disposal group that are inventories, financial assets or deferred tax assets continue to be measured under their own standards.',
              ],
            },
            {
              kind: 'example',
              text: 'A building with a carrying amount of $400,000 is classified as held for sale. Its fair value is $380,000 and selling costs are $15,000. Fair value less costs to sell is $365,000, so an impairment loss of $400,000 − $365,000 = $35,000 is recognised. No further depreciation is charged.',
            },
          ],
        },
      ],
    },
    {
      id: '5.2',
      title: 'Presentation of held-for-sale assets',
      subsections: [
        {
          id: '5.2.1',
          title: 'Statement of financial position and comparatives',
          blocks: [
            {
              kind: 'p',
              text: 'The assets of a disposal group classified as held for sale are shown separately from other assets, and the liabilities of the disposal group are shown separately from other liabilities. The two amounts may not be offset.',
            },
            {
              kind: 'list',
              items: [
                'Comparatives in the statement of financial position are not restated when an asset is first classified as held for sale.',
                'Any cumulative income or expense recognised in OCI that relates to a non-current asset held for sale is disclosed.',
                'If the criteria are no longer met, the asset is reclassified and measured at the lower of its recoverable carrying amount and its carrying amount before reclassification, adjusted for depreciation that would have been charged.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '5.3',
      title: 'Discontinued operations',
      subsections: [
        {
          id: '5.3.1',
          title: 'What counts as a discontinued operation',
          blocks: [
            {
              kind: 'p',
              text: 'A discontinued operation is a component of the company that has been disposed of or is classified as held for sale, and that represents a separate major line of business or geographical area of operations, is part of a single plan to dispose of a separate major line, or is a subsidiary acquired only for resale.',
            },
            {
              kind: 'list',
              items: [
                'A component is a part of the company whose operations and cash flows can be clearly distinguished from the rest for financial reporting purposes.',
                'The results of continuing operations and discontinued operations are shown separately in the statement of profit or loss.',
                'The analysis may be shown on the face of the statement or in a note. A single amount is shown for discontinued operations, with an analysis of revenue, expenses, tax and gain or loss on disposal.',
              ],
            },
          ],
        },
        {
          id: '5.3.2',
          title: 'Gain or loss and comparatives',
          blocks: [
            {
              kind: 'p',
              text: 'The gain or loss on disposal of a discontinued operation is the difference between the proceeds and the carrying amount of the net assets plus costs directly related to the disposal. If the operation is held for sale but not yet sold, any impairment is included.',
            },
            {
              kind: 'list',
              items: [
                'The results of discontinued operations are presented net of related income tax.',
                'Comparatives in the statement of profit or loss are restated so that the discontinued operation is shown separately in both years.',
                'Where an operation becomes a discontinued operation in the current year, the restated prior-year figures include only the discontinued operation.',
              ],
            },
            {
              kind: 'tip',
              text: 'In the exam, separate the figures for the discontinued operation first, then prepare the continuing figures. The asset sale and the trading result of the operation are different parts of the answer.',
            },
          ],
        },
      ],
    },
  ],
};
