import type { StudyChapter } from '../types';

/** TX-UK Area E: Corporation tax liabilities. */
export const txAreaE: StudyChapter[] = [
  {
    number: 24,
    code: 'E1',
    title: 'Scope of corporation tax',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E1.1',
        title: 'Companies and accounting periods',
        subsections: [
          {
            id: 'E1.1.1',
            title: 'Who pays corporation tax',
            blocks: [
              {
                kind: 'p',
                text: 'Corporation tax is charged on the taxable profits of UK resident companies and on the UK profits of non-UK resident companies. A company means a body corporate, so partnerships and sole traders pay income tax instead.',
              },
              {
                kind: 'list',
                items: [
                  'A UK resident company is charged on its worldwide profits, including income and chargeable gains.',
                  'A non-UK resident company is charged on profits from a UK permanent establishment and on gains on UK land.',
                  'A company can have more than one accounting period, and each accounting period is charged separately.',
                ],
              },
            ],
          },
        {
          id: 'E1.1.2',
          title: 'Accounting periods',
          blocks: [
            {
              kind: 'p',
              text: 'An accounting period for corporation tax is normally the period for which the company prepares its accounts, up to a maximum of 12 months. If the accounts cover more than 12 months, the period is split into two accounting periods.',
              },
              {
                kind: 'list',
                items: [
                  'An accounting period begins when the company comes within the charge to corporation tax, or when the previous accounting period ends.',
                  'It ends 12 months after it begins, or at the end of the company\'s accounting reference date if sooner, or when the company ceases to be within the charge.',
                  'If the accounting period is shorter than 12 months, the corporation tax rates and limits are time-apportioned.',
                ],
              },
            ],
        },
        ],
      },
      {
        id: 'E1.2',
        title: 'Taxable total profits',
        subsections: [
          {
            id: 'E1.2.1',
            title: 'Building taxable total profits',
            blocks: [
              {
                kind: 'p',
                text: 'Taxable total profits (TTP) are the company\'s total taxable profits from all sources, after deductions and reliefs. Income is calculated under the rules for each source, and chargeable gains are added.',
              },
              {
                kind: 'list',
                items: [
                  'Trading profits are adjusted from the accounting profit using the tax rules. Income from property, interest and dividends is taxed separately under the loan relationship and intangibles rules.',
                  'Qualifying charitable donations are deducted from total profits to arrive at TTP.',
                  'The company then pays corporation tax on TTP at the main rate or small profits rate, with marginal relief where applicable.',
                ],
              },
            ],
          },
        {
          id: 'E1.2.2',
          title: 'Deductible and non-deductible expenditure',
          blocks: [
            {
              kind: 'p',
              text: 'For a trading company, expenditure is deductible if it is wholly and exclusively for the purposes of the trade. Capital expenditure is not deductible against income; it may qualify for capital allowances. A dividend paid by the company is not deductible, and dividends received are exempt.',
            },
            {
              kind: 'list',
              items: [
                'Depreciation and accounting amortisation are added back and replaced by capital allowances.',
                'Business entertaining of clients is not deductible; staff entertaining is deductible.',
                'Interest paid by a company is deductible under the loan relationship rules, subject to restrictions for late payment and distributions.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E1.3',
        title: 'Close companies',
        subsections: [
          {
            id: 'E1.3.1',
            title: 'Loans to participators',
            blocks: [
              {
                kind: 'p',
                text: 'A close company is a UK company controlled by five or fewer participators, or by any number of participators who are also directors. Close companies must pay a tax charge on loans or advances to participators, called a loan to participators charge.',
              },
              {
                kind: 'list',
                items: [
                  'The charge is 33.75% of the loan amount and is due nine months and one day after the end of the accounting period.',
                  'The charge is repaid when the loan is repaid, released or written off by the company.',
                  'Benefits provided to participators and their families may also be treated as distributions or as director\'s benefits.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 25,
    code: 'E2',
    title: 'Taxable total profits (including capital allowances)',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E2.1',
        title: 'Trading profits of a company',
        subsections: [
          {
            id: 'E2.1.1',
            title: 'Adjusting the accounting profit',
            blocks: [
              {
                kind: 'p',
                text: 'Start with the net profit per the accounts, add back disallowable expenditure and deduct items that are deductible for tax but not in the accounts. The result after capital allowances is the company\'s trading profit.',
              },
              {
                kind: 'list',
                items: [
                  'Common add-backs: depreciation, amortisation of assets not qualifying for the intangible regime, client entertaining, fines and penalties, general provisions and donations.',
                  'Common deductions: capital allowances, tax-deductible expenditure not in the accounts, and certain deductions for intangible assets.',
                  'Accruals and prepayments follow the accounts where they are in accordance with generally accepted accounting practice.',
                ],
              },
            ],
          },
        {
          id: 'E2.1.2',
          title: 'Loan relationships and intangible assets',
          blocks: [
            {
              kind: 'p',
              text: 'Interest and other finance income and expense of a company are taxed under the loan relationship rules. Intangible fixed assets, such as purchased goodwill and patents, are dealt with under the corporate intangible regime, with deductions for amortisation and, in some cases, debits and credits on revaluation.',
            },
            {
              kind: 'list',
              items: [
                'Most interest income and expense is taxed on an accruals basis, not when it is paid.',
                'A company can make an irrevocable election for certain intangible assets to be treated as if they were taxed under the capital gains rules.',
                'R&D expenditure may qualify for an additional deduction or a taxable credit depending on the company\'s size and the scheme in force.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E2.2',
        title: 'Capital allowances for companies',
        subsections: [
          {
            id: 'E2.2.1',
            title: 'AIA and writing down allowances',
            blocks: [
              {
                kind: 'p',
                text: 'Companies claim capital allowances on plant and machinery in the same way as unincorporated businesses. The Annual Investment Allowance gives 100% relief on qualifying expenditure up to £1,000,000 per year. The main pool gets a writing down allowance of 18% on a reducing balance basis.',
              },
              {
                kind: 'list',
                items: [
                  'The special rate pool gets a writing down allowance of 6% on a reducing balance basis.',
                  'The AIA is available for all businesses, but the limit is shared between companies in a group or under common control.',
                  'A company cannot claim AIA on cars.',
                ],
              },
            ],
          },
        {
          id: 'E2.2.2',
          title: 'Cars and structures and buildings',
          blocks: [
            {
              kind: 'p',
              text: 'For companies, cars are pooled in the main pool if CO2 emissions are 50g/km or less (new cars may qualify for a first-year allowance) and in the special rate pool if emissions are above 50g/km. No private use restriction applies to a company\'s cars.',
            },
            {
              kind: 'list',
              items: [
                'Structures and buildings allowance gives a straight-line deduction of 3% on qualifying construction costs for 33 years and 1/3.',
                'Integral features, such as electrical systems and heating, go into the special rate pool.',
                'The private use of an asset by a director does not reduce the company\'s capital allowances; it may create a taxable benefit instead.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E2.3',
        title: 'Research and development and other reliefs',
        subsections: [
          {
            id: 'E2.3.1',
            title: 'R&D tax relief',
            blocks: [
              {
                kind: 'p',
                text: 'Companies that spend money on qualifying research and development can claim tax relief. Under the merged R&D scheme, the relief is given as a taxable above-the-line expenditure credit based on qualifying R&D expenditure. R&D-intensive small companies may qualify for the enhanced R&D intensive support scheme.',
              },
              {
                kind: 'list',
                items: [
                  'Qualifying costs include staff costs, consumable items and software, and payments to subcontractors subject to conditions.',
                  'The credit is recognised as income in the accounts and is taxable, with the company\'s PAYE and NIC liabilities also considered.',
                  'Always check the rates and rules in the examinable documents, as the R&D schemes have changed in recent years.',
                ],
              },
            ],
          },
        {
          id: 'E2.3.2',
          title: 'Patent box and creative reliefs',
          blocks: [
            {
              kind: 'p',
              text: 'The patent box gives a reduced rate of corporation tax on profits from qualifying patented inventions. Companies may also claim other reliefs, such as creative industry tax reliefs and the research and development capital allowances.',
            },
            {
              kind: 'list',
              items: [
                'The patent box deduction is calculated using the patent box fraction and is deducted from trading income.',
                'The company must have developed the patented invention or made a significant contribution to it.',
                'Reliefs are claimed in the company\'s tax return, so keep the supporting calculations.',
              ],
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 26,
    code: 'E3',
    title: 'Chargeable gains for companies',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E3.1',
        title: 'Computing gains for companies',
        subsections: [
          {
            id: 'E3.1.1',
            title: 'Gains and indexation allowance',
            blocks: [
              {
                kind: 'p',
                text: 'Companies pay corporation tax on their chargeable gains at the corporation tax rate, not CGT rates. Gains are computed in the same way as for individuals, with an indexation allowance that removes the effect of inflation up to December 2017.',
              },
              {
                kind: 'list',
                items: [
                  'Indexation allowance is based on the retail prices index from the date of acquisition to the date of disposal, but frozen at December 2017.',
                  'The allowance cannot create or increase a loss: the gain is reduced to nil at most.',
                  'There is no annual exempt amount for companies.',
                ],
              },
            ],
          },
        {
          id: 'E3.1.2',
          title: 'Shares held by companies',
          blocks: [
            {
              kind: 'p',
              text: 'Shares held by a company use the same matching rules for the 30-day period, but the section 104 pool also includes an indexation allowance on the pool cost.',
            },
            {
              kind: 'list',
              items: [
                'The indexation allowance on a disposal is calculated on the indexed cost of the shares disposed of.',
                'A disposal of shares may be exempt under the substantial shareholding exemption (see E3.3.2).',
                'If a company makes a loss on shares, the loss may be restricted if the shares were acquired from a connected person.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E3.2',
        title: 'Losses and groups',
        subsections: [
          {
            id: 'E3.2.1',
            title: 'Using capital losses',
            blocks: [
              {
                kind: 'p',
                text: 'A company\'s allowable capital loss is set against chargeable gains of the same accounting period first. Any excess can be set against gains of other group companies in the same period, or carried forward against future total profits.',
              },
              {
                kind: 'list',
                items: [
                  'Current-year capital losses can be set against total profits of the same accounting period, not only gains, if a claim is made.',
                  'Brought-forward capital losses can be set against total profits of later periods when a claim is made.',
                  'Losses are used in the most beneficial order: current-year losses against total profits, then brought-forward losses.',
                ],
              },
            ],
          },
        {
          id: 'E3.2.2',
          title: 'Group gains and no gain, no loss transfers',
          blocks: [
            {
              kind: 'p',
              text: 'A transfer of an asset between two companies in the same 75% group is treated as made at no gain and no loss. The receiving company takes over the transferor\'s cost and ownership history, and any gain is deferred until the asset leaves the group.',
            },
            {
              kind: 'list',
              items: [
                'If the receiving company leaves the group within six years of the transfer, a degrouping charge may bring the deferred gain back into the charge to tax.',
                'A capital loss on a transfer between group companies is restricted, so it cannot be created artificially.',
                'The 75% group for chargeable gains is based on effective interest, including rights to profits and assets.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E3.3',
        title: 'Reliefs for company gains',
        subsections: [
          {
            id: 'E3.3.1',
            title: 'Rollover relief and gift relief',
            blocks: [
              {
                kind: 'p',
                text: 'Companies can claim business asset rollover relief when they reinvest the proceeds of a qualifying business asset in a replacement asset. Gift holdover relief is not available to companies in the same way as for individuals, but a transfer within a 75% group is on a no gain, no loss basis.',
              },
              {
                kind: 'list',
                items: [
                  'Rollover relief reduces the cost of the new asset by the rolled-over gain.',
                  'The replacement asset must be acquired within 12 months before and 36 months after the disposal.',
                  'Gains on assets used in a trade qualify; gains on investment assets do not.',
                ],
              },
            ],
          },
        {
          id: 'E3.3.2',
          title: 'Substantial shareholding exemption',
          blocks: [
            {
              kind: 'p',
              text: 'The substantial shareholding exemption (SSE) exempts from corporation tax a gain on the disposal of shares in a trading company or the holding company of a trading group. The investing company must have held at least 10% of the ordinary shares for a continuous period of 12 months in the two years before the disposal.',
            },
            {
              kind: 'list',
              items: [
                'The investing company must be a trading company or a member of a trading group for the 12 months before the disposal.',
                'The exemption applies to gains only; losses are not allowable.',
                'The rules were widened from 1 April 2017, removing the trading requirement for the investing company in some cases; use the rules in the examinable documents.',
              ],
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 27,
    code: 'E4',
    title: 'Comprehensive computation of corporation tax liability',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E4.1',
        title: 'Rates and marginal relief',
        subsections: [
          {
            id: 'E4.1.1',
            title: 'Main rate and small profits rate',
            blocks: [
              {
                kind: 'p',
                text: 'For financial year 2025, the corporation tax rate is 25% for companies with profits over £250,000 and 19% for companies with profits of £50,000 or less. Between these limits, marginal relief gives a gradual increase from 19% to 25%.',
              },
              {
                kind: 'table',
                headers: ['Taxable total profits', 'Rate'],
                rows: [
                  ['Up to £50,000', 'Small profits rate: 19%'],
                  ['£50,001 to £250,000', 'Main rate 25% less marginal relief'],
                  ['Over £250,000', 'Main rate: 25%'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'Marginal relief = (upper limit − augmented profits) × (taxable total profits ÷ augmented profits) × 3/200.',
                  'Augmented profits are taxable total profits plus exempt distributions from companies not in the same group.',
                  'The limits are divided by the number of associated companies and time-apportioned for short accounting periods.',
                ],
              },
            ],
          },
        {
          id: 'E4.1.2',
          title: 'Associated companies',
          blocks: [
            {
              kind: 'p',
              text: 'A company is associated with another if one controls the other, or both are under common control. The number of associated companies divides the £50,000 and £250,000 limits. Associated companies that are dormant or non-trading are ignored.',
            },
            {
              kind: 'list',
              items: [
                'Control includes holding more than 50% of the shares or voting power, or having the power to control the company\'s affairs.',
                'Companies under the control of the same person are associated with each other, even if they do not trade with each other.',
                'The number of associated companies is assessed at the end of the accounting period, with special rules for changes during the period.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E4.2',
        title: 'Worked corporation tax computation',
        subsections: [
          {
            id: 'E4.2.1',
            title: 'Marginal relief example',
            blocks: [
              {
                kind: 'p',
                text: 'A company has taxable total profits of £150,000 for the year ended 31 March 2026. It has no associated companies and receives no exempt distributions.',
              },
              {
                kind: 'example',
                text: 'The company is in the marginal relief band. Corporation tax at 25% = £37,500. Marginal relief = (£250,000 − £150,000) × (150,000 ÷ 150,000) × 3/200 = £1,500. Corporation tax liability = £37,500 − £1,500 = £36,000. Effective rate = 24%.',
              },
              {
                kind: 'list',
                items: [
                  'If the company had one associated company, the limits would be halved: £25,000 and £125,000, and the company would pay the main rate of 25%.',
                  'If the accounting period were six months, the profits and limits would be time-apportioned.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'E4.3',
        title: 'Returns, payment and instalments',
        subsections: [
          {
            id: 'E4.3.1',
            title: 'Payment dates',
            blocks: [
              {
                kind: 'p',
                text: 'Corporation tax is payable nine months and one day after the end of the accounting period. A company must file its company tax return (form CT600) within 12 months after the end of the accounting period.',
              },
              {
                kind: 'list',
                items: [
                  'Large companies must pay tax by quarterly instalments, starting in the seventh month of the accounting period. A company is large if its profits exceed £1,500,000, divided by the number of associated companies.',
                  'Very large companies pay instalments earlier, in the third, sixth, ninth and twelfth months.',
                  'Interest is charged on late payment, and penalties apply for late returns.',
                ],
              },
            ],
          },
        {
          id: 'E4.3.2',
          title: 'Corporation tax return',
          blocks: [
            {
              kind: 'p',
              text: 'The CT600 return includes the corporation tax computation, the tax liability and supporting schedules, and must be filed online. Companies must keep records for at least six years after the end of the accounting period.',
            },
            {
              kind: 'list',
              items: [
                'The return must be filed even if there is no tax to pay, for example if a company has losses.',
                'HMRC can amend a return within the enquiry window, usually 12 months after the filing date.',
                'Amendments by the company can normally be made within 12 months of the filing deadline.',
              ],
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 28,
    code: 'E5',
    title: 'Groups of companies',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E5.1',
        title: 'Group relief',
        subsections: [
          {
            id: 'E5.1.1',
            title: 'What can be surrendered',
            blocks: [
              {
                kind: 'p',
                text: 'Group relief allows a company to surrender its losses and other amounts to another company in the same 75% group. The claimant company deducts the surrendered amount from its total profits for the same accounting period.',
              },
              {
                kind: 'list',
                items: [
                  'Amounts that can be surrendered include trading losses, excess capital allowances, excess qualifying charitable donations and certain non-trading deficits.',
                  'Both companies must be in the same 75% group throughout the accounting period, or the relief is time-apportioned.',
                  'Group relief is claimed in the company tax return, with the consent of the surrendering company.',
                ],
              },
            ],
          },
        {
          id: 'E5.1.2',
          title: '75% group and restrictions',
          blocks: [
            {
              kind: 'p',
              text: 'A group exists for group relief when one company owns at least 75% of the ordinary share capital, directly or indirectly, of another and is entitled to at least 75% of the profits and assets available for distribution. Consortium relief is available where a company is owned by a consortium of companies.',
            },
            {
              kind: 'list',
              items: [
                'Group relief is restricted if a group company has profits of a different kind or there are arrangements for the company to leave the group.',
                'Losses cannot be surrendered between companies in different countries unless the rules for the European Economic Area apply.',
                'Group relief and qualifying charitable donations are both deducted from total profits, so follow the order given in the question and show each deduction separately.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E5.2',
        title: 'Group gains and losses',
        subsections: [
          {
            id: 'E5.2.1',
            title: 'No gain, no loss transfers',
            blocks: [
              {
                kind: 'p',
                text: 'An asset transferred between two companies in the same 75% group is treated as transferred at a value that gives no gain and no loss. The acquiring company inherits the original cost and the ownership history.',
              },
              {
                kind: 'list',
                items: [
                  'The deferred gain is brought back into charge if the acquiring company leaves the group within six years, through a degrouping charge.',
                  'A capital loss on a group transfer is restricted to the amount that would have arisen if the transfer had been at arm\'s length.',
                  'Group companies can also surrender capital losses to each other and claim group relief for capital losses against total profits.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'E5.3',
        title: 'Claims and planning',
        subsections: [
          {
            id: 'E5.3.1',
            title: 'Making a group relief claim',
            blocks: [
              {
                kind: 'p',
                text: 'Group relief is claimed by the claimant company within two years after the end of the surrendering company\'s accounting period. The claim must specify the amount and the accounting period to which it relates.',
              },
              {
                kind: 'list',
                items: [
                  'Group relief is flexible: the group can choose which company claims the loss and how much to surrender.',
                  'It can be restricted to avoid wasting losses or allowances, and a payment for the surrender is not deductible or taxable for corporation tax.',
                  'Consortium relief is claimed by a company owned by a consortium, with the amount based on the consortium member\'s share.',
                ],
              },
              {
                kind: 'tip',
                text: 'In group questions, draw the ownership percentages and check that the 75% threshold is met throughout the period, not only at the year end.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 29,
    code: 'E6',
    title: 'Exemptions and reliefs in deferring or minimising corporation tax',
    practiceTopicId: 'tx-e-corporation-tax',
    sections: [
      {
        id: 'E6.1',
        title: 'Reliefs for gains and investment',
        subsections: [
          {
            id: 'E6.1.1',
            title: 'Substantial shareholding exemption',
            blocks: [
              {
                kind: 'p',
                text: 'The substantial shareholding exemption can remove corporation tax on gains on the sale of shares in a trading company or holding company of a trading group. This is a key relief for groups restructuring their trading activities.',
              },
              {
                kind: 'list',
                items: [
                  'The investing company must hold at least 10% of the ordinary shares for at least 12 continuous months in the two years before the disposal.',
                  'The investing company must be a trading company or member of a trading group for the 12 months before the disposal.',
                  'Plan a disposal so that the conditions are met at the date of sale, because the exemption cannot be claimed later.',
                ],
              },
            ],
          },
        {
          id: 'E6.1.2',
          title: 'Rollover relief and group transfers',
          blocks: [
            {
              kind: 'p',
              text: 'Groups can defer gains by rolling over the proceeds into a replacement business asset, or by transferring assets between group companies on a no gain, no loss basis.',
            },
            {
              kind: 'list',
              items: [
                'Rollover relief can be claimed by the company that incurred the gain, not by another group company.',
                'A group transfer defers the gain until the asset leaves the group or is sold outside the group.',
                'The timing of a sale should consider the accounting period and the availability of losses in the group.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E6.2',
        title: 'Reliefs for profits and expenditure',
        subsections: [
          {
            id: 'E6.2.1',
            title: 'R&D and intangible assets',
            blocks: [
              {
                kind: 'p',
                text: 'Companies can claim relief for qualifying research and development expenditure and deductions for the amortisation of intangible fixed assets. The patent box also reduces the rate of corporation tax on profits from patented inventions.',
              },
              {
                kind: 'list',
                items: [
                  'R&D relief is given as a taxable expenditure credit under the merged scheme for most companies, with separate rules for R&D-intensive small companies.',
                  'Intangible assets acquired from a related party are subject to special rules that may restrict deductions.',
                  'Keep detailed records of qualifying expenditure and the link between R&D and the trade.',
                ],
              },
            ],
          },
        {
          id: 'E6.2.2',
          title: 'Using losses and associated companies',
          blocks: [
            {
              kind: 'p',
              text: 'A company can reduce its tax bill by using losses in the most beneficial way and by checking the effect of associated companies on its corporation tax rate. Group relief can move losses to a company that has profits to absorb them.',
            },
            {
              kind: 'list',
              items: [
                'Check whether the company is in the marginal relief band before deciding whether group relief saves tax at 19%, 25% or the marginal rate.',
                'Associated companies reduce the small profits limits, which can push a company into a higher effective rate.',
                'The number of associated companies is based on control and share ownership, not on whether each company is trading. Dormant companies are ignored.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'E6.3',
        title: 'Planning basics and exam tips',
        subsections: [
          {
            id: 'E6.3.1',
            title: 'Structuring a planning answer',
            blocks: [
              {
                kind: 'p',
                text: 'A corporation tax planning question usually asks how to reduce the tax cost of a transaction or group structure. Give a clear recommendation, the relief or rule that supports it, and the condition that must be met.',
              },
              {
                kind: 'list',
                items: [
                  'Name the relief, state the qualifying conditions and show the tax saving where figures are given.',
                  'Consider the effect on both companies in a group, including the associated company limits and group relief.',
                  'Mention anti-avoidance rules if the arrangement is mainly for tax purposes.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
