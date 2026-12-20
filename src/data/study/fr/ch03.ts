import type { StudyChapter } from '../types';

export const frChapter03: StudyChapter = {
  number: 3,
  title: 'Intangible assets',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '3.1',
      title: 'Definition and recognition',
      subsections: [
        {
          id: '3.1.1',
          title: 'What is an intangible asset?',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 38 defines an intangible asset as an identifiable non-monetary asset without physical substance. Identifiable means the asset is separable, for example it can be sold or licensed, or it arises from contractual or legal rights.',
            },
            {
              kind: 'list',
              items: [
                'The asset must be controlled by the company, usually through legal rights or the ability to keep others from using it.',
                'It must be probable that expected future economic benefits will flow to the company and the cost can be measured reliably.',
                'Goodwill acquired in a business combination is dealt with under IFRS 3, not IAS 38.',
              ],
            },
          ],
        },
        {
          id: '3.1.2',
          title: 'Separately acquired intangibles',
          blocks: [
            {
              kind: 'p',
              text: 'An intangible asset bought from another party is recognised at cost when the recognition criteria are met. Cost includes the purchase price and directly attributable costs such as legal fees needed to bring the asset to use.',
            },
            {
              kind: 'list',
              items: [
                'An intangible acquired in a business combination is recognised at fair value at the acquisition date, even if it was not recognised by the seller.',
                'An intangible acquired by way of a government grant may be recognised at fair value or at a nominal amount under IAS 20.',
                'An exchange of assets is measured at fair value unless the exchange lacks commercial substance or fair value cannot be measured reliably.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '3.2',
      title: 'Internally generated intangibles',
      subsections: [
        {
          id: '3.2.1',
          title: 'Research and development',
          blocks: [
            {
              kind: 'p',
              text: 'Internally generated brands, mastheads, publishing titles, customer lists and similar items are not recognised as assets. Research and development is split into a research phase and a development phase. Research expenditure is always expensed. Development expenditure is capitalised only when all the recognition criteria are met.',
            },
            {
              kind: 'list',
              items: [
                'Research is original and planned investigation aimed at discovering new knowledge; it cannot be capitalised.',
                'Development applies research findings to a plan for producing new or improved materials, devices, products or processes.',
                'If the company cannot separate the research phase from the development phase, the whole project is treated as research and expensed.',
              ],
            },
          ],
        },
        {
          id: '3.2.2',
          title: 'The development criteria',
          blocks: [
            {
              kind: 'p',
              text: 'Development costs are capitalised from the date when the company can show all of the following: the technical feasibility of completing the asset, its intention to complete and use or sell it, its ability to use or sell it, how it will generate probable future economic benefits, the availability of resources to complete it, and its ability to measure the expenditure reliably.',
            },
            {
              kind: 'example',
              text: 'A software company spends $50,000 on research and $80,000 on development. The development criteria are met for $60,000 of the development spend. $50,000 + $20,000 = $70,000 is expensed, and $60,000 is capitalised as an intangible asset and amortised over its useful life.',
            },
            {
              kind: 'tip',
              text: 'Development expenditure that was expensed in an earlier period cannot be recognised as an asset in a later period, even if the criteria are later met.',
            },
          ],
        },
      ],
    },
    {
      id: '3.3',
      title: 'Measurement after recognition',
      subsections: [
        {
          id: '3.3.1',
          title: 'Cost model and revaluation model',
          blocks: [
            {
              kind: 'p',
              text: 'After initial recognition, an intangible asset is measured using the cost model or the revaluation model. The choice may be made for each class of intangible assets.',
            },
            {
              kind: 'list',
              items: [
                'Under the cost model, the asset is carried at cost less accumulated amortisation and impairment losses.',
                'The revaluation model is available only where there is an active market for the asset. An active market cannot normally exist for brands, newspaper titles, music or film rights, so these are carried at cost.',
                'Revaluation gains go to OCI and revaluation losses to profit or loss, following the same logic as IAS 16.',
              ],
            },
          ],
        },
        {
          id: '3.3.2',
          title: 'Amortisation and useful life',
          blocks: [
            {
              kind: 'p',
              text: 'An intangible asset with a finite useful life is amortised over that life, starting when it is available for use. The amortisation method should reflect the pattern in which the economic benefits are consumed. An intangible asset with an indefinite useful life is not amortised but is tested for impairment each year.',
            },
            {
              kind: 'list',
              items: [
                'Useful life is finite when there is a limit on the period over which benefits are expected; otherwise it is indefinite, not infinite.',
                'Residual value is normally zero unless the company expects to sell the asset at the end of its life and there is an active market for it.',
                'The useful life and amortisation method are reviewed each year. A change is a change in estimate and applies prospectively.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '3.4',
      title: 'Retirements, disposals and disclosure',
      subsections: [
        {
          id: '3.4.1',
          title: 'Derecognition and disclosure',
          blocks: [
            {
              kind: 'p',
              text: 'An intangible asset is derecognised on disposal or when no future economic benefits are expected. The gain or loss is measured as the difference between the net disposal proceeds and the carrying amount and is recognised in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'For each class of intangibles, disclose whether lives are finite or indefinite, the amortisation methods and useful lives, and the gross carrying amount, accumulated amortisation and impairment losses.',
                'For material research and development expenditure, disclose the amount expensed during the period.',
                'Disclose the line item in the statement of profit or loss that includes amortisation.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
