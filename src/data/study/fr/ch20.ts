import type { StudyChapter } from '../types';

export const frChapter20: StudyChapter = {
  number: 20,
  title: 'Associates',
  practiceTopicId: 'consolidated-statements',
  sections: [
    {
      id: '20.1',
      title: 'Significant influence and the equity method',
      subsections: [
        {
          id: '20.1.1',
          title: 'What is an associate?',
          blocks: [
            {
              kind: 'p',
              text: 'An associate is an entity over which the investor has significant influence but does not control and does not have joint control. Significant influence is the power to participate in the financial and operating policy decisions of the investee, without controlling those policies.',
            },
            {
              kind: 'list',
              items: [
                'A holding of 20% or more of the voting power normally indicates significant influence, unless it can be clearly shown that it does not exist. A holding below 20% is presumed not to give significant influence unless it can be clearly shown otherwise.',
                'Indicators of significant influence include representation on the board, participation in policy-making, material transactions between the entities, interchange of managerial staff and provision of essential technical information.',
                'In consolidated financial statements, an associate is accounted for using the equity method.',
              ],
            },
          ],
        },
        {
          id: '20.1.2',
          title: 'The equity method',
          blocks: [
            {
              kind: 'p',
              text: 'Under the equity method, the investment in an associate is initially recognised at cost and is increased or decreased by the investor\'s share of the associate\'s post-acquisition profit or loss and other comprehensive income. Dividends received reduce the carrying amount of the investment.',
            },
            {
              kind: 'list',
              items: [
                'The investment is shown as a single non-current asset in the consolidated statement of financial position.',
                'In the consolidated statement of profit or loss, the investor\'s share of the associate\'s profit after tax is shown as a single line, usually after operating expenses and before tax.',
                'The investor\'s share of the associate\'s other comprehensive income is shown in group OCI.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '20.2',
      title: 'Accounting for an associate on acquisition',
      subsections: [
        {
          id: '20.2.1',
          title: 'Goodwill and fair value adjustments',
          blocks: [
            {
              kind: 'p',
              text: 'On acquisition, the cost of the investment is compared with the investor\'s share of the fair value of the associate\'s identifiable net assets. Any excess is goodwill, which is included in the carrying amount of the investment and is not separately recognised. Any excess of the share of net assets over cost is a bargain purchase gain, recognised in profit or loss in the period of acquisition.',
            },
            {
              kind: 'list',
              items: [
                'The whole of the associate\'s fair value adjustments is used to calculate the investor\'s share of post-acquisition profit, not just the investor\'s percentage of the adjustment.',
                'Extra depreciation on fair value adjustments reduces the investor\'s share of the associate\'s profit.',
                'Goodwill included in the investment is not amortised and is not tested for impairment separately; the whole investment is tested for impairment under IAS 36.',
              ],
            },
            {
              kind: 'example',
              text: 'An investor pays $500,000 for a 30% interest in an associate. The fair value of the associate\'s net assets at acquisition is $1,500,000. The investor\'s share is 30% × $1,500,000 = $450,000. Goodwill is $500,000 − $450,000 = $50,000, included in the investment carrying amount, which starts at $500,000.',
            },
          ],
        },
      ],
    },
    {
      id: '20.3',
      title: 'Subsequent accounting for associates',
      subsections: [
        {
          id: '20.3.1',
          title: 'Share of profit, dividends and impairment',
          blocks: [
            {
              kind: 'p',
              text: 'At each reporting date the investor adds its share of the associate\'s post-acquisition profit after tax to the investment, and deducts dividends received from the associate. Any impairment of the investment is charged against the carrying amount.',
            },
            {
              kind: 'list',
              items: [
                'The associate\'s profit is time-apportioned in the year of acquisition.',
                'Unrealised profit on transactions between the investor and the associate is eliminated against the investor\'s share of the associate\'s profit, to the extent of the investor\'s interest.',
                'When the investor\'s share of losses reaches or exceeds the carrying amount of the investment, recognition of further losses stops, unless the investor has a legal or constructive obligation to fund the associate.',
              ],
            },
            {
              kind: 'tip',
              text: 'Goodwill in an associate is not shown separately. If the question asks for the carrying amount of the investment, start with cost and add the share of post-acquisition retained earnings and other reserves, then deduct dividends and impairment.',
            },
          ],
        },
        {
          id: '20.3.2',
          title: 'Worked example',
          blocks: [
            {
              kind: 'p',
              text: 'An investor owns 30% of an associate and has significant influence. The investment is carried at $500,000 at the start of the year. The associate\'s profit after tax for the year is $200,000 and the associate paid total dividends of $50,000. An impairment review of the investment reveals an impairment loss of $10,000.',
            },
            {
              kind: 'example',
              text: 'Share of profit = 30% × $200,000 = $60,000. Dividends received = 30% × $50,000 = $15,000. Closing carrying amount = $500,000 + $60,000 − $15,000 − $10,000 = $535,000. In profit or loss show the $60,000 share of the associate\'s profit and the $10,000 impairment loss.',
            },
          ],
        },
      ],
    },
    {
      id: '20.4',
      title: 'Intra-group transactions and disclosure',
      subsections: [
        {
          id: '20.4.1',
          title: 'Transactions with associates',
          blocks: [
            {
              kind: 'p',
              text: 'Because the associate is not part of the group, transactions with it are not fully eliminated. Only the investor\'s share of unrealised profit is removed. For example, if the investor sells goods to the associate for $100,000 with a mark-up of 25% and half remain in stock, the unrealised profit is $10,000, and the investor\'s 30% share is $3,000.',
            },
            {
              kind: 'list',
              items: [
                'For the statement of financial position, deduct the investor\'s share of unrealised profit from the investment in the associate and from inventories.',
                'Only the investor\'s share of the associate\'s profit is shown in the consolidated statement of profit or loss. The full dividend received from the associate is not shown as income.',
                'If an associate issues shares to the investor at a price above or below book value, the investor\'s share of net assets changes and the investment carrying amount is adjusted.',
              ],
            },
          ],
        },
        {
          id: '20.4.2',
          title: 'Disclosure and classification',
          blocks: [
            {
              kind: 'p',
              text: 'The investor discloses the name and nature of the investment, the method used, the nature and extent of restrictions on the associate\'s ability to transfer funds, and summarised financial information for the associate.',
            },
            {
              kind: 'list',
              items: [
                'An investment in an associate is a non-current asset unless it is held for sale.',
                'The investor\'s share of the associate\'s tax is included in the associate\'s profit after tax, so it is not added to the group tax expense.',
                'The share of profit of associates is normally shown separately from the group\'s operating profit.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
