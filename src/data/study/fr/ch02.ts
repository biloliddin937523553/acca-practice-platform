import type { StudyChapter } from '../types';

export const frChapter02: StudyChapter = {
  number: 2,
  title: 'Tangible non-current assets',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '2.1',
      title: 'Recognition and initial measurement',
      subsections: [
        {
          id: '2.1.1',
          title: 'IAS 16 recognition criteria',
          blocks: [
            {
              kind: 'p',
              text: 'Property, plant and equipment (PPE) are tangible items held for use in production or supply of goods or services, for rental to others, or for administrative purposes, and expected to be used during more than one period. An item is recognised as an asset when it is probable that future economic benefits will flow to the company and the cost can be measured reliably.',
            },
            {
              kind: 'list',
              items: [
                'Recognition applies to the whole asset, so a part is recognised separately only when it has a cost that is significant to the total and a different useful life.',
                'An item that meets the definition is measured at cost on initial recognition.',
                'Small items such as hand tools may be treated as an expense when the effect is not material.',
              ],
            },
          ],
        },
        {
          id: '2.1.2',
          title: 'Cost of an asset',
          blocks: [
            {
              kind: 'p',
              text: 'Cost includes the purchase price after trade discounts and rebates, directly attributable costs to bring the asset to the location and condition for use, and the initial estimate of dismantling or restoration costs where there is an obligation.',
            },
            {
              kind: 'list',
              items: [
                'Directly attributable costs include delivery, installation, professional fees, site preparation and testing costs.',
                'Abnormal waste, administration costs and costs of training staff are not part of the cost of an asset; training is expensed.',
                'Where an item is paid for over an extended period, interest is measured under IAS 23 Borrowing Costs or IFRS 9, not simply added as the full cash price difference.',
              ],
            },
            {
              kind: 'table',
              headers: ['Included in cost', 'Expensed'],
              rows: [
                ['Purchase price, import duty, delivery and installation', 'Training of staff, administration overheads'],
                ['Testing that the asset works as intended', 'Costs of relocating an asset after use begins'],
                ['Initial estimate of dismantling and site restoration', 'Abnormal spoilage and operating losses before full capacity'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: '2.2',
      title: 'Depreciation',
      subsections: [
        {
          id: '2.2.1',
          title: 'Depreciation methods and period',
          blocks: [
            {
              kind: 'p',
              text: 'Depreciation spreads the depreciable amount of an asset over its useful life. The depreciable amount is cost or revalued amount less residual value. Each significant part of an asset with a different useful life is depreciated separately.',
            },
            {
              kind: 'list',
              items: [
                'Useful life is the period over which the asset is expected to be available for use, not necessarily its physical life.',
                'Methods include straight-line, reducing balance and units of production. The method is reviewed at least at each year end.',
                'Depreciation starts when the asset is available for use and stops at the date it is classified as held for sale or derecognised.',
              ],
            },
            {
              kind: 'example',
              text: 'A machine costs $120,000 with a residual value of $20,000 and a five-year life. Straight-line depreciation is ($120,000 − $20,000) ÷ 5 = $20,000 each year. With a reducing balance rate of 25%, year 1 is $120,000 × 25% = $30,000 and year 2 is ($120,000 − $30,000) × 25% = $22,500.',
            },
          ],
        },
        {
          id: '2.2.2',
          title: 'Residual value and review of estimates',
          blocks: [
            {
              kind: 'p',
              text: 'Residual value is the estimated amount the company would receive today from selling the asset, less estimated disposal costs, if the asset were already the age and in the condition expected at the end of its life. A change in useful life, residual value or method is a change in accounting estimate and is applied prospectively.',
            },
            {
              kind: 'tip',
              text: 'A change in depreciation is applied from the date of the change. Do not restate earlier years, and do not treat the change as a prior period error.',
            },
          ],
        },
      ],
    },
    {
      id: '2.3',
      title: 'Revaluation model',
      subsections: [
        {
          id: '2.3.1',
          title: 'Applying the revaluation model',
          blocks: [
            {
              kind: 'p',
              text: 'Under the revaluation model, an asset is carried at fair value at the date of revaluation less later accumulated depreciation and impairment losses. Revaluations must be kept up to date and must be made for a whole class of assets.',
            },
            {
              kind: 'list',
              items: [
                'A revaluation increase is recognised in other comprehensive income and accumulated in a revaluation surplus, unless it reverses a previous decrease that went to profit or loss.',
                'A revaluation decrease is recognised in profit or loss, unless it reverses a previous increase held in the revaluation surplus for the same asset.',
                'When the asset is derecognised, the revaluation surplus may be transferred to retained earnings; it is not recycled to profit or loss.',
              ],
            },
          ],
        },
        {
          id: '2.3.2',
          title: 'Revaluation and depreciation together',
          blocks: [
            {
              kind: 'p',
              text: 'Two approaches are used when an asset is revalued. The gross carrying amount can be restated proportionately with accumulated depreciation, or accumulated depreciation is eliminated against the gross carrying amount. The excess above the original cost is still part of the revaluation surplus.',
            },
            {
              kind: 'example',
              text: 'An asset cost $100,000 and has accumulated depreciation of $40,000. It is revalued to $90,000. Under the elimination method the surplus is $90,000 − ($100,000 − $40,000) = $30,000. At a 10% revaluation reserve transfer, $3,000 is transferred from revaluation surplus to retained earnings each year.',
            },
            {
              kind: 'tip',
              text: 'On revaluation, depreciation for the year is charged on the revalued amount from the date of revaluation. In the exam, check whether the revaluation takes place at the start or the end of the year.',
            },
          ],
        },
      ],
    },
    {
      id: '2.4',
      title: 'Derecognition, disposal and disclosure',
      subsections: [
        {
          id: '2.4.1',
          title: 'Gain or loss on disposal',
          blocks: [
            {
              kind: 'p',
              text: 'An asset is derecognised on disposal or when no future economic benefits are expected from its use or disposal. The gain or loss is the difference between the net disposal proceeds and the carrying amount. It is recognised in profit or loss, but it is not revenue.',
            },
            {
              kind: 'example',
              text: 'An asset with a carrying amount of $18,000 is sold for $25,000. The gain is $7,000. If the asset had a revaluation surplus of $4,000, the disposal gain in profit or loss is still $7,000; the surplus may be transferred directly to retained earnings as a reserve movement.',
            },
          ],
        },
        {
          id: '2.4.2',
          title: 'What to disclose',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 16 requires disclosure for each class of PPE: the measurement basis, depreciation methods, useful lives or rates, gross carrying amount and accumulated depreciation at the start and end of the period, and a reconciliation of movements.',
            },
            {
              kind: 'list',
              items: [
                'Disclose additions, disposals, acquisitions through business combinations, revaluations, impairment losses, depreciation and exchange differences.',
                'Disclose the existence of title restrictions and assets pledged as security, and the amount of borrowing costs capitalised during the period.',
                'If the revaluation model is used, disclose the revaluation date, whether an independent valuer was used and the revaluation surplus.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '2.5',
      title: 'Investment property',
      subsections: [
        {
          id: '2.5.1',
          title: 'IAS 40 and the two models',
          blocks: [
            {
              kind: 'p',
              text: 'Investment property is land or a building held to earn rentals or for capital appreciation, or both. It is not owner-occupied property and not property held for sale in the ordinary course of business.',
            },
            {
              kind: 'list',
              items: [
                'A company may choose the fair value model or the cost model for investment property, and must apply the chosen policy to all investment property.',
                'Under the fair value model, changes in fair value are recognised in profit or loss, and the property is not depreciated.',
                'Under the cost model, investment property is measured like PPE under IAS 16; the fair value must still be disclosed.',
                'A transfer from investment property to owner-occupied property is made only when there is a change in use; the deemed cost is the fair value at the date of transfer.',
              ],
            },
            {
              kind: 'tip',
              text: 'Rental income from investment property is recognised under IFRS 15 or the relevant leasing standard, while fair value gains go to profit or loss under IAS 40. Do not mix up the two lines.',
            },
          ],
        },
      ],
    },
  ],
};
