import type { StudyChapter } from '../../types';

export const bppFrChapter04: StudyChapter = {
  number: 4,
  title: 'Non-current assets and depreciation',
  practiceTopicId: null,
  sections: [
    {
      id: '4.1',
      title: 'IAS 16 property, plant and equipment',
      subsections: [
        {
          id: '4.1.1',
          title: 'Capitalisation of costs',
          blocks: [
            {
              kind: 'p',
              text: 'Under IAS 16, an item of property, plant and equipment is recognised as an asset when it is probable that future economic benefits will flow to the entity and the cost can be measured reliably. Directly attributable costs are included in the asset\'s cost.',
            },
            {
              kind: 'list',
              items: [
                'Costs directly attributable to bringing the asset to the location and condition necessary for it to operate are capitalised.',
                'Costs such as training staff, advertising, and administration overheads are expensed as incurred.',
              ],
            },
          ],
        },
        {
          id: '4.1.2',
          title: 'Depreciation calculation',
          blocks: [
            {
              kind: 'p',
              text: 'Each significant part of an item of PPE is depreciated separately. The depreciable amount is allocated systematically over the asset\'s useful life.',
            },
            {
              kind: 'list',
              items: [
                'Straight-line depreciation spreads the cost evenly over the useful life.',
                'Reducing balance applies a constant rate to the declining carrying amount.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter05: StudyChapter = {
  number: 5,
  title: 'Intangible assets and goodwill',
  practiceTopicId: null,
  sections: [
    {
      id: '5.1',
      title: 'IAS 38 intangible assets',
      subsections: [
        {
          id: '5.1.1',
          title: 'Recognition and amortisation',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 38 distinguishes between research and development expenditure. Research is expensed as incurred; development costs are capitalised only when technical and commercial feasibility can be demonstrated.',
            },
            {
              kind: 'list',
              items: [
                'Internally generated brands, mastheads and similar items are never recognised as intangible assets.',
                'Intangibles with finite lives are amortised; those with indefinite lives are tested annually for impairment.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter06: StudyChapter = {
  number: 6,
  title: 'Impairment of assets',
  practiceTopicId: null,
  sections: [
    {
      id: '6.1',
      title: 'IAS 36 impairment review',
      subsections: [
        {
          id: '6.1.1',
          title: 'Recoverable amount',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 36 requires assets to be carried at no more than their recoverable amount, which is the higher of fair value less costs of disposal and value in use. Impairment losses are recognised in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'Cash-generating units are the smallest identifiable group of assets that generates cash inflows largely independent of other assets.',
                'Goodwill is allocated to cash-generating units and tested for impairment annually.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter07: StudyChapter = {
  number: 7,
  title: 'Leases under IFRS 16',
  practiceTopicId: null,
  sections: [
    {
      id: '7.1',
      title: 'Right-of-use assets and lease liabilities',
      subsections: [
        {
          id: '7.1.1',
          title: 'Lessee recognition',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 16 requires lessees to recognise a right-of-use asset and corresponding lease liability for virtually all leases. Short-term leases and leases of low-value assets may be exempt.',
            },
            {
              kind: 'list',
              items: [
                'The right-of-use asset is depreciated over the lease term or useful life of the asset.',
                'Interest on the lease liability is recognised in profit or loss over the lease term.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter08: StudyChapter = {
  number: 8,
  title: 'Provisions and contingencies',
  practiceTopicId: null,
  sections: [
    {
      id: '8.1',
      title: 'IAS 37 provisions',
      subsections: [
        {
          id: '8.1.1',
          title: 'When to recognise a provision',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 37 requires a provision when a present obligation exists from a past event, a transfer of economic benefits is probable, and the amount can be estimated reliably. Provisions are measured at the best estimate of the settlement amount.',
            },
            {
              kind: 'list',
              items: [
                'Onerous contracts are recognised when the unavoidable costs of fulfilling exceed the expected economic benefits.',
                'Restructuring provisions are recognised only when a constructive obligation exists, not merely when a decision is announced.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
