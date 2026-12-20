import type { StudyChapter } from '../types';

export const frChapter09: StudyChapter = {
  number: 9,
  title: 'Foreign currency',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '9.1',
      title: 'Functional and presentation currency',
      subsections: [
        {
          id: '9.1.1',
          title: 'Choosing the functional currency',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 21 defines the functional currency as the currency of the primary economic environment in which the entity operates. It is the currency that mainly influences sales prices and the costs of goods and services, and the currency in which funds are raised and cash is held.',
            },
            {
              kind: 'list',
              items: [
                'The presentation currency is the currency in which the financial statements are presented. It may differ from the functional currency, for example when a foreign parent wants group statements in its own currency.',
                'If the functional currency changes, the change is applied prospectively from the date of change.',
                'All transactions in currencies other than the functional currency are foreign currency transactions and are translated using IAS 21.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '9.2',
      title: 'Foreign currency transactions',
      subsections: [
        {
          id: '9.2.1',
          title: 'Initial recognition and reporting date',
          blocks: [
            {
              kind: 'p',
              text: 'A foreign currency transaction is recorded at its functional currency value at the spot exchange rate on the date of the transaction. At each reporting date, monetary items are retranslated at the closing rate, and non-monetary items measured at historical cost use the rate at the transaction date.',
            },
            {
              kind: 'list',
              items: [
                'Monetary items are units of currency held and assets and liabilities to be received or paid in a fixed or determinable number of currency units, such as trade receivables and payables, loans and cash.',
                'Non-monetary items measured at fair value are translated at the rate at the date when fair value was measured.',
                'Exchange differences on monetary items are recognised in profit or loss in the period they arise, unless they relate to part of a net investment in a foreign operation or a qualifying cash flow hedge.',
              ],
            },
          ],
        },
        {
          id: '9.2.2',
          title: 'Worked example: purchase and payment',
          blocks: [
            {
              kind: 'p',
              text: 'A UK company whose functional currency is sterling buys inventory for $10,000 on 1 November when the rate is £1 = $1.25. It pays in full on 31 December when the rate is £1 = $1.30. The year end is 31 December.',
            },
            {
              kind: 'example',
              text: 'On 1 November the inventory cost is $10,000 ÷ 1.25 = £8,000. At 31 December the payable would be $10,000 ÷ 1.30 = £7,692. The difference of £308 is an exchange gain in profit or loss and reduces the cost of the purchase. The inventory stays at £8,000 because it is a non-monetary item at historical cost.',
            },
            {
              kind: 'tip',
              text: 'For a foreign currency balance, convert using the rate given for the functional currency. If the rate is quoted as $ per £1, divide the dollar amount by the rate; if it is £ per $1, multiply.',
            },
          ],
        },
      ],
    },
    {
      id: '9.3',
      title: 'Translating foreign operations',
      subsections: [
        {
          id: '9.3.1',
          title: 'The translation method',
          blocks: [
            {
              kind: 'p',
              text: 'When a foreign operation\'s financial statements are translated for consolidation, assets and liabilities (including goodwill and fair value adjustments) are translated at the closing rate, and income and expenses are translated at the rates at the dates of the transactions. For practical purposes, a weighted average rate for the period may be used. All resulting exchange differences are recognised in other comprehensive income.',
            },
            {
              kind: 'list',
              items: [
                'The exchange differences are accumulated in a separate component of equity, usually called the translation reserve or foreign exchange reserve.',
                'Share capital and equity items are translated at the rate on the transaction date or, often in practice, the closing rate for practical reasons.',
                'The separate component is reclassified from equity to profit or loss on disposal of the foreign operation.',
              ],
            },
          ],
        },
        {
          id: '9.3.2',
          title: 'Goodwill, non-controlling interests and the translation reserve',
          blocks: [
            {
              kind: 'p',
              text: 'Goodwill arising on the acquisition of a foreign operation, and any fair value adjustments to the carrying amounts of assets and liabilities, are treated as assets and liabilities of the foreign operation. They are translated at the closing rate.',
            },
            {
              kind: 'list',
              items: [
                'Non-controlling interests in a foreign operation are measured at their share of the net assets of the foreign operation.',
                'When the foreign operation is partly disposed of, the proportion of the translation reserve relating to the disposed part is reclassified to profit or loss.',
                'When only part of an ownership interest is sold and control is retained, the exchange differences are not reclassified to profit or loss.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '9.4',
      title: 'Disclosure and exam approach',
      subsections: [
        {
          id: '9.4.1',
          title: 'Disclosure and common mistakes',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 21 requires disclosure of the amount of exchange differences recognised in profit or loss, other than those arising on financial instruments measured at fair value through profit or loss, and the net exchange differences recognised in other comprehensive income and accumulated in a separate component of equity.',
            },
            {
              kind: 'list',
              items: [
                'Changing the functional currency changes the translation of all items; changing only the presentation currency changes only the display of the statements.',
                'Do not retranslate non-monetary items at historical cost, such as inventory and property, plant and equipment, at each reporting date.',
                'In a consolidation, retranslate the whole foreign subsidiary, including goodwill, at the closing rate before you add it to the group figures.',
              ],
            },
            {
              kind: 'tip',
              text: 'If a question gives both an average rate and a closing rate, use the average rate for income and expenses and the closing rate for assets and liabilities, unless the question says otherwise.',
            },
          ],
        },
      ],
    },
  ],
};
