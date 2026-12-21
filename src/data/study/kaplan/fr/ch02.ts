import type { StudyChapter } from '../../types';

export const kaplanFrChapter04: StudyChapter = {
  number: 4,
  title: 'Property, plant and equipment',
  practiceTopicId: null,
  sections: [
    {
      id: '4.1',
      title: 'IAS 16 recognition and measurement',
      subsections: [
        {
          id: '4.1.1',
          title: 'Recognition criteria',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 16 Property, Plant and Equipment requires an item of PPE to be recognised as an asset if it is probable that future economic benefits will flow to the entity and its cost can be measured reliably.',
            },
            {
              kind: 'list',
              items: [
                'Cost includes purchase price, import duties, non-refundable purchase taxes, and directly attributable costs of bringing the asset to working condition.',
                'Costs of opening a new facility, initial operating losses, and advertising costs are not capitalised.',
                'Spare parts and servicing equipment are usually inventory unless they meet PPE criteria.',
              ],
            },
          ],
        },
        {
          id: '4.1.2',
          title: 'Measurement after recognition',
          blocks: [
            {
              kind: 'p',
              text: 'An entity may choose the cost model or the revaluation model for each class of PPE. Under the cost model, assets are carried at cost less accumulated depreciation and impairment.',
            },
            {
              kind: 'list',
              items: [
                'Cost model: carrying amount = cost − accumulated depreciation − accumulated impairment.',
                'Revaluation model: assets are carried at revalued amount, being fair value at date of revaluation less subsequent depreciation and impairment.',
                'Revaluation increases go to other comprehensive income and accumulate in revaluation surplus, unless reversing a previous decrease.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '4.2',
      title: 'Depreciation',
      subsections: [
        {
          id: '4.2.1',
          title: 'Depreciation methods',
          blocks: [
            {
              kind: 'p',
              text: 'Depreciation is the systematic allocation of the depreciable amount of an asset over its useful life. The depreciable amount is cost (or revalued amount) less residual value.',
            },
            {
              kind: 'list',
              items: [
                'Straight-line: equal charge each year over the useful life.',
                'Diminishing balance: a fixed percentage applied to the reducing balance each year.',
                'Units of production: charge based on usage or output rather than time.',
              ],
            },
            {
              kind: 'tip',
              text: 'Depreciation begins when the asset is available for use and ceases at the earlier of the date the asset is classified as held for sale or the date it is derecognised.',
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter05: StudyChapter = {
  number: 5,
  title: 'Intangible assets',
  practiceTopicId: null,
  sections: [
    {
      id: '5.1',
      title: 'IAS 38 intangible assets',
      subsections: [
        {
          id: '5.1.1',
          title: 'Definition and recognition',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 38 Intangible Assets defines an intangible asset as an identifiable non-monetary asset without physical substance. It must be identifiable, controlled by the entity, and expected to bring future economic benefits.',
            },
            {
              kind: 'list',
              items: [
                'Examples include patents, trademarks, computer software, licences and goodwill (goodwill arising on acquisition is outside IAS 38).',
                'Internally generated goodwill is never recognised as an asset.',
                'Research expenditure is expensed as incurred; development expenditure may be capitalised only if strict criteria are met.',
              ],
            },
          ],
        },
        {
          id: '5.1.2',
          title: 'Amortisation',
          blocks: [
            {
              kind: 'p',
              text: 'An intangible asset with a finite useful life is amortised over that life. An asset with an indefinite useful life is not amortised but is tested for impairment annually.',
            },
            {
              kind: 'list',
              items: [
                'Residual value of an intangible asset is normally zero unless a third party has committed to purchase it at the end of its life.',
                'The amortisation method should reflect the pattern in which future economic benefits are consumed.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter06: StudyChapter = {
  number: 6,
  title: 'Impairment of assets',
  practiceTopicId: null,
  sections: [
    {
      id: '6.1',
      title: 'IAS 36 impairment',
      subsections: [
        {
          id: '6.1.1',
          title: 'When to test for impairment',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 36 Impairment of Assets requires an entity to assess at each reporting date whether there is any indication that an asset may be impaired. If an indication exists, the recoverable amount must be estimated.',
            },
            {
              kind: 'list',
              items: [
                'Intangible assets with indefinite useful lives and intangible assets not yet available for use are tested annually.',
                'Goodwill acquired in a business combination is tested for impairment annually.',
              ],
            },
          ],
        },
        {
          id: '6.1.2',
          title: 'Recoverable amount',
          blocks: [
            {
              kind: 'p',
              text: 'Recoverable amount is the higher of fair value less costs of disposal and value in use. Value in use is the present value of future cash flows expected from the asset.',
            },
            {
              kind: 'tip',
              text: 'If recoverable amount is below carrying amount, the asset is impaired and written down to recoverable amount, with the loss recognised in profit or loss.',
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter07: StudyChapter = {
  number: 7,
  title: 'Leases',
  practiceTopicId: null,
  sections: [
    {
      id: '7.1',
      title: 'IFRS 16 lease accounting',
      subsections: [
        {
          id: '7.1.1',
          title: 'Lessee accounting',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 16 Leases introduces a single lessee accounting model. A lessee recognises a right-of-use asset and a lease liability for all leases, except short-term leases (12 months or less) and leases of low-value assets.',
            },
            {
              kind: 'list',
              items: [
                'The lease liability is measured at the present value of future lease payments.',
                'The right-of-use asset is initially measured at cost, comprising the lease liability plus lease payments made at or before commencement.',
                'Depreciation of the right-of-use asset and interest on the lease liability are recognised separately.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter08: StudyChapter = {
  number: 8,
  title: 'Provisions, contingent liabilities and contingent assets',
  practiceTopicId: null,
  sections: [
    {
      id: '8.1',
      title: 'IAS 37 provisions',
      subsections: [
        {
          id: '8.1.1',
          title: 'Recognition criteria',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 37 Provisions, Contingent Liabilities and Contingent Assets requires a provision to be recognised when an entity has a present obligation (legal or constructive) as a result of a past event, it is probable that an outflow of resources will be required, and a reliable estimate can be made.',
            },
            {
              kind: 'list',
              items: [
                'A constructive obligation arises from an established pattern of past practice or a public statement that creates a valid expectation.',
                'Provisions are measured at the best estimate of the expenditure required to settle the present obligation.',
              ],
            },
          ],
        },
        {
          id: '8.1.2',
          title: 'Contingent liabilities and assets',
          blocks: [
            {
              kind: 'p',
              text: 'A contingent liability is a possible obligation whose existence will be confirmed by uncertain future events, or a present obligation that is not probable or not reliably measurable. Contingent liabilities are disclosed, not recognised.',
            },
            {
              kind: 'list',
              items: [
                'A contingent asset is a possible asset arising from past events. Contingent assets are not recognised but are disclosed when an inflow of economic benefits is probable.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter09: StudyChapter = {
  number: 9,
  title: 'Events after the reporting period',
  practiceTopicId: null,
  sections: [
    {
      id: '9.1',
      title: 'IAS 10 events after reporting period',
      subsections: [
        {
          id: '9.1.1',
          title: 'Adjusting and non-adjusting events',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 10 Events after the Reporting Period distinguishes between adjusting events (evidence of conditions that existed at the reporting date) and non-adjusting events (conditions that arose after the reporting date).',
            },
            {
              kind: 'list',
              items: [
                'Adjusting events require the financial statements to be adjusted, for example settlement of a court case confirming a liability at the reporting date.',
                'Non-adjusting events are disclosed in the notes but do not adjust the figures, for example a major business combination or a natural disaster after year end.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
