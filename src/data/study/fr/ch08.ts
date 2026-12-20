import type { StudyChapter } from '../types';

export const frChapter08: StudyChapter = {
  number: 8,
  title: 'Other standards',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '8.1',
      title: 'Inventories (IAS 2)',
      subsections: [
        {
          id: '8.1.1',
          title: 'Cost of inventories and cost formulas',
          blocks: [
            {
              kind: 'p',
              text: 'Inventories are measured at the lower of cost and net realisable value. Cost includes the purchase price, conversion costs and other costs incurred in bringing the inventory to its present location and condition. Net realisable value (NRV) is the estimated selling price less the estimated costs of completion and the costs to sell.',
            },
            {
              kind: 'list',
              items: [
                'Cost formulas include specific identification, first-in first-out (FIFO) and weighted average cost. LIFO is not permitted under IAS 2.',
                'For a manufacturer, conversion cost includes direct labour and a systematic allocation of fixed and variable production overheads based on normal capacity.',
                'Abnormal waste, storage costs (unless needed for the production process), administration overheads and selling costs are excluded from cost.',
              ],
            },
          ],
        },
        {
          id: '8.1.2',
          title: 'Write-down to NRV and reversal',
          blocks: [
            {
              kind: 'p',
              text: 'If cost is higher than NRV, the inventory is written down to NRV. The write-down is an expense in the period and is recognised in cost of sales or as a separate expense. Where NRV rises in a later period, the write-down is reversed so the inventory is carried at the new lower of cost and NRV.',
            },
            {
              kind: 'example',
              text: 'Inventory costing $10,000 has an estimated selling price of $11,000 and selling costs of $2,000. NRV is $9,000, so the write-down is $1,000. If the selling price later rises so that NRV is $9,600, the inventory is written back up by $600 to $9,600.',
            },
            {
              kind: 'tip',
              text: 'NRV is based on the evidence at the reporting date. Do not use a selling price that only became available after the year end if it does not reflect conditions at the reporting date.',
            },
          ],
        },
      ],
    },
    {
      id: '8.2',
      title: 'Agriculture (IAS 41)',
      subsections: [
        {
          id: '8.2.1',
          title: 'Biological assets and agricultural produce',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 41 covers biological assets such as livestock, trees and crops, and agricultural produce at the point of harvest. A biological asset is a living plant or animal. Biological assets are measured at fair value less costs to sell, with changes recognised in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'Costs to sell include commission to brokers, levies and transfer taxes; they exclude finance costs and income taxes.',
                'If fair value cannot be measured reliably at initial recognition, the asset is measured at cost less accumulated depreciation and impairment until fair value becomes reliably measurable.',
                'A gain on initial recognition of a biological asset is recognised in profit or loss. For example, a calf born to a dairy herd is recognised at fair value with the gain in profit or loss.',
              ],
            },
          ],
        },
        {
          id: '8.2.2',
          title: 'Harvested produce',
          blocks: [
            {
              kind: 'p',
              text: 'Agricultural produce harvested from a biological asset is measured at fair value less costs to sell at the point of harvest. This becomes its cost under IAS 2 or another applicable standard from that date.',
            },
            {
              kind: 'example',
              text: 'A farm harvests apples with a fair value of $20,000 and selling costs of $1,000. The apples are recognised at $19,000 as inventory at harvest. The change in fair value of the orchard during the year is measured at fair value less costs to sell and taken to profit or loss.',
            },
          ],
        },
      ],
    },
    {
      id: '8.3',
      title: 'Government grants (IAS 20)',
      subsections: [
        {
          id: '8.3.1',
          title: 'Recognition of grants',
          blocks: [
            {
              kind: 'p',
              text: 'Government grants are recognised when there is reasonable assurance that the company will meet the conditions attached to the grant and that the grant will be received. A grant is recognised in profit or loss over the periods in which the related costs are incurred.',
            },
            {
              kind: 'list',
              items: [
                'A grant for income, such as a grant towards wages, is presented either as other income or as a deduction from the related expense.',
                'A grant for an asset is presented either as deferred income (a liability) or as a deduction from the carrying amount of the asset.',
                'If a grant becomes repayable, it is treated as a revision of an estimate: the repayment is charged to profit or loss or deducted from the carrying amount of the asset, depending on the presentation used.',
              ],
            },
          ],
        },
        {
          id: '8.3.2',
          title: 'Grant for an asset: worked example',
          blocks: [
            {
              kind: 'p',
              text: 'A company receives a grant of $200,000 towards an asset costing $800,000 with a ten-year life and no residual value. The grant is conditional on the asset being kept for five years.',
            },
            {
              kind: 'example',
              text: 'Under the deferred income method, the asset is depreciated at $80,000 each year and $20,000 of grant income is recognised each year. Under the netting method, the asset is carried at $600,000 and depreciated at $60,000 each year. Total annual charge to profit or loss is the same in both methods.',
            },
            {
              kind: 'tip',
              text: 'The two methods give the same profit or loss over the life of the asset but different statement of financial position figures. Read the question carefully to see which method it requires.',
            },
          ],
        },
      ],
    },
    {
      id: '8.4',
      title: 'Accounting policies, estimates and errors (IAS 8)',
      subsections: [
        {
          id: '8.4.1',
          title: 'Choosing and changing accounting policies',
          blocks: [
            {
              kind: 'p',
              text: 'Accounting policies are the specific principles, bases, conventions, rules and practices applied in preparing the financial statements. Where an IFRS standard applies to a transaction, the policy must follow that standard. Where no standard applies, management uses judgement to develop a policy that gives relevant and reliable information.',
            },
            {
              kind: 'list',
              items: [
                'A change in accounting policy is applied retrospectively: prior period figures are restated and the opening retained earnings are adjusted, unless a standard gives different transition rules.',
                'A change of policy is allowed only if required by a standard or interpretation, or if it gives more relevant and reliable information.',
                'A change in accounting policy is not a change from one acceptable policy to another acceptable policy without a good reason.',
              ],
            },
          ],
        },
        {
          id: '8.4.2',
          title: 'Estimates and prior period errors',
          blocks: [
            {
              kind: 'p',
              text: 'A change in accounting estimate is a change in the expected outcome of a measurement, for example a change in useful life or in the allowance for doubtful debts. It is applied prospectively, from the date of the change. A prior period error is an omission or misstatement in earlier financial statements. It is corrected retrospectively as soon as it is found.',
            },
            {
              kind: 'table',
              headers: ['Item', 'Treatment'],
              rows: [
                ['Change in accounting policy', 'Retrospective restatement, unless a standard says otherwise'],
                ['Change in accounting estimate', 'Prospective: current period and future periods'],
                ['Prior period error', 'Retrospective correction: restate comparatives and opening retained earnings'],
              ],
            },
          ],
        },
      ],
    },
  ],
};
