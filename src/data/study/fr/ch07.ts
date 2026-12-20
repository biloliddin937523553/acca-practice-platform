import type { StudyChapter } from '../types';

export const frChapter07: StudyChapter = {
  number: 7,
  title: 'Conceptual framework: Measurement',
  practiceTopicId: 'conceptual-framework',
  sections: [
    {
      id: '7.1',
      title: 'Measurement bases',
      subsections: [
        {
          id: '7.1.1',
          title: 'Historical cost',
          blocks: [
            {
              kind: 'p',
              text: 'Under historical cost, an asset is initially measured at the value of the costs incurred in acquiring it, and a liability at the value of the consideration received or the costs expected to be paid. Historical cost is familiar, verifiable and objective.',
            },
            {
              kind: 'list',
              items: [
                'Historical cost does not show the current value of an asset or liability, so it can be less relevant when prices change.',
                'For financial assets measured at amortised cost, historical cost is updated for interest and repayments using the effective interest method.',
                'Changes in historical cost may be adjusted for depreciation, amortisation and impairment losses.',
              ],
            },
          ],
        },
        {
          id: '7.1.2',
          title: 'Current value bases',
          blocks: [
            {
              kind: 'p',
              text: 'Current value measurement gives users more up-to-date information. The Conceptual Framework describes fair value, value in use (or fulfilment value) and current cost.',
            },
            {
              kind: 'table',
              headers: ['Basis', 'How it is measured'],
              rows: [
                ['Fair value', 'The price that would be received to sell an asset, or paid to transfer a liability, in an orderly transaction between market participants at the measurement date'],
                ['Value in use and fulfilment value', 'The present value of the future cash flows expected from the asset or required to settle the liability'],
                ['Current cost', 'The cost that would be incurred to acquire an equivalent asset, or received for an equivalent liability, at the measurement date'],
              ],
            },
            {
              kind: 'list',
              items: [
                'Fair value is a market-based measure; value in use and fulfilment value are entity-specific.',
                'Current cost reflects the amount needed to replace the service capacity of the asset.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '7.2',
      title: 'Fair value measurement under IFRS 13',
      subsections: [
        {
          id: '7.2.1',
          title: 'Fair value and the principal market',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 13 defines fair value as the exit price in an orderly transaction between market participants at the measurement date. The asset is measured using the assumptions that market participants would make.',
            },
            {
              kind: 'list',
              items: [
                'Fair value is measured in the principal market for the asset (the market with the greatest volume and level of activity), or in the most advantageous market if there is no principal market.',
                'Market participants are buyers and sellers in the market who are independent, knowledgeable, able and willing to transact.',
                'Transaction costs do not reduce fair value; transport costs, if they change where the asset would be sold, are considered.',
                'For a non-financial asset, fair value uses the highest and best use of the asset from a market participant\'s view, provided it is physically possible, legally permitted and financially feasible.',
              ],
            },
          ],
        },
        {
          id: '7.2.2',
          title: 'Valuation techniques and the fair value hierarchy',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 13 lists three valuation techniques: the market approach, which uses prices from actual transactions; the income approach, which converts future amounts to a present value; and the cost approach, which reflects the amount needed to replace the service capacity of an asset.',
            },
            {
              kind: 'list',
              items: [
                'Level 1 inputs are quoted prices in active markets for identical assets or liabilities. They give the most reliable evidence of fair value.',
                'Level 2 inputs are observable inputs other than Level 1 prices, such as quoted prices for similar assets or observable interest rates.',
                'Level 3 inputs are unobservable inputs, used when observable data is not available.',
              ],
            },
            {
              kind: 'tip',
              text: 'A question may ask which level a fair value input belongs to. Ask first whether the input is quoted for an identical item in an active market (Level 1), then whether it is observable (Level 2), otherwise Level 3.',
            },
          ],
        },
      ],
    },
    {
      id: '7.3',
      title: 'Choosing a measurement basis',
      subsections: [
        {
          id: '7.3.1',
          title: 'Relevance and faithful representation',
          blocks: [
            {
              kind: 'p',
              text: 'When an IFRS standard allows a choice of measurement basis, the choice should provide the most relevant information that is a faithful representation. The Conceptual Framework lists factors to consider, including how the item contributes to future cash flows, the nature of the item, and the measurement uncertainty and cost of each basis.',
            },
            {
              kind: 'list',
              items: [
                'Historical cost can be more faithful when estimates are highly uncertain; current value can be more relevant when values change quickly.',
                'Measurement of elements in the statements of financial performance and financial position should be linked so that the total comprehensive income reflects the change in net assets.',
                'The cost constraint applies to the choice of measurement basis as it does to other reporting decisions.',
              ],
            },
          ],
        },
        {
          id: '7.3.2',
          title: 'Capital maintenance',
          blocks: [
            {
              kind: 'p',
              text: 'Profit under the Conceptual Framework is the change in equity for the period, other than transactions with owners. However, whether a return of capital has been made depends on the capital maintenance concept used.',
            },
            {
              kind: 'list',
              items: [
                'Under financial capital maintenance, capital is the net assets of the company, measured either in nominal money or in constant purchasing power. Profit is the increase in net assets during the period.',
                'Under physical capital maintenance, capital is the operating capacity of the company. Profit only arises after the company has maintained that capacity.',
                'IFRS does not require a particular capital maintenance concept for all companies; the choice affects how profit is measured in times of changing prices.',
              ],
            },
            {
              kind: 'example',
              text: 'A company starts the year with net assets of $100,000. Inflation is 5%. Under financial capital maintenance in units of constant purchasing power, capital to maintain is $105,000, so profit is the increase in net assets above $105,000. Under physical capital maintenance, capital is the cost of maintaining the same operating capacity.',
            },
          ],
        },
      ],
    },
  ],
};
