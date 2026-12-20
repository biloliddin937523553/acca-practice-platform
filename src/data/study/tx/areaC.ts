import type { StudyChapter } from '../types';

/** TX-UK Area C: Chargeable gains for individuals. */
export const txAreaC: StudyChapter[] = [
  {
    number: 14,
    code: 'C1',
    title: 'Scope and exempt assets',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C1.1',
        title: 'The charge to capital gains tax',
        subsections: [
          {
            id: 'C1.1.1',
            title: 'Persons and events',
            blocks: [
              {
                kind: 'p',
                text: 'Capital gains tax (CGT) is charged on chargeable gains made by individuals and trustees on the disposal of chargeable assets. A disposal includes a sale, a gift, an exchange and the receipt of a capital sum derived from an asset.',
              },
              {
                kind: 'list',
                items: [
                  'UK resident and UK domiciled individuals are charged on gains on assets anywhere in the world.',
                  'Non-UK residents are charged on gains on UK land and buildings, including shares deriving their value from UK land, and on UK branch assets.',
                  'UK resident but non-UK domiciled individuals can use the remittance basis for foreign gains.',
                ],
              },
            ],
          },
        {
          id: 'C1.1.2',
          title: 'Chargeable assets',
          blocks: [
            {
              kind: 'p',
              text: 'Most assets are chargeable, including land and buildings, shares, business assets, paintings and other chattels, and foreign assets. Some assets are exempt by statute.',
            },
            {
              kind: 'list',
              items: [
                'A disposal at death is not a chargeable disposal for CGT. The beneficiary acquires the asset at its market value at the date of death instead.',
                'Company shares are chargeable assets for individuals and trustees; companies pay corporation tax on gains instead.',
                'The disposal of an asset is treated as made for market value if it is a gift or a sale at an undervalue to a connected person.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'C1.2',
        title: 'Exempt assets',
        subsections: [
          {
            id: 'C1.2.1',
            title: 'Common exemptions',
            blocks: [
              {
                kind: 'p',
                text: 'Some assets are exempt from CGT, so any gain or loss on them is ignored. Knowing the list saves time in the exam.',
              },
              {
                kind: 'table',
                headers: ['Exempt asset', 'Note'],
                rows: [
                  ['Private motor cars', 'Always exempt, whatever their value'],
                  ['Personal effects and chattels', 'Exempt if worth £6,000 or less on disposal (see C3.1.1)'],
                  ['Government gilts and qualifying corporate bonds', 'Exempt for individuals and trustees'],
                  ['Shares in an individual savings account (ISA)', 'Exempt while held in the ISA'],
                  ['Betting winnings and lottery prizes', 'Not chargeable disposals'],
                  ['Damages for personal injury or compensation', 'Exempt'],
                  ['Foreign currency held for personal use', 'Exempt up to £6,000 (or the examinable figure)'],
                ],
              },
            ],
          },
        {
          id: 'C1.2.2',
          title: 'Wasting assets',
          blocks: [
            {
              kind: 'p',
              text: 'A wasting asset is an asset with a predictable useful life of 50 years or less, such as a boat or an item of machinery. Wasting assets with a life of 50 years or less are exempt if they are chattels. For other wasting assets, the cost is reduced over the life of the asset.',
            },
            {
              kind: 'list',
              items: [
                'Freehold land and shares are not wasting assets.',
                'A leasehold with 50 years or less to run is a wasting asset, so the cost is written off over the lease term.',
                'Wasting assets used in a business may still be eligible for rollover relief (see C6.1.2).',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'C1.3',
        title: 'Residence and CGT',
        subsections: [
          {
            id: 'C1.3.1',
            title: 'Residence and gains',
            blocks: [
              {
                kind: 'p',
                text: 'Residence for CGT follows the statutory residence test used for income tax. A person who is not resident in the UK is not charged on most gains made while non-resident.',
              },
              {
                kind: 'list',
                items: [
                  'An individual who leaves the UK and becomes non-resident can still be charged on gains on UK residential property, and on assets used in a UK branch or agency.',
                  'Non-residents must report disposals of UK land within 60 days of completion.',
                  'If an individual is resident in more than one country, the double taxation agreement decides where the gain is taxed.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 15,
    code: 'C2',
    title: 'Basic principles of computing gains and losses',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C2.1',
        title: 'The gain computation',
        subsections: [
          {
            id: 'C2.1.1',
            title: 'Disposal proceeds and allowable cost',
            blocks: [
              {
                kind: 'p',
                text: 'The chargeable gain on a disposal is the disposal proceeds less the allowable cost. For most assets, the allowable cost includes the original acquisition cost and the incidental costs of acquisition and disposal, plus expenditure that has enhanced the value of the asset.',
              },
              {
                kind: 'table',
                headers: ['Item', 'Included?'],
                rows: [
                  ['Sale proceeds or market value on a gift', 'Yes: disposal proceeds'],
                  ['Purchase price of the asset', 'Yes: acquisition cost'],
                  ['Legal fees, stamp duty and commission on purchase', 'Yes: incidental acquisition costs'],
                  ['Legal fees, advertising and commission on sale', 'Yes: incidental disposal costs'],
                  ['Capital improvements to the asset', 'Yes, if reflected in the value at disposal'],
                  ['Repairs and maintenance', 'No: revenue expense, not capital'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'Enhancement expenditure must be capital in nature and must still be reflected in the asset at the date of disposal.',
                  'Indexation allowance is no longer available for individuals, except for companies on disposals before 1 January 2018.',
                ],
              },
            ],
          },
        {
          id: 'C2.1.2',
          title: 'Part disposals',
          blocks: [
            {
              kind: 'p',
              text: 'When only part of an asset is disposed of, the allowable cost is apportioned using the formula A ÷ (A + B), where A is the proceeds of the part disposed of and B is the market value of the part retained.',
            },
            {
              kind: 'example',
              text: 'A taxpayer bought 10 acres of land for £100,000 and sells 2 acres for £40,000 when the remaining 8 acres are worth £160,000. The allowable cost is £100,000 × 40,000 ÷ (40,000 + 160,000) = £20,000. The gain is £40,000 − £20,000 = £20,000.',
            },
          ],
        },
        ],
      },
      {
        id: 'C2.2',
        title: 'Shares and securities',
        subsections: [
          {
            id: 'C2.2.1',
            title: 'The matching rules',
            blocks: [
              {
                kind: 'p',
                text: 'When shares of the same class in the same company are disposed of, they are matched with acquisitions in a set order: first with shares acquired on the same day, then with shares acquired in the following 30 days, and finally with the section 104 pool of all shares acquired earlier.',
              },
              {
                kind: 'list',
                items: [
                  'The section 104 pool holds the total cost and number of shares acquired before the 30-day period.',
                  'The 30-day rule prevents a taxpayer from selling shares and buying them back immediately to create a loss that is not real.',
                  'A disposal of shares is treated as a disposal of the whole holding unless the taxpayer elects to identify shares, for example shares bought under an employee scheme.',
                ],
              },
            ],
          },
        {
          id: 'C2.2.2',
          title: 'Losses',
          blocks: [
            {
              kind: 'p',
              text: 'Allowable capital losses are set against gains of the same tax year. Any excess loss is carried forward and set against future gains only, after using the annual exempt amount where beneficial. Losses cannot be set against income.',
            },
            {
              kind: 'list',
              items: [
                'A loss on a transaction between connected persons is only allowable if the transaction is at arm\'s length.',
                'Losses must be claimed within four years after the end of the tax year in which the loss arose.',
                'A negligible value claim allows a loss to be claimed when an asset becomes worth little or nothing, even though it has not been sold.',
              ],
            },
            {
              kind: 'tip',
              text: 'Use losses in the year they arise before carrying them forward, because carried-forward losses can only be used if they save tax in the later year.',
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 16,
    code: 'C3',
    title: 'Disposals of movable and immovable property (chattels, wasting assets, private residence)',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C3.1',
        title: 'Chattels',
        subsections: [
          {
            id: 'C3.1.1',
            title: 'The £6,000 rule for chattels',
            blocks: [
              {
                kind: 'p',
                text: 'A chattel is tangible movable property, such as a painting, antique or item of jewellery. Gains on chattels are exempt if the disposal proceeds are £6,000 or less. If proceeds exceed £6,000, the gain is restricted to the lower of the actual gain and 5/3 × (proceeds − £6,000).',
              },
              {
                kind: 'list',
                items: [
                  'A loss on a chattel is restricted to the excess of the acquisition cost over the disposal proceeds, so it cannot exceed the original cost.',
                  'If the asset was acquired for more than £6,000 and sold for less than £6,000, neither the exemption nor the marginal relief applies in the usual way: losses are restricted, and gains are computed normally.',
                  'A set of items that forms a set or collection is treated as one asset for the £6,000 test.',
                ],
              },
            ],
          },
        {
          id: 'C3.1.2',
          title: 'Chattels and wasting assets',
          blocks: [
            {
              kind: 'p',
              text: 'Tangible movable property with a predictable useful life of 50 years or less is a wasting asset. A gain on a wasting chattel is exempt, but a loss is allowed if the asset was used in a business.',
            },
            {
              kind: 'example',
              text: 'A painting bought for £10,000 is sold for £25,000. The actual gain is £15,000. Marginal relief: 5/3 × (£25,000 − £6,000) = £31,667. The lower figure is £15,000, so the chargeable gain is £15,000.',
            },
          ],
        },
        ],
      },
      {
        id: 'C3.2',
        title: 'Private residence relief',
        subsections: [
          {
            id: 'C3.2.1',
            title: 'Qualifying residence',
            blocks: [
              {
                kind: 'p',
                text: 'A gain on the disposal of a dwelling house is exempt to the extent that it has been the individual\'s only or main residence throughout the period of ownership. Private residence relief (PRR) covers the house and its garden or grounds up to 0.5 hectares, or more if the size is needed for the reasonable enjoyment of the house.',
              },
              {
                kind: 'list',
                items: [
                  'The last nine months of ownership are always treated as a period of occupation, even if the owner has moved out.',
                  'A period of absence abroad can count as occupation if the individual worked abroad and the house was their main residence before and after, and they did not claim another property as their main residence.',
                  'PRR is not available for a property bought and held mainly for investment or for a holiday home that was never the main residence.',
                ],
              },
            ],
          },
        {
          id: 'C3.2.2',
          title: 'Restricting the relief',
          blocks: [
            {
              kind: 'p',
              text: 'If the house was not occupied for the whole period, the gain is time-apportioned. The exempt fraction is the number of months of qualifying occupation (including the last nine months) divided by the total months of ownership.',
            },
            {
              kind: 'list',
              items: [
                'A period of non-occupation before the individual took up residence does not qualify, although the last nine months always qualify.',
                'From April 2020, lettings relief is available only where the owner was in shared occupation with the tenant.',
                'Business use of part of the house can restrict the relief for that part.',
              ],
            },
            {
              kind: 'example',
              text: 'A house is owned for 120 months and occupied as the main residence for 90 months, with a 30-month period of absence that does not qualify. Gain is £60,000. Exempt gain = 90/120 × £60,000 = £45,000. Chargeable gain = £15,000.',
            },
          ],
        },
        ],
      },
      {
        id: 'C3.3',
        title: 'Land, buildings and leases',
        subsections: [
          {
            id: 'C3.3.1',
            title: 'Land and buildings',
            blocks: [
              {
                kind: 'p',
                text: 'Gains on the sale of land and buildings are chargeable unless a relief applies. The normal computation uses proceeds less original cost, enhancement expenditure and selling costs. For a property that has been let, any available relief such as PRR or incorporation relief should be considered.',
              },
              {
                kind: 'list',
                items: [
                  'A sale of part of a garden may be treated as a part disposal of the whole property, so the A ÷ (A + B) rule applies.',
                  'Capital expenditure on improvements can be deducted only if it is still reflected in the value of the property at the date of sale.',
                  'A sale of land that is not a capital asset, such as trading stock held by a property developer, is taxed as trading income instead.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 17,
    code: 'C4',
    title: 'Disposals of shares and securities',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C4.1',
        title: 'Matching shares: same day and 30 days',
        subsections: [
          {
            id: 'C4.1.1',
            title: 'The 30-day rule',
            blocks: [
              {
                kind: 'p',
                text: 'When an individual disposes of shares in a company and also acquires shares on the same day, the shares are matched first. Next, the disposal is matched with any acquisition in the following 30 days. Only then does the disposal come out of the section 104 pool.',
              },
              {
                kind: 'list',
                items: [
                  'Acquisitions in the 30 days after the disposal are matched with the disposal before older pool shares.',
                  'The cost of the shares matched with the disposal is deducted first, so the pool is used last.',
                  'The 30-day rule applies to shares of the same class in the same company, not to different companies.',
                ],
              },
            ],
          },
        {
          id: 'C4.1.2',
          title: 'The section 104 pool',
          blocks: [
            {
              kind: 'p',
              text: 'The section 104 pool contains all the shares of the same class in the same company acquired more than 30 days before the disposal. It records the total number of shares and the total cost. On a disposal, the average cost per share is the pool cost divided by the pool shares.',
            },
            {
              kind: 'example',
              text: 'A taxpayer bought 1,000 shares in X plc for £5,000 in 2018 and 2,000 shares for £13,000 in 2021. The pool has 3,000 shares costing £18,000. A sale of 1,500 shares in 2026 uses pool cost of 1,500 × £18,000 / 3,000 = £9,000.',
            },
            {
              kind: 'list',
              items: [
                'A bonus issue adds shares to the pool with no extra cost.',
                'A rights issue adds the new shares and the cost paid to the pool.',
                'A share consolidation reduces the number of shares in the pool but keeps the total cost the same.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'C4.2',
        title: 'Worked share disposal',
        subsections: [
          {
            id: 'C4.2.1',
            title: 'Combining the matching rules',
            blocks: [
              {
                kind: 'p',
                text: 'A taxpayer sells 2,000 shares in Y plc on 10 June 2026 for £20,000. The section 104 pool at that date holds 3,000 shares with a cost of £24,000. The taxpayer buys 500 shares on 20 June 2026 for £5,500 and bought 500 shares on 10 June 2026 for £5,200.',
              },
              {
                kind: 'example',
                text: 'Match 1: same-day purchase of 500 shares, cost £5,200. Match 2: 30-day purchase of 500 shares, cost £5,500. Match 3: remaining 1,000 shares from the pool, cost 1,000 × £24,000 / 3,000 = £8,000. Total allowable cost = £5,200 + £5,500 + £8,000 = £18,700. Chargeable gain = £20,000 − £18,700 = £1,300. The pool is left with 2,000 shares costing £16,000.',
              },
            ],
          },
        ],
      },
      {
        id: 'C4.3',
        title: 'Takeovers and reorganisations',
        subsections: [
          {
            id: 'C4.3.1',
            title: 'Share-for-share exchanges',
            blocks: [
              {
                kind: 'p',
                text: 'When a company is taken over and the shareholder receives shares in the new company in exchange for the old shares, the exchange is usually treated as not a disposal. The new shares take the original cost and acquisition date of the old shares.',
              },
              {
                kind: 'list',
                items: [
                  'If the shareholder also receives cash, the cash is treated as a part disposal for CGT.',
                  'The new shares are added to the section 104 pool at the cost of the old shares, unless the shareholder elects for the exchange to be treated as a disposal.',
                  'A paper-for-paper exchange does not create an immediate gain, so the taxpayer can defer the gain.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 18,
    code: 'C5',
    title: 'Computation of capital gains tax',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C5.1',
        title: 'Rates and the annual exempt amount',
        subsections: [
          {
            id: 'C5.1.1',
            title: 'CGT rates for individuals',
            blocks: [
              {
                kind: 'p',
                text: 'The annual exempt amount (AEA) for 2026/27 is £3,000. It is deducted from net gains after losses. The remaining taxable gain is charged at 18% to the extent that it falls within the basic rate band, and 24% above the basic rate band, for most assets including residential property and shares.',
              },
              {
                kind: 'list',
                items: [
                  'The basic rate band for CGT is £37,700, reduced by the amount of the individual\'s taxable income (after the personal allowance).',
                  'Where business asset disposal relief applies, the rate is 14% for disposals in 2025/26 and 18% for disposals on or after 6 April 2026, up to a lifetime limit of £1,000,000 of gains.',
                  'Trustees and personal representatives pay CGT at the main rate on gains above the annual exempt amount (with special rules for personal representatives).',
                ],
              },
            ],
          },
        {
          id: 'C5.1.2',
          title: 'Ordering the computation',
          blocks: [
            {
              kind: 'list',
              items: [
                'Step 1: calculate the gain or loss on each disposal.',
                'Step 2: deduct allowable losses of the same tax year (and brought-forward losses if beneficial).',
                'Step 3: deduct the annual exempt amount of £3,000.',
                'Step 4: calculate taxable income and find the unused basic rate band.',
                'Step 5: tax the gains at 18% within the unused basic rate band and 24% above it, with any BADR gains taxed separately at the BADR rate.',
              ],
            },
            {
              kind: 'tip',
              text: 'Deduct the personal allowance from income before you work out the unused basic rate band. Taxable income, not total income, is what reduces the band.',
            },
          ],
        },
        ],
      },
      {
        id: 'C5.2',
        title: 'Worked CGT computation',
        subsections: [
          {
            id: 'C5.2.1',
            title: 'Example: gains, losses and rates',
            blocks: [
              {
                kind: 'p',
                text: 'In 2026/27, an individual has taxable income (after the personal allowance) of £20,000. She makes a chargeable gain of £40,000 on the sale of shares and has a capital loss brought forward of £2,000. She has no other disposals.',
              },
              {
                kind: 'example',
                text: 'Net gain before losses = £40,000. Deduct brought-forward loss £2,000 = £38,000. Deduct annual exempt amount £3,000 = taxable gain £35,000. Unused basic rate band = £37,700 − £20,000 = £17,700. CGT = £17,700 × 18% = £3,186 plus (£35,000 − £17,700) × 24% = £4,152. Total CGT = £7,338.',
              },
            ],
          },
        {
          id: 'C5.2.2',
          title: 'Reporting and payment',
          blocks: [
            {
              kind: 'p',
              text: 'CGT is paid through self-assessment by 31 January after the end of the tax year in which the gain arises. A disposal of UK residential property must be reported to HMRC within 60 days of completion, with a payment on account of the tax due.',
            },
            {
              kind: 'list',
              items: [
                'A taxpayer with gains to report must register for self-assessment if not already registered.',
                'A 60-day report is required for UK residential property disposals by residents and non-residents, unless the gain is wholly covered by private residence relief.',
                'The final CGT liability is settled through the self-assessment return, with credit for any 60-day payment.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'C5.3',
        title: 'Non-residents and UK property',
        subsections: [
          {
            id: 'C5.3.1',
            title: 'Non-resident CGT',
            blocks: [
              {
                kind: 'p',
                text: 'Non-UK residents pay CGT on disposals of UK residential and commercial property, and on shares in companies that derive at least 75% of their value from UK land. The same CGT rates and annual exempt amount apply.',
              },
              {
                kind: 'list',
                items: [
                  'A non-resident can claim private residence relief for a UK home if the conditions are met.',
                  'The 60-day reporting and payment rules apply to all non-residents disposing of UK land.',
                  'Rebasing to the value at 5 April 2015 applies for non-residents who held UK residential property before that date.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 19,
    code: 'C6',
    title: 'Reliefs (rollover, gift holdover) and basic CGT planning',
    practiceTopicId: 'tx-c-cgt',
    sections: [
      {
        id: 'C6.1',
        title: 'Business asset reliefs',
        subsections: [
          {
            id: 'C6.1.1',
            title: 'Business asset disposal relief (BADR)',
            blocks: [
              {
                kind: 'p',
                text: 'Business asset disposal relief gives a lower CGT rate on gains on qualifying disposals of business assets. The qualifying gain is taxed at 14% for disposals in 2025/26 and 18% for disposals on or after 6 April 2026, up to a lifetime limit of £1,000,000.',
              },
              {
                kind: 'list',
                items: [
                  'Qualifying disposals include the whole or part of a trading business, and shares in a personal trading company where the individual has at least 5% of the shares and voting rights and has been an employee or director for two years.',
                  'The business or company must be a trading business, and the individual must have owned the business for at least two years.',
                  'The relief is given by taxing the qualifying gain at the BADR rate instead of the normal CGT rate.',
                ],
              },
            ],
          },
        {
          id: 'C6.1.2',
          title: 'Rollover relief',
          blocks: [
            {
              kind: 'p',
              text: 'Rollover relief (business asset rollover relief) lets a trader defer a gain on the disposal of a business asset when the proceeds are reinvested in a replacement business asset. The gain is deducted from the cost of the new asset, so it reduces the gain on a later disposal.',
            },
            {
              kind: 'list',
              items: [
                'Both the old asset and the new asset must be used in the trade and qualify for the relief.',
                'The new asset must be acquired within 12 months before and 36 months after the disposal (or longer in some cases).',
                'If only part of the proceeds is reinvested, the gain is rolled over only to the extent of the amount reinvested.',
              ],
            },
            {
              kind: 'tip',
              text: 'Rollover relief reduces the cost of the new asset. Do not deduct the rolled-over gain from the disposal proceeds of the old asset.',
            },
          ],
        },
        ],
      },
      {
        id: 'C6.2',
        title: 'Gift relief and other reliefs',
        subsections: [
          {
            id: 'C6.2.1',
            title: 'Gift holdover relief',
            blocks: [
              {
                kind: 'p',
                text: 'Gift holdover relief (gift relief) allows a gain on a gift of qualifying business assets or certain shares to be held over and paid by the recipient when the asset is later sold. The gain is deducted from the recipient\'s acquisition cost.',
              },
              {
                kind: 'list',
                items: [
                  'The gift must be of qualifying business assets, or of shares or securities in a trading company or holding company of a trading group.',
                  'The donor and recipient must both claim the relief, and the recipient must be resident in the UK.',
                  'If the gift is of shares in a trading company, the recipient must hold at least 25%, or the gift must be of unquoted shares.',
                ],
              },
            ],
          },
        {
          id: 'C6.2.2',
          title: 'Other deferral reliefs',
          blocks: [
            {
              kind: 'p',
              text: 'Gains on investments in enterprise investment scheme (EIS) or seed enterprise investment scheme (SEIS) shares can be deferred by claiming deferral relief. The gain is charged when the EIS or SEIS shares are sold or within three years of issue.',
            },
            {
              kind: 'list',
              items: [
                'Investors\' relief for EIS shares is no longer available for disposals on or after 30 October 2024; such gains may qualify for BADR.',
                'The gain deferred is deducted from the cost of the EIS shares for CGT purposes.',
                'The reliefs are claims made in the tax return, so the taxpayer must keep evidence of the qualifying investment.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'C6.3',
        title: 'Basic CGT planning',
        subsections: [
          {
            id: 'C6.3.1',
            title: 'Using the annual exemption and timing',
            blocks: [
              {
                kind: 'p',
                text: 'Because the annual exempt amount and the CGT rate bands apply each year, timing can reduce the overall CGT bill. Spreading disposals across tax years can use the annual exempt amount and keep gains in the lower rate band.',
              },
              {
                kind: 'list',
                items: [
                  'Use the annual exempt amount each year by making disposals up to the exempt limit where that is appropriate.',
                  'A transfer between spouses or civil partners is treated as made at no gain and no loss, so the recipient can use their own annual exemption and lower rate band on a later sale.',
                  'Claim BADR on qualifying business disposals, and roll over gains by reinvesting in qualifying assets.',
                ],
              },
              {
                kind: 'tip',
                text: 'When asked for CGT planning advice, name the relief or allowance, say what the taxpayer should do, and quantify the saving where possible.',
              },
            ],
          },
        ],
      },
    ],
  },
];
