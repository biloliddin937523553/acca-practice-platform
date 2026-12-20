import type { StudyChapter } from '../types';

export const frChapter11: StudyChapter = {
  number: 11,
  title: 'Leases',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '11.1',
      title: 'Scope and identifying a lease',
      subsections: [
        {
          id: '11.1.1',
          title: 'What is a lease?',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 16 defines a lease as a contract that conveys the right to use an identified asset for a period of time in exchange for consideration. The customer (lessee) must have the right to obtain substantially all the economic benefits from using the asset and the right to direct how and when it is used.',
            },
            {
              kind: 'list',
              items: [
                'The asset is usually identified explicitly in the contract. It is not identified if the supplier can substitute another asset without the customer\'s approval.',
                'The right to direct the use of the asset exists when the customer can decide how and for what purpose the asset is used, or when the way the asset is used is already decided and the customer operates the asset.',
                'Rent-free periods and lease incentives are spread over the lease term as part of the lease payments.',
              ],
            },
          ],
        },
        {
          id: '11.1.2',
          title: 'Exemptions and the lease term',
          blocks: [
            {
              kind: 'p',
              text: 'A lessee may choose not to recognise right-of-use assets and lease liabilities for short-term leases (term of twelve months or less) and for leases of low-value assets, such as small IT equipment. The election is made by class of underlying asset and the lease payments are expensed on a straight-line basis.',
            },
            {
              kind: 'list',
              items: [
                'The lease term is the non-cancellable period plus periods covered by an option to extend if the lessee is reasonably certain to use it, and periods covered by an option to terminate if the lessee is reasonably certain not to use it.',
                'Payments for variable lease payments that depend on sales or usage are not included in the lease liability; they are expensed when they arise.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '11.2',
      title: 'Lessee accounting: initial recognition',
      subsections: [
        {
          id: '11.2.1',
          title: 'The lease liability',
          blocks: [
            {
              kind: 'p',
              text: 'At the commencement date the lessee recognises a lease liability measured at the present value of the lease payments not yet paid, discounted using the interest rate implicit in the lease. If that rate cannot be readily determined, the lessee uses its incremental borrowing rate.',
            },
            {
              kind: 'list',
              items: [
                'Lease payments include fixed payments (less incentives), variable payments linked to an index or rate, amounts expected to be payable under residual value guarantees, the exercise price of a purchase option if reasonably certain, and termination penalties if the lease term reflects termination.',
                'Non-lease components, such as maintenance and cleaning, are separated from the lease component unless the lessee makes a practical expedient to combine them.',
                'The lease liability is presented as current and non-current according to when the payments fall due.',
              ],
            },
          ],
        },
        {
          id: '11.2.2',
          title: 'The right-of-use asset',
          blocks: [
            {
              kind: 'p',
              text: 'The right-of-use asset is measured at the amount of the lease liability, plus lease payments made at or before commencement, less lease incentives received, plus initial direct costs, plus an estimate of restoration costs.',
            },
            {
              kind: 'list',
              items: [
                'Initial direct costs are incremental costs that would not have been incurred if the lease had not been signed, such as commission paid to an agent.',
                'Restoration costs are recognised under IAS 37 when the lessee has an obligation to remove the asset or restore the site.',
                'The right-of-use asset is presented within property, plant and equipment or in a separate line item.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '11.3',
      title: 'Lessee accounting: subsequent measurement',
      subsections: [
        {
          id: '11.3.1',
          title: 'Depreciation and interest',
          blocks: [
            {
              kind: 'p',
              text: 'The right-of-use asset is depreciated over the shorter of the lease term and the useful life of the asset, unless ownership transfers to the lessee at the end of the lease or a purchase option is reasonably certain to be exercised. The lease liability is reduced by the payments, with interest charged on the outstanding balance at the discount rate.',
            },
            {
              kind: 'list',
              items: [
                'Depreciation is usually charged on a straight-line basis. Interest is higher in the early years, so total annual expense falls over the lease term compared with a straight-line operating lease charge.',
                'Variable lease payments not included in the liability are expensed in profit or loss in the period they relate to.',
                'The lease liability is remeasured when there is a change in the lease term, a change in the assessment of a purchase option, or a change in amounts expected under a residual value guarantee.',
              ],
            },
          ],
        },
        {
          id: '11.3.2',
          title: 'Worked example',
          blocks: [
            {
              kind: 'p',
              text: 'A company leases a machine for four years with annual payments of $10,000 at the end of each year. The interest rate implicit in the lease is 10%. The present value of the payments is $31,699.',
            },
            {
              kind: 'table',
              headers: ['Year', 'Opening liability', 'Interest 10%', 'Payment', 'Closing liability'],
              rows: [
                ['1', '$31,699', '$3,170', '$10,000', '$24,869'],
                ['2', '$24,869', '$2,487', '$10,000', '$17,356'],
                ['3', '$17,356', '$1,736', '$10,000', '$9,092'],
                ['4', '$9,092', '$908', '$10,000', '$0'],
              ],
            },
            {
              kind: 'list',
              items: [
                'Depreciation of the right-of-use asset is $31,699 ÷ 4 = $7,925 each year.',
                'Total expense is $11,095 in year 1 and $8,833 in year 4, which is higher at the start than a straight-line lease cost of $10,000.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '11.4',
      title: 'Lessor accounting',
      subsections: [
        {
          id: '11.4.1',
          title: 'Finance leases and operating leases',
          blocks: [
            {
              kind: 'p',
              text: 'A lessor classifies each lease as a finance lease if it transfers substantially all the risks and rewards of ownership to the lessee; otherwise it is an operating lease. Indicators of a finance lease include a lease that covers most of the asset\'s economic life, a bargain purchase option, and ownership transferring at the end of the term.',
            },
            {
              kind: 'list',
              items: [
                'For a finance lease, the lessor derecognises the asset and recognises a finance lease receivable at the net investment in the lease. Finance income is recognised over the term using the rate implicit in the lease.',
                'For an operating lease, the lessor keeps the asset on its statement of financial position, depreciates it and recognises lease income on a straight-line basis unless another systematic basis is more representative.',
                'Manufacturer or dealer lessors recognise selling profit on a finance lease at the start of the term, based on the difference between the fair value of the asset and its cost.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '11.5',
      title: 'Sale and leaseback',
      subsections: [
        {
          id: '11.5.1',
          title: 'Accounting for sale and leaseback',
          blocks: [
            {
              kind: 'p',
              text: 'In a sale and leaseback, the seller transfers an asset to a buyer and leases it back. The seller first applies IFRS 15 to decide whether a sale has occurred. If the transfer is not a sale under IFRS 15, it is accounted for as a financing arrangement.',
            },
            {
              kind: 'list',
              items: [
                'If the sale is at fair value, the seller recognises the full gain or loss on the sale.',
                'If the sale price is above or below fair value, the excess or shortfall is treated as additional financing or prepaid rent.',
                'The seller recognises a right-of-use asset at the proportion of the previous carrying amount that relates to the retained right of use, and only the gain or loss on the rights transferred is recognised.',
              ],
            },
          ],
        },
        {
          id: '11.5.2',
          title: 'Sale and leaseback example',
          blocks: [
            {
              kind: 'p',
              text: 'A company sells a building with a carrying amount of $1,000,000 and a fair value of $1,500,000 for $1,500,000, then leases it back for ten years. The present value of the lease payments is $300,000, which is 20% of fair value.',
            },
            {
              kind: 'example',
              text: 'The right retained is 20%, so the right-of-use asset is 20% × $1,000,000 = $200,000. The gain on rights transferred is 80% × ($1,500,000 − $1,000,000) = $400,000, recognised in profit or loss. Cash received is $1,500,000 and the lease liability is $300,000.',
            },
            {
              kind: 'tip',
              text: 'If the sale proceeds are more than fair value, the extra amount is a loan from the buyer. Do not recognise it as part of the sale gain.',
            },
          ],
        },
      ],
    },
    {
      id: '11.6',
      title: 'Presentation and disclosure',
      subsections: [
        {
          id: '11.6.1',
          title: 'What to show and disclose',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 16 requires lessees to present right-of-use assets and lease liabilities separately from other assets and liabilities, or to disclose which line items include them. The statement of cash flows shows cash paid for the principal element of lease payments as a financing activity and the interest element under the company\'s policy.',
            },
            {
              kind: 'list',
              items: [
                'Disclose depreciation of right-of-use assets by class of underlying asset, interest on lease liabilities, variable lease payments expensed, and total cash outflow for leases.',
                'Disclose additions to right-of-use assets, and the maturity analysis of lease liabilities.',
                'Disclose the nature of leasing activities and any short-term or low-value exemptions used.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
