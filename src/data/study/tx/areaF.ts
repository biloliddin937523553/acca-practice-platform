import type { StudyChapter } from '../types';

/** TX-UK Area F: Value added tax. */
export const txAreaF: StudyChapter[] = [
  {
    number: 30,
    code: 'F1',
    title: 'VAT registration requirements',
    practiceTopicId: 'tx-f-vat',
    sections: [
      {
        id: 'F1.1',
        title: 'Compulsory and voluntary registration',
        subsections: [
          {
            id: 'F1.1.1',
            title: 'When registration is compulsory',
            blocks: [
              {
                kind: 'p',
                text: 'A business must register for VAT if its taxable turnover for the previous 12 months exceeds the registration threshold, or if it expects its taxable turnover in the next 30 days alone to exceed the threshold. The registration threshold is £90,000.',
              },
              {
                kind: 'list',
                items: [
                  'Taxable turnover includes standard-rated, reduced-rated and zero-rated sales, and relevant acquisitions from other countries. It excludes exempt supplies.',
                  'A business that exceeds the threshold in a rolling 12-month period must register within 30 days of the end of the month in which it exceeded it, and is registered from the first day of the second month after the threshold was exceeded.',
                  'A business that expects to exceed the threshold in the next 30 days must register before the end of that 30-day period, and registration applies from the start of the 30-day period.',
                ],
              },
            ],
          },
        {
          id: 'F1.1.2',
          title: 'Voluntary registration and deregistration',
          blocks: [
            {
              kind: 'p',
              text: 'A business with taxable turnover below the threshold can register voluntarily, for example to recover input tax on purchases or to look more established to customers. A registered business can apply to deregister when its taxable turnover falls below the deregistration threshold of £88,000.',
            },
            {
              kind: 'list',
              items: [
                'A business must deregister if it ceases to make taxable supplies.',
                'On deregistration, a VAT charge may arise on business assets on hand, such as stock and equipment, if they are sold or kept.',
                'A newly registered business can recover input tax on goods bought for the business in the four years before registration, and on services bought in the six months before registration, if they are still held for business use.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'F1.2',
        title: 'Scope of VAT and cross-border supplies',
        subsections: [
          {
            id: 'F1.2.1',
            title: 'Place and time of supply',
            blocks: [
              {
                kind: 'p',
                text: 'VAT is charged on the supply of goods and services in the UK by a taxable person in the course of business. The place of supply rules decide which country charges VAT. The time of supply rules decide the VAT period in which the tax must be accounted for, usually the earlier of the invoice date and the date the goods are delivered or services performed.',
              },
              {
                kind: 'list',
                items: [
                  'For many services supplied to business customers, VAT is accounted for where the customer belongs (the reverse charge).',
                  'Exports of goods are usually zero-rated, and imports are subject to VAT at the point of entry.',
                  'The reverse charge applies to certain services bought from overseas suppliers, including digital services, and to purchases of certain goods and services from abroad.',
                ],
              },
            ],
          },
        {
          id: 'F1.2.2',
          title: 'VAT rates and exempt supplies',
          blocks: [
            {
              kind: 'p',
              text: 'The standard rate of VAT is 20%. A reduced rate of 5% applies to items such as domestic fuel, children\'s car seats and certain residential renovations. Zero-rated supplies include most food, books and children\'s clothing. Exempt supplies include most financial services, education and health care.',
            },
            {
              kind: 'list',
              items: [
                'A business making exempt supplies cannot charge output tax and cannot normally recover input tax related to those supplies.',
                'A business making only exempt supplies is not a taxable person and cannot register for VAT.',
                'A business making both taxable and exempt supplies must apply the partial exemption rules to recover only the input tax attributable to taxable supplies.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'F1.3',
        title: 'Records and reporting',
        subsections: [
          {
            id: 'F1.3.1',
            title: 'VAT invoices and records',
            blocks: [
              {
                kind: 'p',
                text: 'A VAT-registered business must issue a VAT invoice for each standard-rated, reduced-rated or zero-rated supply to a VAT-registered customer. It must keep records of sales, purchases, VAT amounts and relevant documents for at least six years.',
              },
              {
                kind: 'list',
                items: [
                  'A full VAT invoice shows the supplier\'s name, address and VAT number, the invoice date, the customer\'s details, a description of the goods or services, the quantity, the VAT-exclusive price, the rate and the VAT amount.',
                  'A simplified VAT invoice can be issued for retail supplies up to £250.',
                  'VAT returns are normally submitted quarterly under Making Tax Digital for VAT, using compatible software.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 31,
    code: 'F2',
    title: 'Computation of VAT liabilities',
    practiceTopicId: 'tx-f-vat',
    sections: [
      {
        id: 'F2.1',
        title: 'Output tax and input tax',
        subsections: [
          {
            id: 'F2.1.1',
            title: 'Output tax',
            blocks: [
              {
                kind: 'p',
                text: 'Output tax is the VAT charged on taxable supplies made by the business. The business collects it from customers and pays it to HMRC after deducting recoverable input tax. Output tax is calculated on the VAT-exclusive selling price at the rate for the supply.',
              },
              {
                kind: 'list',
                items: [
                  'If a price is quoted inclusive of VAT, the VAT is 1/6 of the price at 20% (or 1/21 at 5%).',
                  'VAT is due on gifts of business assets and on the private use of business goods and services, and on goods taken for own use.',
                  'Anti-avoidance rules apply to certain supplies between connected persons and to arrangements with the main purpose of obtaining a VAT advantage.',
                ],
              },
            ],
          },
        {
          id: 'F2.1.2',
          title: 'Input tax and blocked VAT',
          blocks: [
            {
              kind: 'p',
              text: 'Input tax is VAT paid by the business on purchases and expenses used for the business. It can be recovered as a deduction from output tax if the business has a valid VAT invoice or other evidence and the purchase relates to taxable supplies.',
            },
            {
              kind: 'table',
              headers: ['Expense', 'VAT recoverable?'],
              rows: [
                ['Business purchases and expenses (for taxable supplies)', 'Yes'],
                ['Business entertaining of UK clients', 'No: blocked'],
                ['Staff entertaining', 'Yes'],
                ['Purchase or import of a motor car (unless used wholly for business, e.g. driving school or taxi)', 'No: blocked'],
                ['Private use by the owner', 'Only the business proportion or none'],
              ],
            },
            {
              kind: 'list',
              items: [
                'If an expense is used partly for business and partly for private purposes, only the business proportion of the VAT is recoverable.',
                'Keep VAT invoices and records for at least six years, because HMRC can check the return within that period.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'F2.2',
        title: 'The VAT return',
        subsections: [
          {
            id: 'F2.2.1',
            title: 'Completing a VAT return',
            blocks: [
              {
                kind: 'p',
                text: 'A VAT return shows output tax, input tax, and the net VAT payable or repayable for the VAT period. VAT is normally paid to HMRC within one month and seven days after the end of the VAT period.',
              },
              {
                kind: 'example',
                text: 'In a quarter, a business makes standard-rated sales of £60,000 plus VAT of £12,000. It makes zero-rated sales of £10,000. It buys goods for £30,000 plus VAT of £6,000, pays £2,000 plus VAT of £400 for staff entertaining, spends £500 plus VAT of £100 on client entertaining, and buys a car for £20,000 plus VAT of £4,000. Output tax = £12,000. Recoverable input tax = £6,000 + £400 = £6,400 (client entertaining and the car are blocked). Net VAT paid = £12,000 − £6,400 = £5,600.',
              },
            ],
          },
        {
          id: 'F2.2.2',
          title: 'Partial exemption and non-business use',
          blocks: [
            {
              kind: 'p',
              text: 'A business that makes both taxable and exempt supplies must work out how much input tax relates to taxable supplies. The standard method uses the percentage of taxable supplies in total supplies, rounded up to the nearest whole percent.',
            },
            {
              kind: 'list',
              items: [
                'Input tax directly attributable to exempt supplies is not recoverable. Input tax on overheads is apportioned using the standard method.',
                'A business can use the de minimis test to treat exempt input tax as recoverable if it is below the limits.',
                'If an expense is used for both business and non-business purposes, only the business proportion is recoverable.',
              ],
            },
          ],
        },
        ],
      },
    ],
  },
  {
    number: 32,
    code: 'F3',
    title: 'Special schemes',
    practiceTopicId: 'tx-f-vat',
    sections: [
      {
        id: 'F3.1',
        title: 'Retail and margin schemes',
        subsections: [
          {
            id: 'F3.1.1',
            title: 'Retail schemes',
            blocks: [
              {
                kind: 'p',
                text: 'Retailers sell to the final consumer, so they do not normally need to issue VAT invoices. Retail schemes provide a simple way to calculate the VAT on daily takings. HMRC publishes several retail schemes, and the retailer chooses one that suits the business.',
              },
              {
                kind: 'list',
                items: [
                  'A retail scheme calculates output tax from gross takings using a percentage for each rate, or by apportioning sales between rate categories.',
                  'A retailer can use a retail scheme only if the VAT exclusive turnover is below the scheme threshold.',
                  'A retailer can recover input tax in the normal way if it keeps proper records.',
                ],
              },
            ],
          },
        {
          id: 'F3.1.2',
          title: 'Second-hand goods and margin schemes',
          blocks: [
            {
              kind: 'p',
              text: 'Under the margin scheme for second-hand goods, works of art, antiques and collectors\' items, VAT is charged only on the profit margin, not on the full selling price. The scheme can be used if the goods were bought from someone who was not registered for VAT, or from a seller who did not charge VAT.',
            },
            {
              kind: 'list',
              items: [
                'The margin is the selling price less the purchase price, including VAT. VAT is 1/6 of the margin at 20%.',
                'The buyer cannot recover the VAT shown separately, because VAT is only on the margin.',
                'The scheme cannot be used for new goods or for goods bought from a VAT-registered seller who charged VAT.',
              ],
            },
            {
              kind: 'example',
              text: 'A dealer buys an antique for £1,200 and sells it for £2,400. The margin is £2,400 − £1,200 = £1,200. VAT due = 1/6 × £1,200 = £200. The dealer accounts for £200 of output tax and keeps £2,200 before the cost of the goods.',
            },
          ],
        },
        ],
      },
      {
        id: 'F3.2',
        title: 'Cash accounting and annual accounting',
        subsections: [
          {
            id: 'F3.2.1',
            title: 'Cash accounting scheme',
            blocks: [
              {
                kind: 'p',
                text: 'Under the cash accounting scheme, VAT is accounted for when cash is paid or received, not when invoices are issued. This helps small businesses with cash flow and protects them from bad debts.',
              },
              {
                kind: 'list',
                items: [
                  'The scheme is available to businesses with VAT exclusive turnover up to £1,350,000.',
                  'Input tax is recovered when the purchase is paid for, and output tax is due when the sale is paid for.',
                  'The business can leave the scheme if turnover exceeds the exit threshold or if it chooses to.',
                ],
              },
            ],
          },
        {
          id: 'F3.2.2',
          title: 'Annual accounting scheme',
          blocks: [
            {
              kind: 'p',
              text: 'Under annual accounting, the business files one VAT return each year instead of quarterly returns. It makes nine interim payments on account based on the previous year\'s VAT, with a balancing payment when the annual return is filed.',
            },
            {
              kind: 'list',
              items: [
                'The scheme is available to businesses with taxable turnover up to £1,350,000.',
                'Interim payments are made at monthly or quarterly intervals, and the final return is filed two months after the year end.',
                'The scheme reduces administration but does not change the amount of VAT paid over the year.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'F3.3',
        title: 'Flat rate scheme',
        subsections: [
          {
            id: 'F3.3.1',
            title: 'How the flat rate scheme works',
            blocks: [
              {
                kind: 'p',
                text: 'Under the flat rate scheme, a business charges VAT at the normal rate on its sales but pays HMRC a flat percentage of its VAT-inclusive turnover. The flat rate depends on the business type and covers both output tax and input tax. The business cannot normally recover input tax separately.',
              },
              {
                kind: 'list',
                items: [
                  'To join the flat rate scheme, expected VAT-inclusive turnover must be £150,000 or less. A business must leave if turnover exceeds £230,000.',
                  'A new business gets a 1% reduction in its flat rate for the first year of registration.',
                  'A limited cost trader must use a flat rate of 16.5%. A limited cost trader spends less than 2% of turnover on goods, or spends less than £1,000 a year on goods.',
                ],
              },
            ],
          },
        {
          id: 'F3.3.2',
          title: 'Choosing the right scheme',
          blocks: [
            {
              kind: 'p',
              text: 'The right VAT scheme depends on the type of business, its turnover and how quickly it pays its suppliers. A service business with few costs may pay more VAT under the flat rate scheme, while a retailer with cash sales may benefit from cash accounting.',
            },
            {
              kind: 'list',
              items: [
                'Compare the VAT payable under each scheme using the same figures before you recommend one.',
                'Check the eligibility limits for each scheme and whether the business is a limited cost trader.',
                'Remember that a business using a special scheme must still keep records and submit returns on time.',
              ],
            },
            {
              kind: 'tip',
              text: 'For a scheme question, calculate the VAT under the normal rules and under the scheme, then state the saving or extra cost and one other factor such as cash flow.',
            },
          ],
        },
        ],
      },
    ],
  },
];
