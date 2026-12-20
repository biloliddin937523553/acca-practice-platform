import type { StudyChapter } from '../types';

export const frChapter19: StudyChapter = {
  number: 19,
  title: 'Consolidated statement of profit or loss',
  practiceTopicId: 'consolidated-statements',
  sections: [
    {
      id: '19.1',
      title: 'The consolidated statement of profit or loss format',
      subsections: [
        {
          id: '19.1.1',
          title: 'Combining income and expenses',
          blocks: [
            {
              kind: 'p',
              text: 'The consolidated statement of profit or loss combines the parent\'s and the subsidiary\'s income and expenses line by line for the whole period. The subsidiary is included from the acquisition date, so its results are time-apportioned in the year of acquisition.',
            },
            {
              kind: 'list',
              items: [
                'Eliminate intra-group sales and purchases, and unrealised profit in inventory and non-current assets.',
                'Remove intra-group dividends and interest income and expense. The parent\'s dividend income from the subsidiary is not part of group profit.',
                'Show the NCI share of the subsidiary\'s profit after tax as a separate allocation below the group profit for the year.',
              ],
            },
          ],
        },
        {
          id: '19.1.2',
          title: 'Time apportionment in the year of acquisition',
          blocks: [
            {
              kind: 'p',
              text: 'In the year the parent acquires the subsidiary, only the subsidiary\'s results after the acquisition date belong to the group. Time-apportion each line of income and expense unless the question states otherwise.',
            },
            {
              kind: 'example',
              text: 'A parent acquires 80% of a subsidiary on 30 September 20X5. The subsidiary\'s revenue for the year to 31 December 20X5 is $400,000 and profit after tax is $80,000. In the consolidated statement of profit or loss, revenue includes 3/12 × $400,000 = $100,000. The group\'s share of the subsidiary\'s post-acquisition profit is 80% × 3/12 × $80,000 = $16,000.',
            },
            {
              kind: 'tip',
              text: 'Some items, such as a dividend or an impairment, are not time-apportioned. Read what the item relates to before spreading it.',
            },
          ],
        },
      ],
    },
    {
      id: '19.2',
      title: 'Non-controlling interest in profit',
      subsections: [
        {
          id: '19.2.1',
          title: 'Calculating the NCI share',
          blocks: [
            {
              kind: 'p',
              text: 'The NCI share of profit is the NCI percentage multiplied by the subsidiary\'s post-acquisition profit after tax, adjusted for consolidation items that affect the subsidiary\'s profit.',
            },
            {
              kind: 'list',
              items: [
                'Adjust for fair value depreciation, fair value adjustments to inventory sold, unrealised profit on intra-group sales where the subsidiary is the seller, and impairment losses allocated to the NCI.',
                'Add back intra-group interest and dividends paid by the subsidiary to the parent where they were deducted in arriving at the subsidiary\'s profit.',
                'Deduct preference dividends of the subsidiary that relate to preference shares held by the NCI.',
              ],
            },
          ],
        },
        {
          id: '19.2.2',
          title: 'Worked example: NCI share of profit',
          blocks: [
            {
              kind: 'p',
              text: 'A subsidiary is 70% owned. Its post-acquisition profit after tax is $100,000. During the year the subsidiary sold goods to the parent for $40,000 at a 25% mark-up; $10,000 of those goods remain in inventory at the year end. The subsidiary had a fair value step-up of $30,000 on an asset with a remaining life of three years.',
            },
            {
              kind: 'example',
              text: 'Unrealised profit = $10,000 × 25/125 = $2,000. Extra depreciation = $30,000 ÷ 3 = $10,000. Adjusted subsidiary profit = $100,000 − $2,000 − $10,000 = $88,000. NCI share = 30% × $88,000 = $26,400. Group share of the subsidiary\'s profit = 70% × $88,000 = $61,600.',
            },
          ],
        },
      ],
    },
    {
      id: '19.3',
      title: 'Intra-group trading and unrealised profit',
      subsections: [
        {
          id: '19.3.1',
          title: 'Sales between group companies',
          blocks: [
            {
              kind: 'p',
              text: 'Intra-group sales are deducted from both revenue and cost of sales in the consolidated statement of profit or loss, since no sale occurred outside the group. Unrealised profit in closing inventory is deducted from cost of sales and from profit, following the same ownership split as in the statement of financial position.',
            },
            {
              kind: 'list',
              items: [
                'Unrealised profit on inventory sold by the subsidiary reduces the subsidiary\'s profit, so it reduces the NCI share as well as group retained earnings.',
                'Unrealised profit on inventory sold by the parent to the subsidiary reduces only the parent\'s profit and group reserves.',
                'Unrealised profit on the sale of a non-current asset is adjusted through cost of sales or the gain on disposal, and extra depreciation is charged on the inflated carrying amount.',
              ],
            },
            {
              kind: 'tip',
              text: 'If the goods are still in closing inventory, the unrealised profit is calculated on the seller\'s mark-up, not on the group mark-up. Work out the cost to the seller first.',
            },
          ],
        },
      ],
    },
    {
      id: '19.4',
      title: 'Fair value adjustments and other adjustments',
      subsections: [
        {
          id: '19.4.1',
          title: 'Fair value adjustments in profit or loss',
          blocks: [
            {
              kind: 'p',
              text: 'Fair value adjustments made at acquisition affect the consolidated statement of profit or loss when the related assets are used or sold. Extra depreciation is charged over the remaining useful life; fair value inventory sold is charged to cost of sales.',
            },
            {
              kind: 'list',
              items: [
                'The extra depreciation is time-apportioned in the year of acquisition according to the subsidiary\'s post-acquisition period.',
                'Any adjustment to a contingent liability after acquisition is charged or credited to profit or loss in the period of the movement.',
                'Goodwill impairment is not included in the subsidiary\'s profit for the NCI share under the partial goodwill method; it is charged to group retained earnings.',
              ],
            },
          ],
        },
        {
          id: '19.4.2',
          title: 'Finance costs and discontinued operations',
          blocks: [
            {
              kind: 'p',
              text: 'Intra-group interest and dividends are removed from consolidated income and finance costs. The subsidiary\'s own bank interest and finance costs remain in the consolidated statement of profit or loss. If the parent has charged the subsidiary interest on a loan, the interest income and expense cancel on consolidation.',
            },
            {
              kind: 'list',
              items: [
                'Preference dividends of the subsidiary are split between group and NCI according to the shares held.',
                'If the subsidiary has discontinued operations, present the group\'s share of the discontinued operation separately from continuing operations.',
                'Basic EPS for the group uses group earnings after deducting the NCI share of profit and preference dividends.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
