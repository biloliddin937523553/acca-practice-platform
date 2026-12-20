import type { StudyChapter } from '../types';

/** TX-UK Area B: Income tax and NIC liabilities. */
export const txAreaB: StudyChapter[] = [
  {
    number: 7,
    code: 'B1',
    title: 'The scope of income tax (residence)',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B1.1',
        title: 'Residence and the statutory residence test',
        subsections: [
          {
            id: 'B1.1.1',
            title: 'Automatic tests',
            blocks: [
              {
                kind: 'p',
                text: 'An individual\'s liability to UK income tax depends on residence and domicile. The statutory residence test decides whether an individual is resident in the UK for a tax year. Some tests are automatic: being present in the UK for 183 days or more makes the individual resident; being present for fewer than 16 days (or fewer than 46 if previously resident in the previous three years) makes the individual not resident.',
              },
              {
                kind: 'list',
                items: [
                  'For other day counts, the individual is resident if they have enough UK ties. For 16 to 45 days, a previously resident individual needs four ties; a not previously resident individual cannot be resident.',
                  'For 46 to 90 days, the number of ties needed is three if previously resident and four if not previously resident.',
                  'For 91 to 120 days it is two ties if previously resident and three if not previously resident. For 121 to 182 days it is one tie if previously resident and two if not previously resident.',
                ],
              },
            ],
          },
        {
          id: 'B1.1.2',
          title: 'UK ties',
          blocks: [
            {
              kind: 'p',
              text: 'The UK ties are family, accommodation, work, 90-day and country ties. A tie counts only for the part of the test where it is relevant.',
            },
            {
              kind: 'list',
              items: [
                'Family tie: a spouse, civil partner or minor child is resident in the UK.',
                'Accommodation tie: the individual has a place to live in the UK for at least 91 days in the year and spends at least one night there. A tie does not count if the accommodation is with a close relative and the individual spends fewer than 16 nights there.',
                'Work tie: the individual works in the UK for at least 40 days in the tax year, with more than three hours of work on each day.',
                '90-day tie: the individual spent more than 90 days in the UK in either or both of the previous two tax years.',
                'Country tie: the individual spends more days in the UK than in any other single country (relevant only when previously resident and present for 46 to 90 days).',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B1.2',
        title: 'Domicile and the remittance basis',
        subsections: [
          {
            id: 'B1.2.1',
            title: 'UK resident and domiciled individuals',
            blocks: [
              {
                kind: 'p',
                text: 'A UK resident and UK domiciled individual is taxed on worldwide income. A UK resident who is not UK domiciled may claim the remittance basis, under which foreign income and gains are taxed only when they are brought into the UK. The remittance basis is automatic for the first seven years of UK residence; after that, claiming it can cost a remittance basis charge or the loss of the personal allowance, or both.',
              },
              {
                kind: 'list',
                items: [
                  'A non-UK resident is taxed only on UK-source income, such as UK employment income, UK property income and UK dividends.',
                  'A person acquires a domicile of origin at birth, usually the father\'s domicile. A domicile of choice can be acquired by living in another country permanently or indefinitely.',
                  'The remittance basis is chosen year by year by claiming it on the tax return.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'B1.3',
        title: 'Taxable persons and exemptions',
        subsections: [
          {
            id: 'B1.3.1',
            title: 'Individuals, partnerships and trusts',
            blocks: [
              {
                kind: 'p',
                text: 'Income tax is charged on individuals, partners in a firm, personal representatives of a deceased person and trustees. Companies pay corporation tax instead. Each individual is taxed separately on their own income.',
              },
              {
                kind: 'list',
                items: [
                  'A partnership is transparent for income tax: each partner is taxed on their share of the partnership profits.',
                  'Husbands, wives and civil partners are taxed independently, but may use the marriage allowance and transferable nil rate bands.',
                  'Trustees are taxed at special rates depending on the type of trust.',
                ],
              },
              {
                kind: 'tip',
                text: 'For an exam question on residence, count the days first. Then list the UK ties and use the table to decide residence.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 8,
    code: 'B2',
    title: 'Income from employment',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B2.1',
        title: 'Employment income and earnings',
        subsections: [
          {
            id: 'B2.1.1',
            title: 'What is taxable employment income?',
            blocks: [
              {
                kind: 'p',
                text: 'Employment income includes all earnings from an office or employment, such as salaries, wages, bonuses, commissions, tips and holiday pay. It is taxed on the receipts basis for most employees, so the amount is taxed when it is received, not when it is earned.',
              },
              {
                kind: 'list',
                items: [
                  'Earnings also include the value of benefits in kind provided by the employer and any taxable expense allowances.',
                  'An employee\'s own contributions to a registered pension scheme are deducted from employment income in the net pay arrangement for most occupational schemes.',
                  'Termination payments: the first £30,000 of a qualifying termination payment is exempt from income tax and NIC.',
                ],
              },
            ],
          },
        {
          id: 'B2.1.2',
          title: 'The receipts basis and deductible expenses',
          blocks: [
            {
              kind: 'p',
              text: 'Under the receipts basis, earnings are taxed when the employee becomes entitled to receive them. Deductible expenses must be incurred wholly, exclusively and necessarily in the performance of the duties of the employment.',
            },
            {
              kind: 'list',
              items: [
                'Travel between two workplaces of the same employer is generally deductible if it is part of the duties; ordinary commuting to a permanent workplace is not.',
                'Professional subscriptions to approved bodies are deductible; ordinary clothing is not, but uniforms are.',
                'A mileage allowance paid by the employer for business travel in the employee\'s own car is taxable above the approved mileage rate, and the employer can pay the tax-free amount.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B2.2',
        title: 'Benefits in kind',
        subsections: [
          {
            id: 'B2.2.1',
            title: 'Common taxable benefits',
            blocks: [
              {
                kind: 'p',
                text: 'Benefits provided to employees are generally taxable on the employee by reference to their value to the employee or their cost to the employer. Some benefits are exempt, such as workplace parking, subsidised canteen meals available to all staff, and one mobile phone per employee.',
              },
              {
                kind: 'table',
                headers: ['Benefit', 'Taxable value'],
                rows: [
                  ['Company car', 'List price × CO2 percentage (from the car benefit tables), reduced for private use contributions'],
                  ['Fuel for private use', 'Fixed figure based on the car\'s CO2 percentage'],
                  ['Van for private use', '£3,960 per year; fuel for private use £757 (review the examinable figures)'],
                  ['Private medical insurance', 'Cost to the employer'],
                  ['Living accommodation', 'Greater of rent paid and annual value, plus additional charge for property costing over £75,000'],
                  ['Cheap or interest-free loans', 'Difference between interest at the official rate and interest paid, if the loan exceeds £10,000'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'Employer-provided childcare is exempt if registered and available to all staff.',
                  'Relocation expenses up to £8,000 are exempt where certain conditions are met.',
                  'An employee can pay a contribution towards a benefit to reduce the taxable amount.',
                ],
              },
            ],
          },
          {
            id: 'B2.2.2',
          title: 'Employer-provided pensions and share schemes',
          blocks: [
            {
              kind: 'p',
              text: 'Employer contributions to a registered pension scheme are not a taxable benefit for the employee. Approved share schemes, such as SAYE schemes, can give tax advantages when shares are acquired.',
            },
            {
              kind: 'list',
              items: [
                'Company cars with very low emissions have lower taxable percentages; the percentage increases with CO2 emissions.',
                'From the 2025/26 tax year, the company car benefit percentages changed; always use the tables given in the examinable documents.',
                'When the employer pays Class 1A NIC on a benefit, it does not change the amount taxable on the employee.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B2.3',
        title: 'PAYE and employment exam approach',
        subsections: [
          {
            id: 'B2.3.1',
            title: 'How PAYE works',
            blocks: [
              {
                kind: 'p',
                text: 'Under PAYE, the employer deducts income tax and Class 1 NIC from the employee\'s pay and pays them to HMRC. The employee is given a tax code based on their personal allowance and other reliefs.',
              },
              {
                kind: 'list',
                items: [
                  'PAYE income tax is collected on account of the final liability, which is settled through self-assessment for higher and additional rate taxpayers.',
                  'The tax code reduces the personal allowance for untaxed income such as a benefit in kind.',
                  'Employers must report pay and deductions in real time and pay PAYE to HMRC by the 22nd of the following month (19th if paying by post).',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 9,
    code: 'B3',
    title: 'Income from self-employment (basis period rules, capital allowances)',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B3.1',
        title: 'Trading profits and the tax computation',
        subsections: [
          {
            id: 'B3.1.1',
            title: 'From accounting profit to taxable profit',
            blocks: [
              {
                kind: 'p',
                text: 'A sole trader is taxed on the taxable trading profit of the accounting period that ends in the tax year. Start with the net profit per the accounts, add back disallowable expenses and deduct capital allowances and any allowable deductions.',
              },
              {
                kind: 'list',
                items: [
                  'Disallowable expenditure includes depreciation, capital expenditure, private expenses, entertaining clients (but not staff), fines and general provisions.',
                  'Capital allowances replace depreciation. A deduction may be available for trading losses, discussed in a separate topic.',
                  'A trader can use the cash basis instead of the accruals basis if receipts are below the threshold, unless they are VAT registered or in an excluded trade.',
                ],
              },
            ],
          },
        {
          id: 'B3.1.2',
          title: 'Basis period rules',
          blocks: [
            {
              kind: 'p',
              text: 'The basis period is the period whose profits are taxed in a tax year. For a continuing business, the basis period is usually the 12 months to the accounting date in the tax year. New businesses use the tax year basis under the current rules, which aligns the basis period with the tax year.',
            },
            {
              kind: 'list',
              items: [
                'For a new business, the basis period for the first tax year runs from the start of trading to the end of the tax year.',
                'Overlap profits can arise when a new business has more than one accounting period ending in the same basis period. The default tax year basis reduces overlaps, and transitional rules apply for businesses changing basis.',
                'If a business ceases, the basis period ends on the date of cessation.',
              ],
            },
            {
              kind: 'tip',
              text: 'Read the accounting date carefully. The basis period is not always the same as the accounting period, even when they are both 12 months long.',
            },
          ],
        },
        ],
      },
      {
        id: 'B3.2',
        title: 'Capital allowances',
        subsections: [
          {
            id: 'B3.2.1',
            title: 'Plant and machinery allowance',
            blocks: [
              {
                kind: 'p',
                text: 'Capital allowances let a trader deduct the cost of plant and machinery used in the trade. The main types are the Annual Investment Allowance (AIA), the writing down allowance on the main pool and the writing down allowance on the special rate pool.',
              },
              {
                kind: 'table',
                headers: ['Allowance', 'Key points'],
                rows: [
                  ['Annual Investment Allowance', '100% of qualifying expenditure, up to £1,000,000 per year for most businesses'],
                  ['Main pool writing down allowance', '18% reducing balance; covers most plant and machinery, including cars with emissions up to 50g/km'],
                  ['Special rate pool writing down allowance', '6% reducing balance; covers integral features and cars with emissions over 50g/km'],
                  ['Small pools allowance', 'Write off the whole pool if the balance is £1,000 or less'],
                  ['First-year allowances', '100% on qualifying low-emission cars and certain other assets'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'A trader can choose not to claim AIA or can claim less than the full amount.',
                  'Private use by the owner reduces the allowances claimed: the allowed amount is restricted to the business proportion.',
                  'A balancing allowance or charge arises when an asset is sold or the business ceases.',
                ],
              },
            ],
          },
        {
          id: 'B3.2.2',
          title: 'Cars, private use and structures and buildings',
          blocks: [
            {
              kind: 'p',
              text: 'Cars are handled separately from other plant: new and second-hand cars go into the main pool or special rate pool depending on CO2 emissions, and the allowance is restricted for private use. Structures and buildings allowance gives a straight-line allowance on qualifying construction costs.',
            },
            {
              kind: 'example',
              text: 'A sole trader buys plant costing £60,000 and uses it 80% for business. The AIA claim is limited to the business proportion: 80% × £60,000 = £48,000. The private element of £12,000 gets no allowance.',
            },
              {
              kind: 'tip',
              text: 'Always apply the private use restriction after you calculate the allowance. For pools, the private use of a sole trader is applied to the allowance, not to the pool balance.',
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 10,
    code: 'B4',
    title: 'Property and investment income',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B4.1',
        title: 'Property income',
        subsections: [
          {
            id: 'B4.1.1',
            title: 'Taxable property income',
            blocks: [
              {
                kind: 'p',
                text: 'Property income is taxed on the profits of a property business, using the accruals basis for most landlords. Rental income is taxed when it is due under the lease, and allowable expenses are deducted to arrive at the property profit.',
              },
              {
                kind: 'list',
                items: [
                  'Allowable expenses include repairs and maintenance (but not improvements), insurance, management fees, council tax, water rates and loan interest (subject to the restriction below).',
                  'A landlord with gross rent above £150,000 must use the accruals basis; below that threshold the cash basis may be used.',
                  'The first £1,000 of gross property income is exempt under the property allowance, but then no expenses can be deducted.',
                ],
              },
            ],
          },
        {
          id: 'B4.1.2',
          title: 'Residential finance costs restriction',
          blocks: [
            {
              kind: 'p',
              text: 'For residential landlords, finance costs such as mortgage interest are not deducted from property income. Instead, a basic rate tax reducer of 20% is given based on the lower of the finance costs, the property profit and the individual\'s total income above the personal allowance.',
            },
            {
              kind: 'example',
              text: 'A landlord has rental income of £30,000, other expenses of £4,000 and mortgage interest of £10,000. Property profit before finance costs is £26,000. The tax reducer is 20% × £10,000 = £2,000, deducted from the tax liability after calculating tax on income.',
            },
            {
              kind: 'list',
              items: [
                'The restriction applies to residential property only, not to commercial property.',
                'If the property business makes a loss before finance costs, the finance cost reducer is restricted by the profit and the loss can be carried forward.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B4.2',
        title: 'Savings and dividend income',
        subsections: [
          {
            id: 'B4.2.1',
            title: 'Savings income',
            blocks: [
              {
                kind: 'p',
                text: 'Savings income includes interest on bank and building society accounts and government securities. A starting rate of 0% applies to up to £5,000 of savings income for individuals with other income below the basic rate limit. A personal savings allowance also makes up to £1,000 of savings income tax free for basic rate taxpayers (£500 for higher rate and nil for additional rate).',
              },
              {
                kind: 'list',
                items: [
                  'Savings income is taxed after non-savings income and before dividend income.',
                  'The starting rate band of £5,000 is reduced by non-savings income above the personal allowance.',
                  'Savings income within the personal savings allowance is still included in total income when checking the higher rate threshold.',
                ],
              },
            ],
          },
        {
          id: 'B4.2.2',
          title: 'Dividend income',
          blocks: [
            {
              kind: 'p',
              text: 'Dividend income is taxed at dividend rates after non-savings and savings income. A dividend allowance of £500 tax free applies to dividend income, but dividends within the allowance still use up the basic or higher rate band.',
            },
            {
              kind: 'list',
              items: [
                'Dividend rates are 8.75% in the basic rate band, 33.75% in the higher rate band and 39.35% in the additional rate band.',
                'Dividends from UK companies and foreign companies are both taxable, although foreign dividends may have foreign tax credit relief.',
                'The dividend allowance is not a separate band: it is a nil rate applied to the first £500 of dividends.',
              ],
            },
            {
              kind: 'tip',
              text: 'Always use the tax rates in the examinable documents for your exam sitting. The rates and allowances in this app are for 2026/27.',
            },
          ],
        },
        ],
      },
      {
        id: 'B4.3',
        title: 'Other investment income',
        subsections: [
          {
            id: 'B4.3.1',
            title: 'Other taxable income',
            blocks: [
              {
                kind: 'p',
                text: 'Other investment income includes annuities, income from trusts and certain overseas income. Some income is exempt, such as interest on National Savings Certificates, individual savings account (ISA) income, and premium bond prizes.',
              },
              {
                kind: 'list',
                items: [
                  'Annuity income is taxed as non-savings income under PAYE.',
                  'Income from a discretionary trust is taxed on the beneficiary as trust income at the trust rate.',
                  'Exempt income is ignored when checking the higher rate threshold for some reliefs, but not for others, so read the question carefully.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 11,
    code: 'B5',
    title: 'The comprehensive computation of taxable income and income tax liability',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B5.1',
        title: 'Order of the income tax computation',
        subsections: [
          {
            id: 'B5.1.1',
            title: 'Building the computation',
            blocks: [
              {
                kind: 'p',
                text: 'An income tax computation lists income in three columns: non-savings income, savings income and dividend income. Deductions and the personal allowance are set against non-savings income first, then savings income, then dividends.',
              },
              {
                kind: 'list',
                items: [
                  'Step 1: calculate total income for each type.',
                  'Step 2: deduct the personal allowance and any reliefs at source, such as trading losses and gross pension contributions.',
                  'Step 3: deduct the personal allowance, which is reduced by £1 for every £2 of net income over £100,000.',
                  'Step 4: apply the basic, higher and additional rate bands in order to non-savings, savings and dividend income.',
                  'Step 5: deduct tax reducers, such as the marriage allowance, the residential finance cost reducer and the enterprise investment scheme reducer.',
                ],
              },
            ],
          },
        {
          id: 'B5.1.2',
          title: 'Personal allowance and rate bands (2026/27)',
          blocks: [
            {
              kind: 'table',
              headers: ['Item', '2026/27'],
              rows: [
                ['Personal allowance', '£12,570'],
                ['Basic rate band', '£37,700 (20% on non-savings and savings income)'],
                ['Higher rate band', '£37,701 to £125,140 (40%)'],
                ['Additional rate', 'Over £125,140 (45%)'],
                ['Savings starting rate', 'Up to £5,000 at 0%'],
                ['Personal savings allowance', '£1,000 basic, £500 higher, £0 additional'],
                ['Dividend allowance', '£500'],
              ],
            },
            {
              kind: 'list',
              items: [
                'The personal allowance is reduced by £1 for every £2 of adjusted net income above £100,000, so it is fully lost when adjusted net income reaches £125,140.',
                'The marriage allowance lets a basic rate taxpayer transfer £1,260 of personal allowance to a spouse or civil partner who is not a higher or additional rate taxpayer, giving a tax reducer of up to £252.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B5.2',
        title: 'Worked income tax computation',
        subsections: [
          {
            id: 'B5.2.1',
            title: 'Example: salary, savings and dividends',
            blocks: [
              {
                kind: 'p',
                text: 'Mia has employment income of £55,000, bank interest of £2,000 and dividends of £6,000 in 2026/27. She makes no pension contributions and has no other reliefs.',
              },
              {
                kind: 'example',
                text: 'Non-savings income £55,000 less PA £12,570 = taxable £42,430. Basic rate: £37,700 × 20% = £7,540. Higher rate on non-savings: £4,730 × 40% = £1,892. Savings income £2,000: personal savings allowance for a higher rate taxpayer is £500, so £1,500 × 40% = £600. Dividends £6,000: dividend allowance £500, so £5,500 × 33.75% = £1,856. Total tax = £11,888.',
              },
            ],
          },
        {
          id: 'B5.2.2',
          title: 'Pension contributions and gift aid',
          blocks: [
            {
              kind: 'p',
              text: 'A gross personal pension contribution or gift aid donation extends the basic rate band by the gross amount. This can move income from the higher rate band to the basic rate band and increase the amount of savings and dividend income taxed at lower rates.',
            },
            {
              kind: 'list',
              items: [
                'A personal pension contribution is paid net of 20% basic rate tax; the gross amount is the net payment × 100/80.',
                'Higher and additional rate relief on a personal pension contribution is given by extending the rate bands, not by deducting the contribution from income.',
                'Gift aid donations work in the same way by extending the basic rate band.',
              ],
            },
            {
              kind: 'tip',
              text: 'Show the three columns clearly. A common mistake is to put savings and dividend income before using up the basic rate band with non-savings income.',
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 12,
    code: 'B6',
    title: 'National insurance contributions for employed and self-employed persons (Class 2 NIC excluded)',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B6.1',
        title: 'Class 1 NIC on earnings',
        subsections: [
          {
            id: 'B6.1.1',
            title: 'Employee and employer contributions',
            blocks: [
              {
                kind: 'p',
                text: 'Class 1 NIC is charged on earnings from employment. Employees pay 8% on earnings between the primary threshold (£12,570 a year, or £1,048 a month) and the upper earnings limit (£50,270 a year), and 2% on earnings above the upper earnings limit. Employers pay 15% on earnings above the secondary threshold of £5,000 a year (£417 a month).',
              },
              {
                kind: 'list',
                items: [
                  'Employer NIC is an additional cost to the business and is not deducted from the employee\'s pay.',
                  'The Employment Allowance of up to £10,500 can reduce an employer\'s Class 1 NIC bill, but not where the only employee is a director.',
                  'Class 1A NIC is payable by the employer at 15% on the taxable value of most benefits in kind.',
                ],
              },
            ],
          },
        {
          id: 'B6.1.2',
          title: 'NICable pay and benefits',
          blocks: [
            {
              kind: 'p',
              text: 'Most cash earnings are subject to Class 1 NIC. Benefits in kind are generally not subject to Class 1 NIC on the employee, but the employer pays Class 1A NIC. Employer pension contributions are exempt from NIC.',
            },
            {
              kind: 'example',
              text: 'An employee earns £60,000 a year. Employee Class 1 NIC = (£50,270 − £12,570) × 8% + (£60,000 − £50,270) × 2% = £3,016 + £194.60 = £3,210.60. Employer Class 1 NIC = (£60,000 − £5,000) × 15% = £8,250, before any Employment Allowance.',
            },
          ],
        },
        ],
      },
      {
        id: 'B6.2',
        title: 'Class 4 NIC for the self-employed',
        subsections: [
          {
            id: 'B6.2.1',
            title: 'Class 4 contributions',
            blocks: [
              {
                kind: 'p',
                text: 'Self-employed individuals pay Class 4 NIC on their taxable trading profits. The rate is 6% on profits between the lower profits limit (£12,570) and the upper profits limit (£50,270), and 2% on profits above the upper profits limit. Class 2 NIC is excluded from the current TX-UK syllabus.',
              },
              {
                kind: 'list',
                items: [
                  'Class 4 NIC is calculated on the taxable trading profit, after capital allowances and trading losses, but before the personal allowance.',
                  'It is charged in the same self-assessment return as income tax and is paid through payments on account and the balancing payment.',
                  'If a person has both employment and self-employment income, both Class 1 and Class 4 NIC may apply.',
                ],
              },
              {
                kind: 'example',
                text: 'A sole trader has taxable trading profits of £60,000. Class 4 NIC = (£50,270 − £12,570) × 6% + (£60,000 − £50,270) × 2% = £2,262 + £194.60 = £2,456.60.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 13,
    code: 'B7',
    title: 'Exemptions and reliefs to defer or minimise income tax',
    practiceTopicId: 'tx-b-income-tax',
    sections: [
      {
        id: 'B7.1',
        title: 'Savings and investment reliefs',
        subsections: [
          {
            id: 'B7.1.1',
            title: 'ISAs, pensions and EIS',
            blocks: [
              {
                kind: 'p',
                text: 'The main reliefs that reduce or defer income tax are individual savings accounts (ISAs), pension contributions, the enterprise investment scheme (EIS), seed enterprise investment scheme (SEIS) and venture capital trusts (VCTs).',
              },
              {
                kind: 'list',
                items: [
                  'ISA income and capital gains are exempt from tax. The annual ISA subscription limit applies (use the examinable figure).',
                  'Pension contributions receive tax relief at the individual\'s marginal rate, subject to an annual allowance.',
                  'EIS shares give income tax relief at 30% on up to £1,000,000 invested, and SEIS shares at 50% on up to £200,000 (check the examinable limits).',
                ],
              },
            ],
          },
        {
          id: 'B7.1.2',
          title: 'Venture capital trusts and other reliefs',
          blocks: [
            {
              kind: 'p',
              text: 'VCT shares give income tax relief at 30% on up to £200,000 invested, and dividends from VCT shares are exempt. Reliefs for EIS and VCT are given as tax reducers against the income tax liability.',
            },
            {
              kind: 'list',
              items: [
                'The relief is withdrawn if the shares are sold within the holding period, usually three years for EIS and SEIS, and five years for VCTs.',
                'Gift aid, the marriage allowance and the property allowance are other reliefs that reduce tax.',
                'The exact limits and rates should be checked against the examinable documents for your exam sitting.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'B7.2',
        title: 'Tax planning basics',
        subsections: [
          {
            id: 'B7.2.1',
            title: 'Planning around the bands',
            blocks: [
              {
                kind: 'p',
                text: 'Tax planning can reduce the total tax paid by the family by using allowances, spreading income and choosing the right type of income. For example, transferring income-producing assets to a spouse in a lower tax band can reduce tax on savings and dividends.',
              },
              {
                kind: 'list',
                items: [
                  'Use the personal allowance and the dividend and savings allowances of both spouses or civil partners.',
                  'Consider the timing of income: delaying a bonus or taking dividends before the tax year end can keep income within a lower band.',
                  'Check the effect on the high income child benefit charge and the personal allowance taper before moving income between years.',
                ],
              },
              {
                kind: 'tip',
                text: 'A good planning answer says who should do what, when, and why. Support each point with the rate or allowance that makes it work.',
              },
            ],
          },
        ],
      },
    ],
  },
];
