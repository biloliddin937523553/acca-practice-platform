import type { StudyChapter } from '../types';

export const frChapter21: StudyChapter = {
  number: 21,
  title: 'Group disposals',
  practiceTopicId: 'consolidated-statements',
  sections: [
    {
      id: '21.1',
      title: 'Disposal of a subsidiary: the general approach',
      subsections: [
        {
          id: '21.1.1',
          title: 'What happens on the disposal date',
          blocks: [
            {
              kind: 'p',
              text: 'When a parent loses control of a subsidiary, it derecognises the subsidiary\'s assets and liabilities, the carrying amount of any non-controlling interest and the carrying amount of goodwill. It recognises the fair value of any consideration received and any investment retained in the former subsidiary. The difference is a gain or loss on disposal.',
            },
            {
              kind: 'list',
              items: [
                'The former subsidiary\'s results are consolidated up to the date control is lost. After that date they are excluded.',
                'The gain or loss is recognised in profit or loss and is usually presented as part of the profit or loss on discontinued operations if the subsidiary is a discontinued operation.',
                'Amounts recognised in OCI in relation to the subsidiary, such as a translation reserve, are reclassified to profit or loss when control is lost.',
              ],
            },
          ],
        },
        {
          id: '21.1.2',
          title: 'The steps to follow',
          blocks: [
            {
              kind: 'list',
              items: [
                'Step 1: calculate the net assets of the subsidiary at the date control is lost, including any goodwill and fair value adjustments.',
                'Step 2: calculate the NCI at the disposal date.',
                'Step 3: deduct the NCI and the subsidiary\'s net assets, and any goodwill, from the consideration plus the fair value of any retained interest.',
                'Step 4: adjust for any cumulative exchange differences or other OCI amounts recycled to profit or loss.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '21.2',
      title: 'Calculating the gain or loss',
      subsections: [
        {
          id: '21.2.1',
          title: 'The disposal formula',
          blocks: [
            {
              kind: 'p',
              text: 'Gain or loss on losing control = consideration received + fair value of any retained interest + the NCI at the disposal date − the subsidiary\'s net assets at the disposal date − goodwill at the disposal date.',
            },
            {
              kind: 'example',
              text: 'A parent sells its 80% interest in a subsidiary for $900,000. At the disposal date the subsidiary\'s net assets are $700,000, goodwill is $150,000 and the NCI is $140,000. The parent keeps no interest. Gain = $900,000 + $140,000 − $700,000 − $150,000 = $190,000.',
            },
            {
              kind: 'tip',
              text: 'The NCI at disposal is added, not deducted, because the group is giving up the whole subsidiary, including the part owned by the NCI. Check that the formula balances before you move on.',
            },
          ],
        },
        {
          id: '21.2.2',
          title: 'Partial disposal: control lost',
          blocks: [
            {
              kind: 'p',
              text: 'If the parent sells part of its interest but loses control, the full gain or loss is calculated using the same formula. The investment retained in the former subsidiary is measured at fair value at the date control is lost.',
            },
            {
              kind: 'list',
              items: [
                'The retained interest is then accounted for under IFRS 9, the equity method or IFRS 11 as appropriate.',
                'A gain on remeasuring the retained interest to fair value is included in the disposal gain.',
                'The gain or loss includes the parent\'s share of the change in value of the retained interest.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '21.3',
      title: 'Partial disposals and control retained',
      subsections: [
        {
          id: '21.3.1',
          title: 'Selling shares but keeping control',
          blocks: [
            {
              kind: 'p',
              text: 'If the parent sells some shares but keeps control, the transaction is a transaction with owners in their capacity as owners. No gain or loss is recognised in profit or loss. The carrying amount of the NCI is adjusted to reflect the change in ownership, and the difference between the consideration received and the NCI adjustment is recognised in equity attributable to the parent.',
            },
            {
              kind: 'example',
              text: 'A parent owns 80% of a subsidiary and sells a 10% interest for $200,000, keeping 70% and control. The NCI share of the subsidiary\'s net assets rises from 20% to 30%. If the subsidiary\'s net assets are $1,200,000, the NCI increases by 10% × $1,200,000 = $120,000. The difference of $80,000 is credited to group retained earnings and no gain is recognised in profit or loss.',
            },
            {
              kind: 'tip',
              text: 'The key question is always: does the parent still control the subsidiary? If yes, equity transaction. If no, disposal gain or loss.',
            },
          ],
        },
      ],
    },
    {
      id: '21.4',
      title: 'Disposal of an associate',
      subsections: [
        {
          id: '21.4.1',
          title: 'Accounting for the disposal',
          blocks: [
            {
              kind: 'p',
              text: 'When an investor loses significant influence over an associate, it stops using the equity method. The investment is derecognised and the consideration received, plus any retained interest measured at fair value, is compared with the carrying amount of the investment. The difference is a gain or loss in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'Any amounts recognised in OCI in relation to the associate are reclassified to profit or loss, or transferred within equity, on the same basis as the underlying assets.',
                'If the investor retains an interest that is now a financial asset, it is measured at fair value under IFRS 9 from that date.',
                'If the investment becomes a subsidiary or joint venture, the retained interest is remeasured to fair value and the gain or loss is recognised before applying the new accounting treatment.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
