import type { StudyChapter } from '../types';

/** TX-UK Area D: Inheritance tax. */
export const txAreaD: StudyChapter[] = [
  {
    number: 20,
    code: 'D1',
    title: 'Basic principles of transfers of value',
    practiceTopicId: 'tx-d-iht',
    sections: [
      {
        id: 'D1.1',
        title: 'Transfers of value',
        subsections: [
          {
            id: 'D1.1.1',
            title: 'Lifetime transfers and death',
            blocks: [
              {
                kind: 'p',
                text: 'Inheritance tax (IHT) is charged on the value transferred by a transfer of value. A transfer of value is a disposition that reduces the value of the transferor\'s estate. A gift of cash or assets is the most common example.',
              },
              {
                kind: 'list',
                items: [
                  'A chargeable lifetime transfer (CLT) is a transfer that is not exempt, not a potentially exempt transfer, and not made on death. Gifts into most trusts are CLTs.',
                  'A potentially exempt transfer (PET) is a gift to an individual (or to certain disabled person\'s trusts or bereaved minors\' trusts). No IHT is charged when the gift is made; it becomes chargeable if the donor dies within seven years.',
                  'Death is the most important transfer of value: IHT is charged on the value of the estate immediately before death.',
                ],
              },
              {
                kind: 'tip',
                text: 'Work out whether a lifetime gift is exempt, a PET or a CLT before you compute any tax. The label decides when tax is due and at what rate.',
              },
            ],
          },
        {
          id: 'D1.1.2',
          title: 'The seven-year accumulation principle',
          blocks: [
            {
              kind: 'p',
              text: 'Lifetime chargeable transfers are accumulated over a seven-year period. Each transfer uses the nil rate band available at its date. If the total of transfers in the previous seven years plus the current transfer exceeds the nil rate band, the excess is chargeable.',
            },
            {
              kind: 'list',
              items: [
                'The nil rate band for 2026/27 is £325,000. It has been frozen for several years.',
                'Only chargeable lifetime transfers and PETs that become chargeable on death are included in the seven-year cumulation. Exempt gifts are left out.',
                'A gift made more than seven years before the current transfer drops out of the cumulation.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'D1.2',
        title: 'Exempt transfers and lifetime tax',
        subsections: [
          {
            id: 'D1.2.1',
            title: 'Transfers between spouses and charities',
            blocks: [
              {
                kind: 'p',
                text: 'A transfer between spouses or civil partners is exempt if both are domiciled in the UK. Gifts to charities and gifts for national purposes are also exempt.',
              },
              {
                kind: 'list',
                items: [
                  'A gift to a non-UK domiciled spouse is exempt only up to £325,000 in total during life.',
                  'A gift to a political party is exempt if the party had at least two MPs elected at the last general election or received at least 150,000 votes.',
                  'Exempt gifts are not included in the seven-year cumulation.',
                ],
              },
            ],
          },
        {
          id: 'D1.2.2',
          title: 'Tax on chargeable lifetime transfers',
          blocks: [
            {
              kind: 'p',
              text: 'IHT on a chargeable lifetime transfer is charged at 20% of the value transferred above the available nil rate band. The tax is due from the transferor, but the transferor and transferee can agree that the transferee pays the tax.',
            },
            {
              kind: 'example',
              text: 'In 2026/27 a taxpayer makes a gift of £500,000 into a discretionary trust. She made no earlier chargeable transfers. Available nil rate band is £325,000. Taxable amount = £500,000 − £325,000 = £175,000. Lifetime IHT at 20% = £35,000.',
            },
            {
              kind: 'list',
              items: [
                'Lifetime tax is paid by the transferor within six months after the end of the month in which the transfer is made.',
                'The transfer uses £500,000 of the nil rate band, so the next seven years of gifts have nil band of £325,000 − £500,000, which is nil (the excess only uses the band up to £325,000).',
              ],
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 21,
    code: 'D2',
    title: 'Liabilities on chargeable lifetime transfers and on death',
    practiceTopicId: 'tx-d-iht',
    sections: [
      {
        id: 'D2.1',
        title: 'Tax on a death within seven years',
        subsections: [
          {
            id: 'D2.1.1',
            title: 'Additional tax on lifetime transfers',
            blocks: [
              {
                kind: 'p',
                text: 'If the donor dies within seven years of making a PET, the PET becomes chargeable. If the donor dies within seven years of making a CLT, extra tax may be due. The tax on death is calculated using the rates and nil rate band at the date of death, with taper relief for the time between the gift and death.',
              },
              {
                kind: 'table',
                headers: ['Years between gift and death', 'Percentage of death tax charged'],
                rows: [
                  ['0 to 3 years', '100%'],
                  ['3 to 4 years', '80%'],
                  ['4 to 5 years', '60%'],
                  ['5 to 6 years', '40%'],
                  ['6 to 7 years', '20%'],
                  ['7 years or more', '0% (PET exempt; CLT falls out of cumulation)'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'A PET uses the nil rate band at the date of death when it becomes chargeable, not the band at the date of the gift.',
                  'Taper relief applies only to the tax on the gift; it does not change the value of the gift used in the cumulation.',
                  'The donee of a PET is liable for the tax, but the estate can pay it if the donee does not.',
                ],
              },
            ],
          },
        {
          id: 'D2.1.2',
          title: 'Worked example: PET and CLT on death',
          blocks: [
            {
              kind: 'p',
              text: 'In May 2023, a donor made a gift of £400,000 into a trust (a CLT) and paid lifetime tax. In June 2024 she gave £300,000 to her son (a PET). She dies in December 2026. No other gifts were made and the nil rate band is £325,000.',
            },
            {
              kind: 'example',
              text: 'CLT (May 2023): £400,000 − £325,000 = £75,000 × 20% = £15,000 lifetime tax paid. On death in December 2026 (3 years and 7 months after the CLT), death tax at 40% on £75,000 = £30,000, less lifetime tax £15,000 = £15,000 extra, reduced by taper relief of 60% (3 to 4 years) = £6,000 extra due. PET (June 2024): cumulative total £400,000 + £300,000 = £700,000. Nil rate band used by the CLT = £325,000, so the PET is fully chargeable: £300,000 × 40% = £120,000, reduced by taper relief for 2 to 3 years (100%) = £120,000 due from the son.',
            },
          ],
        },
        ],
      },
      {
        id: 'D2.2',
        title: 'Tax on the death estate',
        subsections: [
          {
            id: 'D2.2.1',
            title: 'Valuing the death estate',
            blocks: [
              {
                kind: 'p',
                text: 'IHT is charged on the value of all the property to which the deceased was beneficially entitled at the date of death, including the share of jointly owned property, assets held in trust in which the deceased had an interest, and gifts with reservation of benefit. Debts, funeral expenses and reasonable administration expenses are deducted.',
              },
              {
                kind: 'list',
                items: [
                  'The value of the estate is reduced by exemptions such as gifts to a spouse, gifts to charity and the transferable nil rate band from a predeceased spouse.',
                  'The estate is charged at 40% on the amount above the nil rate band and the residence nil rate band, after deducting cumulative lifetime transfers in the seven years before death.',
                  'If 10% or more of the net estate is left to charity, the rate on the rest of the estate is reduced to 36%.',
                ],
              },
            ],
          },
        {
          id: 'D2.2.2',
          title: 'The residence nil rate band',
          blocks: [
            {
              kind: 'p',
              text: 'The residence nil rate band (RNRB) gives an extra nil rate band of up to £175,000 where the deceased\'s home is left to direct descendants such as children or grandchildren. The family home must be included in the estate and passed to a direct descendant.',
            },
            {
              kind: 'list',
              items: [
                'The RNRB is tapered away by £1 for every £2 by which the estate exceeds £2,000,000.',
                'If the deceased or their spouse sold the home or downsized on or after 8 July 2015, the brought-forward allowance may preserve the RNRB.',
                'The RNRB and any unused nil rate band can be transferred to a surviving spouse or civil partner.',
              ],
            },
            {
              kind: 'table',
              headers: ['Band (2026/27)', 'Amount'],
              rows: [
                ['Nil rate band', '£325,000'],
                ['Residence nil rate band', '£175,000 (where home passes to direct descendants)'],
                ['Combined for an unmarried estate', 'Up to £500,000'],
                ['Combined with transferred bands from a spouse', 'Up to £1,000,000'],
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'D2.3',
        title: 'Comprehensive IHT computation',
        subsections: [
          {
            id: 'D2.3.1',
            title: 'Worked example: death estate',
            blocks: [
              {
                kind: 'p',
                text: 'A woman dies in 2026/27 leaving an estate worth £1,200,000. It includes a home worth £400,000 left to her daughter, and the rest is left to her son. She made no lifetime transfers and has no predeceased spouse, so no transferred nil rate bands apply.',
              },
              {
                kind: 'example',
                text: 'Chargeable estate = £1,200,000. Nil rate band = £325,000. The RNRB of £175,000 applies because the home of £400,000 is left to a direct descendant, and the estate is below £2,000,000, so no taper applies. Taxable estate = £1,200,000 − £325,000 − £175,000 = £700,000. IHT at 40% = £280,000.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 22,
    code: 'D3',
    title: 'Exemptions in deferring and minimising IHT',
    practiceTopicId: 'tx-d-iht',
    sections: [
      {
        id: 'D3.1',
        title: 'Annual and small exemptions',
        subsections: [
          {
            id: 'D3.1.1',
            title: 'Annual exemption and small gifts',
            blocks: [
              {
                kind: 'p',
                text: 'Each tax year a person can give away £3,000 under the annual exemption free of IHT. Small gifts of up to £250 per recipient per tax year are also exempt. These exemptions are used before any other exemption for the same gift.',
              },
              {
                kind: 'list',
                items: [
                  'Any unused annual exemption can be carried forward for one tax year only, and is used before the current year\'s exemption.',
                  'The small gifts exemption cannot be used with another exemption on the same gift to the same person.',
                  'Exempt gifts are excluded from the seven-year cumulation, which can keep later gifts within the nil rate band.',
                ],
              },
            ],
          },
        {
          id: 'D3.1.2',
          title: 'Normal expenditure and wedding gifts',
          blocks: [
            {
              kind: 'p',
              text: 'Gifts made out of income that are normal expenditure of the donor are exempt if they do not reduce the donor\'s normal standard of living. The exemption covers regular payments such as monthly gifts or insurance premiums.',
            },
            {
              kind: 'list',
              items: [
                'Wedding or civil partnership gifts are exempt up to £5,000 from a parent, £2,500 from a grandparent or remote ancestor, and £1,000 from any other person.',
                'The gift must be made on the occasion of the marriage or civil partnership, and the exemption can be combined with the annual exemption.',
                'Gifts for the maintenance of family members, such as minor children, are exempt.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'D3.2',
        title: 'Business and agricultural relief',
        subsections: [
          {
            id: 'D3.2.1',
            title: 'Business relief',
            blocks: [
              {
                kind: 'p',
                text: 'Business relief (formerly business property relief) reduces the value of a business or business assets for IHT. The relief is 100% for an unquoted trading company or an unincorporated business, and 50% for quoted shares that give control of a company and certain other assets.',
              },
              {
                kind: 'list',
                items: [
                  'The business or shares must have been owned by the transferor for at least two years before the transfer.',
                  'Business relief covers unquoted trading shares, an interest in a trading partnership or sole trade, and unquoted securities. It does not cover shares in an investment company.',
                  'The relief applies to lifetime transfers and to the death estate, and reduces the value before the nil rate band is applied.',
                ],
              },
              {
                kind: 'tip',
                text: 'Business relief can reduce a chargeable estate to nil. Check the type of company and the ownership period before you apply the relief.',
              },
            ],
          },
        {
          id: 'D3.2.2',
          title: 'Agricultural relief and quick succession relief',
          blocks: [
            {
              kind: 'p',
              text: 'Agricultural relief applies to agricultural property, such as farmland and farm buildings, and is 100% if the deceased owned the land and farmed it (or let it on a tenancy) for two years, or 50% if the land was let on a longer tenancy from before 1995. Quick succession relief reduces tax where the same property is taxed twice within five years.',
            },
            {
              kind: 'list',
              items: [
                'The land must be in the UK, the Isle of Man or the Channel Islands and used for agriculture or farming.',
                'Quick succession relief is a percentage of the earlier transfer tax: 100% for one year, tapering to 20% at four to five years, applied to the value transferred.',
                'A deed of variation lets beneficiaries change the terms of a will within two years of death, which can redirect gifts to use exemptions.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'D3.3',
        title: 'Planning with lifetime gifts',
        subsections: [
          {
            id: 'D3.3.1',
            title: 'Using the exemptions and the seven-year rule',
            blocks: [
              {
                kind: 'p',
                text: 'IHT planning often aims to reduce the estate by making lifetime gifts, using annual exemptions and leaving assets to exempt beneficiaries. A PET that survives the donor by seven years is completely free of IHT.',
              },
              {
                kind: 'list',
                items: [
                  'Use the annual exemption each year and carry forward any unused amount for one year.',
                  'Gifts between spouses are exempt, so assets can be transferred to use the spouse\'s nil rate bands on death.',
                  'Business relief and agricultural relief can pass qualifying assets free of IHT, so keep ownership for at least two years before a gift or death.',
                  'Keep records of gifts and their dates so that the seven-year cumulation can be checked.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 23,
    code: 'D4',
    title: 'Payment of inheritance tax',
    practiceTopicId: 'tx-d-iht',
    sections: [
      {
        id: 'D4.1',
        title: 'Due dates and who pays',
        subsections: [
          {
            id: 'D4.1.1',
            title: 'Who is liable and when tax is due',
            blocks: [
              {
                kind: 'p',
                text: 'Tax on a chargeable lifetime transfer is due from the transferor, or from the transferee if the transferor and transferee agree. Tax on a PET that becomes chargeable on death is due from the donee. Tax on the death estate is due from the personal representatives, paid before a grant of probate is issued.',
              },
              {
                kind: 'list',
                items: [
                  'Lifetime tax on a CLT is due six months after the end of the month in which the transfer is made.',
                  'Tax on the death estate is due six months after the end of the month of death.',
                  'Tax on a PET is due six months after the end of the month of death if the donor dies within seven years.',
                ],
              },
            ],
          },
        {
          id: 'D4.1.2',
          title: 'Instalment option',
          blocks: [
            {
              kind: 'p',
              text: 'IHT on certain assets can be paid by ten equal annual instalments with interest, starting six months after the end of the month of death. The instalment option applies to land and buildings, and to shares and securities that were unquoted or gave control of a quoted company at the date of death.',
            },
            {
              kind: 'list',
              items: [
                'If the asset is sold before all instalments are paid, the outstanding tax becomes payable immediately.',
                'Interest is charged on the unpaid instalments from the date the first instalment is due.',
                'The personal representatives can still pay the whole tax earlier if they prefer.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'D4.2',
        title: 'Reporting and compliance',
        subsections: [
          {
            id: 'D4.2.1',
            title: 'IHT accounts and returns',
            blocks: [
              {
                kind: 'p',
                text: 'An IHT account must be delivered to HMRC for chargeable lifetime transfers, for PETs when the donor dies within seven years, and for the death estate. The account reports the value of the assets and liabilities and claims any reliefs and exemptions.',
              },
              {
                kind: 'list',
                items: [
                  'Personal representatives normally complete form IHT400 and the supporting schedules, as well as an IHT205 for simpler estates.',
                  'The account is due within 12 months of the end of the month of death, but tax must be paid earlier to obtain probate.',
                  'Penalties and interest apply for late accounts and late payment.',
                ],
              },
              {
                kind: 'tip',
                text: 'In an exam question, state who is liable, the due date and whether instalments are available. Each point carries a mark.',
              },
            ],
          },
        ],
      },
    ],
  },
];
