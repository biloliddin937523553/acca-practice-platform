import type { StudyChapter } from '../types';

export const frChapter18: StudyChapter = {
  number: 18,
  title: 'Consolidated statement of financial position',
  practiceTopicId: 'consolidated-statements',
  sections: [
    {
      id: '18.1',
      title: 'The consolidated statement of financial position layout',
      subsections: [
        {
          id: '18.1.1',
          title: 'How the group statement is built',
          blocks: [
            {
              kind: 'p',
              text: 'The consolidated statement of financial position combines the parent and subsidiary statements line by line, then applies the consolidation adjustments. It shows the group\'s assets and liabilities, the parent\'s equity, the NCI and the group reserves.',
            },
            {
              kind: 'list',
              items: [
                'Add each asset and liability of the parent and subsidiary. Adjust for fair value adjustments, intra-group balances and unrealised profit.',
                'Show goodwill as a non-current asset. Show the NCI as a separate component of equity.',
                'Group retained earnings = the parent\'s retained earnings plus the parent\'s share of the subsidiary\'s post-acquisition retained earnings, less adjustments.',
              ],
            },
          ],
        },
        {
          id: '18.1.2',
          title: 'Post-acquisition reserves',
          blocks: [
            {
              kind: 'p',
              text: 'Only the movement in the subsidiary\'s reserves since acquisition is shared between the group and the NCI. The subsidiary\'s reserves at acquisition are part of the net assets acquired and are eliminated against the investment.',
            },
            {
              kind: 'list',
              items: [
                'Where the subsidiary has other reserves, such as a revaluation surplus or share premium, the same logic applies to each component.',
                'Dividends paid by the subsidiary after acquisition reduce its retained earnings and therefore the group share of reserves; the dividend received by the parent reduces the parent\'s retained earnings, so the net group effect is the NCI share of the dividend.',
                'Adjustments to the subsidiary\'s profit after acquisition change its post-acquisition reserves and its net assets.',
              ],
            },
            {
              kind: 'example',
              text: 'A parent owns 75% of a subsidiary. The subsidiary\'s retained earnings were $200,000 at acquisition and $300,000 at the reporting date. The post-acquisition reserve is $100,000. The group share is 75% × $100,000 = $75,000, added to group retained earnings. The NCI share of $25,000 is included in NCI.',
            },
          ],
        },
      ],
    },
    {
      id: '18.2',
      title: 'Goodwill and non-controlling interest',
      subsections: [
        {
          id: '18.2.1',
          title: 'Calculating the NCI balance',
          blocks: [
            {
              kind: 'p',
              text: 'The NCI at the reporting date is the NCI at acquisition plus the NCI share of post-acquisition movements in reserves, less the NCI share of impairment losses and fair value adjustments.',
            },
            {
              kind: 'list',
              items: [
                'Under the partial goodwill method, NCI at acquisition is the NCI share of the fair value of net assets at acquisition. Goodwill belongs only to the parent.',
                'Under the full goodwill method, NCI at acquisition is at fair value, and goodwill includes the NCI share.',
                'On an impairment of goodwill, the loss is allocated between the parent and the NCI under the full goodwill method. Under the partial goodwill method, the whole impairment is allocated to the parent.',
              ],
            },
          ],
        },
        {
          id: '18.2.2',
          title: 'Goodwill and impairment review',
          blocks: [
            {
              kind: 'p',
              text: 'Goodwill is carried at cost less accumulated impairment losses. It is not amortised. At each reporting date it is tested for impairment as part of the cash-generating unit that benefits from the acquisition.',
            },
            {
              kind: 'list',
              items: [
                'For a partial goodwill method, the carrying amount of the CGU is grossed up to include the unrecognised goodwill of the NCI before the impairment test, and the result is then allocated to the parent.',
                'Impairment losses on goodwill are not reversed in later periods.',
                'If the question gives a fair value step-up with an excess depreciation note, deduct the excess depreciation from post-acquisition reserves before impairment.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '18.3',
      title: 'Fair value adjustments',
      subsections: [
        {
          id: '18.3.1',
          title: 'Adjusting net assets to fair value',
          blocks: [
            {
              kind: 'p',
              text: 'At acquisition, the subsidiary\'s identifiable assets and liabilities are remeasured to fair value. The fair value adjustment is included in the net assets used to calculate goodwill and NCI. It is also made in the consolidated assets and liabilities.',
            },
            {
              kind: 'table',
              headers: ['Asset or liability', 'Effect of fair value adjustment'],
              rows: [
                ['Inventory', 'Increase in inventory value; extra amount expensed when the inventory is sold'],
                ['Property, plant and equipment', 'Increase in carrying amount; extra depreciation charged over the asset\'s remaining life'],
                ['Contingent liability', 'Recognised as a liability at fair value; any movement is charged to post-acquisition profit'],
                ['Intangible asset not previously recognised', 'Recognised separately; amortised over its useful life'],
              ],
            },
            {
              kind: 'tip',
              text: 'A fair value adjustment on an asset with a remaining life of five years causes extra depreciation of the step-up divided by five each year. Deduct it from the subsidiary\'s post-acquisition profit.',
            },
          ],
        },
      ],
    },
    {
      id: '18.4',
      title: 'Intra-group balances and unrealised profit',
      subsections: [
        {
          id: '18.4.1',
          title: 'Eliminating balances and profit in inventory',
          blocks: [
            {
              kind: 'p',
              text: 'Intra-group receivables and payables are cancelled against each other. Any difference, such as goods in transit, is adjusted. Unrealised profit on inventory sold between group companies is eliminated from consolidated inventories and retained earnings.',
            },
            {
              kind: 'list',
              items: [
                'The seller\'s profit is unrealised to the extent the inventory is still held by the group at the reporting date.',
                'If the sale is from the subsidiary to the parent, the elimination reduces the subsidiary\'s profit and is shared between the group and the NCI. If the sale is from the parent, the whole elimination falls on the parent\'s retained earnings.',
                'For the statement of financial position, deduct the unrealised profit from inventories and from the appropriate party\'s retained earnings (or split for the NCI).',
              ],
            },
            {
              kind: 'example',
              text: 'A parent sells goods to its 80%-owned subsidiary for $100,000 at a mark-up of 25% on cost. Half the goods are still in inventory at the reporting date. The unrealised profit is $100,000 × 25/125 × 1/2 = $10,000. Because the parent is the seller, the whole $10,000 is deducted from group retained earnings and from inventories.',
            },
          ],
        },
        {
          id: '18.4.2',
          title: 'Eliminating intra-group dividends',
          blocks: [
            {
              kind: 'p',
              text: 'Dividends paid or payable by a subsidiary to its parent are cancelled on consolidation. The dividend paid by the subsidiary reduces the subsidiary\'s retained earnings, and the dividend income recognised by the parent increases the parent\'s retained earnings. The net effect is the NCI share of the subsidiary\'s dividend.',
            },
            {
              kind: 'list',
              items: [
                'A dividend declared by a subsidiary after the reporting date but before the parent\'s statements are authorised is not recognised as a liability at the reporting date; it is disclosed.',
                'Dividends paid to the NCI reduce the NCI balance.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
