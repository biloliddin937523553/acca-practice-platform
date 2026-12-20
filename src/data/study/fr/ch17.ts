import type { StudyChapter } from '../types';

export const frChapter17: StudyChapter = {
  number: 17,
  title: 'Principles of consolidated financial statements',
  practiceTopicId: 'consolidated-statements',
  sections: [
    {
      id: '17.1',
      title: 'Group accounts and control',
      subsections: [
        {
          id: '17.1.1',
          title: 'Why groups prepare consolidated statements',
          blocks: [
            {
              kind: 'p',
              text: 'A group exists when one company (the parent) controls one or more other entities (subsidiaries). IFRS 10 requires a parent to present consolidated financial statements in which the assets, liabilities, equity, income, expenses and cash flows of the parent and its subsidiaries are presented as those of a single economic entity.',
            },
            {
              kind: 'list',
              items: [
                'Separate financial statements show the parent\'s investments at cost, at fair value or using the equity method, depending on the policy chosen.',
                'Consolidated statements give users of the parent a view of the group as a whole rather than only the parent company.',
                'Control can exist even with less than half the voting rights if the parent has power over the investee, exposure to variable returns and the ability to use its power to affect those returns.',
              ],
            },
          ],
        },
        {
          id: '17.1.2',
          title: 'When control exists',
          blocks: [
            {
              kind: 'p',
              text: 'An investor controls an investee when it is exposed, or has rights, to variable returns from its involvement with the investee and has the ability to affect those returns through its power over the investee.',
            },
            {
              kind: 'list',
              items: [
                'Power arises from rights, such as voting rights, rights to appoint directors, or contractual rights. Holding the majority of voting rights normally gives power, but rights must be substantive.',
                'Potential voting rights, such as options or convertibles, are considered if they are currently exercisable and substantive.',
                'A parent can control a special purpose entity even if it holds no equity, where the entity is directed on its behalf and the parent is exposed to its risks and rewards.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '17.2',
      title: 'The consolidation process',
      subsections: [
        {
          id: '17.2.1',
          title: 'Combining and eliminating',
          blocks: [
            {
              kind: 'p',
              text: 'Consolidation combines the financial statements of the parent and its subsidiaries line by line. To present the group as one entity, the parent\'s investment in the subsidiary is eliminated against the subsidiary\'s equity, and intra-group balances, income, expenses and unrealised profits are eliminated in full.',
            },
            {
              kind: 'list',
              items: [
                'A subsidiary is consolidated from the date the parent obtains control and until the date control is lost.',
                'All subsidiaries are consolidated, even if the group holds different activities, unless the subsidiary is held for sale.',
                'Uniform accounting policies are used across the group. If a subsidiary uses different policies, adjustments are made before consolidation.',
              ],
            },
          ],
        },
        {
          id: '17.2.2',
          title: 'Fair values at acquisition',
          blocks: [
            {
              kind: 'p',
              text: 'The identifiable assets acquired and liabilities assumed in a business combination are measured at fair value at the acquisition date under IFRS 3. This includes intangible assets such as brands and customer lists that were not recognised by the subsidiary before the combination.',
            },
            {
              kind: 'list',
              items: [
                'Contingent liabilities are recognised at fair value if they are present obligations and can be measured reliably.',
                'Goodwill is calculated at the acquisition date. It is not amortised but is tested for impairment each year.',
                'Acquisition-related costs, such as advisory and legal fees, are expensed in the period they are incurred.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '17.3',
      title: 'Goodwill at acquisition',
      subsections: [
        {
          id: '17.3.1',
          title: 'The two ways to measure non-controlling interest',
          blocks: [
            {
              kind: 'p',
              text: 'Goodwill is the excess of the consideration transferred plus the amount of any non-controlling interest plus the fair value of any previously held equity interest over the fair value of the net identifiable assets acquired and liabilities assumed.',
            },
            {
              kind: 'list',
              items: [
                'IFRS 3 allows the non-controlling interest (NCI) to be measured at fair value (the full goodwill method) or at the NCI\'s proportionate share of the identifiable net assets (the partial goodwill method).',
                'The choice is made for each business combination. The full goodwill method produces a higher goodwill and a higher NCI.',
                'A bargain purchase gain arises when the consideration is less than the fair value of the net assets acquired. It is recognised in profit or loss after checking the calculations.',
              ],
            },
            {
              kind: 'example',
              text: 'A parent pays $800,000 for 80% of a subsidiary. The fair value of the identifiable net assets is $700,000. Under the partial goodwill method, NCI is 20% × $700,000 = $140,000 and goodwill is $800,000 + $140,000 − $700,000 = $240,000. Under the full goodwill method, the fair value of NCI is $180,000 and goodwill is $800,000 + $180,000 − $700,000 = $280,000.',
            },
          ],
        },
      ],
    },
    {
      id: '17.4',
      title: 'Intra-group adjustments',
      subsections: [
        {
          id: '17.4.1',
          title: 'Unrealised profit and intra-group balances',
          blocks: [
            {
              kind: 'p',
              text: 'Transactions within the group have no effect on the group as a whole. Intra-group balances are cancelled, and unrealised profit on transfers between group companies is eliminated. If the seller is a subsidiary, the elimination reduces profit and NCI is adjusted for its share; if the seller is the parent, the elimination reduces the parent\'s profit.',
            },
            {
              kind: 'list',
              items: [
                'Unrealised profit in inventory is eliminated against cost of sales and inventories, or against retained earnings and inventories in the statement of financial position.',
                'Unrealised profit on the transfer of a non-current asset is eliminated against the gain or loss on disposal and the carrying amount of the asset, with an adjustment to depreciation for the excess.',
                'Cash remitted in transit between group companies is adjusted so that the group cash position is correct.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '17.5',
      title: 'Disclosure and exam approach',
      subsections: [
        {
          id: '17.5.1',
          title: 'Key disclosures and preparation steps',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 12 requires extensive disclosures about subsidiaries, including the composition of the group, non-controlling interests, significant restrictions and the nature and risks of interests in consolidated entities.',
            },
            {
              kind: 'list',
              items: [
                'Set out a working for each subsidiary: share capital, retained earnings at acquisition, retained earnings movement and the parent\'s shareholding.',
                'Calculate goodwill and NCI first, then post-acquisition reserves, then the consolidated statement of financial position or profit or loss.',
                'For adjustments, decide whether they affect profit or loss and whether they affect the NCI share.',
              ],
            },
            {
              kind: 'tip',
              text: 'Use a time apportionment of the subsidiary\'s profit in the year of acquisition. Segment the subsidiary\'s profit into pre-acquisition and post-acquisition periods before calculating group reserves.',
            },
          ],
        },
      ],
    },
  ],
};
