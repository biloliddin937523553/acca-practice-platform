import type { StudyChapter } from '../types';

export const frChapter04: StudyChapter = {
  number: 4,
  title: 'Impairment of assets',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '4.1',
      title: 'When to test for impairment',
      subsections: [
        {
          id: '4.1.1',
          title: 'IAS 36 scope and indicators',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 36 makes sure that assets are not carried above the amount the company can recover from them. At each reporting date the company looks for signs that an asset may be impaired.',
            },
            {
              kind: 'list',
              items: [
                'External signs include a fall in market value, changes in the market or economic environment, rising interest rates and the net assets of the company being worth more than its market value.',
                'Internal signs include obsolescence, physical damage, a worse than expected performance, a plan to restructure or dispose of the asset, or a fall in the asset\'s remaining useful life.',
                'Assets with indefinite useful lives, not yet available for use, and goodwill acquired in a business combination are tested every year whether or not there is an indicator.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '4.2',
      title: 'Recoverable amount',
      subsections: [
        {
          id: '4.2.1',
          title: 'Fair value less costs of disposal and value in use',
          blocks: [
            {
              kind: 'p',
              text: 'Recoverable amount is the higher of fair value less costs of disposal and value in use. An asset is impaired when its carrying amount is higher than its recoverable amount. The company only needs to calculate one of the two if it can show that the recoverable amount is close to the carrying amount.',
            },
            {
              kind: 'list',
              items: [
                'Fair value less costs of disposal is the price that would be received in an orderly sale between market participants, less the costs of disposal.',
                'Value in use is the present value of the future cash flows expected from the asset, including its disposal at the end of useful life.',
                'If value in use is lower than carrying amount, the impairment loss is the difference; the asset is written down.',
              ],
            },
          ],
        },
        {
          id: '4.2.2',
          title: 'Discounting future cash flows',
          blocks: [
            {
              kind: 'p',
              text: 'Value in use uses pretax discount rates that reflect current market assessments of the time value of money and the risks specific to the asset. Cash flow forecasts are based on reasonable and supportable assumptions, normally covering no more than five years, and should exclude financing and tax flows.',
            },
            {
              kind: 'example',
              text: 'A machine has a carrying amount of $100,000. Its value in use is $95,000 and fair value less costs of disposal is $98,000. Recoverable amount is the higher figure, $98,000. The impairment loss is $100,000 − $98,000 = $2,000.',
            },
            {
              kind: 'tip',
              text: 'Never use the lower figure without checking the wording. Recoverable amount is always the higher of the two.',
            },
          ],
        },
      ],
    },
    {
      id: '4.3',
      title: 'Recognising an impairment loss',
      subsections: [
        {
          id: '4.3.1',
          title: 'Assets carried at cost',
          blocks: [
            {
              kind: 'p',
              text: 'An impairment loss on an asset carried at cost is recognised immediately in profit or loss, unless the asset is part of a cash-generating unit. The asset is then carried at recoverable amount on the revised basis over its remaining useful life.',
            },
            {
              kind: 'list',
              items: [
                'Depreciation is adjusted for future periods to spread the revised carrying amount over the remaining useful life.',
                'An impairment loss on a revalued asset is treated as a revaluation decrease: it goes to profit or loss unless it reverses a previous revaluation surplus for the same asset.',
                'For a revalued asset, the impairment loss is recognised in other comprehensive income to the extent of the existing revaluation surplus.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '4.4',
      title: 'Cash-generating units and goodwill',
      subsections: [
        {
          id: '4.4.1',
          title: 'Why cash-generating units are used',
          blocks: [
            {
              kind: 'p',
              text: 'Some assets do not produce cash flows on their own, such as a factory building or a brand. They are tested as part of a cash-generating unit (CGU), which is the smallest group of assets that produces cash inflows that are largely independent of other assets.',
            },
            {
              kind: 'list',
              items: [
                'The carrying amount of a CGU includes the assets that generate the cash inflows, excluding recognised liabilities unless the company cannot sell the asset without the liability.',
                'Goodwill is allocated to the CGUs or groups of CGUs that are expected to benefit from the business combination.',
                'An impairment loss for a CGU is allocated first to reduce goodwill, then to other assets pro rata to their carrying amounts, subject to a minimum of their individual recoverable amounts.',
              ],
            },
          ],
        },
        {
          id: '4.4.2',
          title: 'Corporate assets',
          blocks: [
            {
              kind: 'p',
              text: 'Corporate assets are group or divisional assets such as a head office building or research centre that do not generate cash inflows independently. They are allocated to CGUs on a reasonable and consistent basis, and a CGU is tested with its share of the corporate asset where a reasonable allocation can be made.',
            },
            {
              kind: 'tip',
              text: 'When a CGU includes goodwill, compare the carrying amount of the whole unit with its recoverable amount before you write anything down.',
            },
          ],
        },
      ],
    },
    {
      id: '4.5',
      title: 'Reversing an impairment loss',
      subsections: [
        {
          id: '4.5.1',
          title: 'When a reversal is allowed',
          blocks: [
            {
              kind: 'p',
              text: 'At each reporting date the company checks for signs that an impairment loss recognised in earlier periods may no longer exist or may have decreased. If so, the recoverable amount is recalculated. A reversal is recognised as income in profit or loss, or in OCI for a revalued asset.',
            },
            {
              kind: 'list',
              items: [
                'The reversal cannot take the carrying amount above what it would have been, net of depreciation, if the impairment had never been recognised.',
                'A reversal of an impairment loss on goodwill is never allowed.',
                'After a reversal, depreciation for future periods is adjusted to spread the new carrying amount over the remaining useful life.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
