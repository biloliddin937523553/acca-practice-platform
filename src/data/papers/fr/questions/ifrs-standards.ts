import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'ifrs-standards';

export const ifrsStandardsQuestions: Question[] = [
  {
    id: 'FR-IFRS-001',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 16',
    prompt: 'Which of the following costs should be capitalised as part of the cost of a new production machine?',
    options: [
      'The cost of testing whether the machine operates correctly',
      'The cost of training staff to operate the machine',
      'The loss of production while the machine is being installed',
      'The cost of relocating the machine to a different factory two years later',
    ],
    correctOption: 0,
    explanation:
      'IAS 16 capitalises the purchase price plus directly attributable costs of bringing the asset to the location and condition necessary for it to be capable of operating in the manner intended by management. Testing that the machine operates correctly is such a cost. Staff training and loss of production before planned performance are expensed, and relocation two years later is not part of the initial cost of the asset.',
  },
  {
    id: 'FR-IFRS-002',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 16',
    prompt:
      'On 1 January 20X5, Alder Co bought a machine for $120,000. It has an estimated residual value of $12,000 and a useful life of six years. Alder uses straight-line depreciation. What is the annual depreciation charge?',
    numeric: { answer: 18000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Straight-line depreciation is (cost − residual value) ÷ useful life = ($120,000 − $12,000) ÷ 6 years = $18,000 per year. Residual value is not depreciated.',
  },
  {
    id: 'FR-IFRS-003',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 16',
    prompt:
      'On 31 December 20X5, an item of land and buildings has a carrying amount of $300,000 and is revalued to $360,000. A previous revaluation decrease of $18,000 on the same asset was recognised in profit or loss. Ignore tax. What amount of the current revaluation increase is recognised in other comprehensive income?',
    numeric: { answer: 42000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'The revaluation increase is $360,000 − $300,000 = $60,000. Under IAS 16, the increase is first used to reverse the previous revaluation decrease of $18,000 that was recognised in profit or loss. That $18,000 is credited to profit or loss. The remaining $42,000 is credited to other comprehensive income and accumulated in revaluation surplus.',
  },
  {
    id: 'FR-IFRS-004',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 38',
    prompt: 'Which of the following expenditure on a new product most likely meets the IAS 38 criteria for capitalisation as development expenditure?',
    options: [
      'Market research carried out to test customer demand before any technical work has begun',
      'Building and testing a prototype after technical feasibility and probable future economic benefits were demonstrated',
      'Training for the sales team so that they can sell and support the new product after launch',
      'An advertising campaign to launch the finished product and build customer awareness of it',
    ],
    correctOption: 1,
    explanation:
      'Research expenditure is recognised as an expense when it is incurred. Development expenditure is capitalised only after the entity can demonstrate all the IAS 38 criteria, including technical feasibility, intention and ability to complete, probable future economic benefits, available resources and reliable measurement. Building and testing a prototype after those criteria are met can be capitalised. Training and advertising are expensed.',
  },
  {
    id: 'FR-IFRS-005',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 38',
    prompt:
      'During 20X5, Cedar Co spent $50,000 on research and $30,000 on development. The development project met all six IAS 38 capitalisation criteria, and Cedar also spent $10,000 on staff training for the new product. What amount should be capitalised as an intangible asset?',
    numeric: { answer: 30000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Research expenditure of $50,000 and training costs of $10,000 must be expensed. Only the $30,000 of development expenditure that met all six capitalisation criteria is recognised as an intangible asset.',
  },
  {
    id: 'FR-IFRS-006',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 36',
    prompt:
      'A cash-generating unit (CGU) has a carrying amount of $800,000. Its value in use is $790,000 and its fair value less costs of disposal is $760,000. What is the impairment loss on the CGU?',
    numeric: { answer: 10000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Recoverable amount is the higher of value in use and fair value less costs of disposal: $790,000. The carrying amount of $800,000 is higher, so an impairment loss of $800,000 − $790,000 = $10,000 is recognised.',
  },
  {
    id: 'FR-IFRS-007',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 36',
    prompt: 'Which statement about reversing an impairment loss under IAS 36 is correct?',
    options: [
      'An impairment loss on goodwill may be reversed in a later period if the recoverable amount of the cash-generating unit to which it belongs has increased.',
      'An impairment loss on a building may be reversed after a favourable change in estimates, but not above the carrying amount (net of depreciation) that would apply with no impairment.',
      'All impairment losses must be reversed at every reporting date to keep the carrying amount equal to recoverable amount.',
      'An impairment loss on an asset held at cost may be reversed even when there is no indication of a change in the estimates used.',
    ],
    correctOption: 1,
    explanation:
      'An impairment loss on an asset other than goodwill is reversed if, and only if, there has been a change in the estimates used since the last impairment loss was recognised. The reversal is recognised in profit or loss (or as a revaluation increase where the asset is carried at a revalued amount), and the carrying amount cannot be increased above the depreciated carrying amount that would have existed without the impairment. Impairment losses on goodwill are never reversed.',
  },
  {
    id: 'FR-IFRS-008',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 2',
    prompt:
      'Hazel Co imports goods for resale. The supplier\'s invoice price is $100,000 before the following items: an irrecoverable import duty of $8,000; a trade discount of $5,000; transport to Hazel\'s warehouse of $4,000; and storage costs of $2,000 after the goods arrive. The storage is not necessary for the production process. What is the cost of the inventory?',
    numeric: { answer: 107000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'The cost of inventory includes the purchase price, irrecoverable taxes and duties, and transport and handling costs incurred to bring the goods to their present location and condition. Trade discounts are deducted. Storage costs after the goods are ready for sale are not included unless they are necessary in the production process. Cost = $100,000 − $5,000 + $8,000 + $4,000 = $107,000.',
  },
  {
    id: 'FR-IFRS-009',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 2',
    prompt: 'At 31 December 20X5, Moss Co has inventory with a cost of $200,000 and an estimated net realisable value of $185,000. Which statement is correct under IAS 2?',
    options: [
      'Inventory is measured at $200,000 and the $15,000 difference is disclosed only in the notes to the financial statements.',
      'Inventory is measured at $185,000; a write-down of $15,000 is recognised, and it may be reversed later if net realisable value increases.',
      'Inventory is measured at $185,000 and the write-down of $15,000 can never be reversed in any later reporting period.',
      'Inventory is measured at the higher of cost and net realisable value in accordance with the prudence concept.',
    ],
    correctOption: 1,
    explanation:
      'Inventory is measured at the lower of cost and net realisable value. Cost is $200,000 and net realisable value is $185,000, so the inventory is written down by $15,000. IAS 2 requires a new assessment of net realisable value in each subsequent period. If net realisable value increases, the write-down is reversed, limited to the original cost.',
  },
  {
    id: 'FR-IFRS-010',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 41',
    prompt: 'Which statement about biological assets and agricultural produce under IAS 41 is correct?',
    options: [
      'Biological assets are measured at cost less accumulated depreciation until they are sold.',
      'Agricultural produce is measured at fair value less costs to sell at the point of harvest; after harvest, IAS 2 applies.',
      'Both biological assets and agricultural produce are measured at the lower of cost and net realisable value at all times.',
      'Biological assets are measured at fair value through other comprehensive income.',
    ],
    correctOption: 1,
    explanation:
      'IAS 41 requires biological assets to be measured at fair value less costs to sell, both at initial recognition and at each reporting date, while they are within the scope of the standard. Agricultural produce harvested from biological assets is measured at fair value less costs to sell at the point of harvest. After harvest, the produce is accounted for under IAS 2 or another applicable standard.',
  },
  {
    id: 'FR-IFRS-011',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 16',
    prompt:
      'On 1 January 20X5, Pine Co enters a five-year lease of equipment. It pays $20,000 each year in arrears, starting on 31 December 20X5. The interest rate implicit in the lease is 5%. The present value of an annuity of $1 for five years at 5% is 4.3295. What is the initial lease liability?',
    numeric: { answer: 86590, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'At the commencement date, the lessee measures the lease liability at the present value of the lease payments not yet paid, discounted at the interest rate implicit in the lease. Initial lease liability = $20,000 × 4.3295 = $86,590.',
  },
  {
    id: 'FR-IFRS-012',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 16',
    prompt: 'Which of the following leases can be accounted for using the IFRS 16 short-term lease exemption?',
    options: [
      'A three-year lease of a delivery van with an option to buy it at the end for a small fixed price',
      'A ten-month lease of office equipment with no purchase option',
      'A twelve-month lease of a machine that includes a purchase option the lessee expects to exercise',
      'A two-year lease of a warehouse that the lessor can cancel after six months',
    ],
    correctOption: 1,
    explanation:
      'A short-term lease is a lease that, at the commencement date, has a lease term of 12 months or less and does not include an option to purchase the underlying asset. The ten-month lease of office equipment with no purchase option qualifies. A lease with a purchase option cannot use the exemption, and the two-year lease exceeds 12 months.',
  },
  {
    id: 'FR-IFRS-013',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 37',
    prompt:
      'On 31 December 20X5, a court case against Vale Co is in progress. The entity\'s lawyers consider it probable that Vale will have to pay damages. They estimate a 70% chance of paying $200,000 and a 30% chance of paying nothing. Under IAS 37, what amount should be recognised as a provision?',
    numeric: { answer: 200000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'A provision is recognised because there is a present obligation from a past event, a probable outflow of economic benefits and a reliable estimate can be made. For a single obligation, IAS 37 measures the provision at the best estimate of the expenditure required to settle the obligation. Where the possible outcomes are a single payment or nil, the best estimate is the most likely outcome: $200,000. Expected value is generally used for a large population of items.',
  },
  {
    id: 'FR-IFRS-014',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 37',
    prompt: 'Which cost can be included in a restructuring provision under IAS 37?',
    options: [
      'Future operating losses that are expected to arise after the restructuring is completed',
      'Retraining and relocating staff who will continue to be employed in the business after the restructuring',
      'Termination benefits for employees whose roles will be made redundant as part of the restructuring',
      'Marketing and advertising costs to rebuild the brand and win back customers after the restructuring',
    ],
    correctOption: 2,
    explanation:
      'A restructuring provision includes only the direct expenditures arising from the restructuring that are both necessarily entailed by the restructuring and not associated with the ongoing activities of the entity. Future operating losses, retraining or relocating continuing staff, marketing and investment in new systems are not included. Termination benefits for staff made redundant as part of the restructuring can be included.',
  },
  {
    id: 'FR-IFRS-015',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 15',
    prompt:
      'Nova Co enters a contract to sell equipment and install it for a total transaction price of $120,000. The equipment and installation are separate performance obligations. Their stand-alone selling prices are $100,000 for the equipment and $25,000 for installation. What amount of the transaction price is allocated to the equipment?',
    numeric: { answer: 96000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'IFRS 15 allocates the transaction price to each performance obligation in proportion to its stand-alone selling price. Total stand-alone selling price = $100,000 + $25,000 = $125,000. Amount allocated to equipment = $120,000 × ($100,000 ÷ $125,000) = $96,000.',
  },
  {
    id: 'FR-IFRS-016',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 15',
    prompt: 'Which of the following is NOT a criterion for recognising revenue over time under IFRS 15?',
    options: [
      'The customer receives and consumes the benefits provided by the entity\'s performance as the entity performs.',
      'The entity\'s performance creates or enhances an asset that the customer controls as the asset is created or enhanced.',
      'The asset created has no alternative use to the entity, and the entity has an enforceable right to payment for performance completed to date.',
      'The customer pays a non-refundable deposit when the contract is signed.',
    ],
    correctOption: 3,
    explanation:
      'IFRS 15 requires revenue to be recognised over time if any one of three criteria is met: the customer receives and consumes the benefits as the entity performs; the entity creates or enhances an asset the customer controls; or the asset has no alternative use and the entity has an enforceable right to payment for performance to date. If none is met, revenue is recognised at a point in time. A non-refundable deposit affects the timing of cash receipts, not whether revenue is recognised over time.',
  },
  {
    id: 'FR-IFRS-017',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 12',
    prompt:
      'At 31 December 20X5, Kestrel Co has an item of equipment with a carrying amount of $500,000 and a tax base of $300,000. The tax rate is 25%. The difference is expected to reverse through future taxable profits. What deferred tax liability should be recognised?',
    numeric: { answer: 50000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'The carrying amount of the asset exceeds its tax base by $200,000. This is a taxable temporary difference, because future taxable profits will be higher than accounting profit when the asset is recovered. Deferred tax liability = $200,000 × 25% = $50,000.',
  },
  {
    id: 'FR-IFRS-018',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 12',
    prompt: 'Which of the following is most likely to give rise to a deferred tax asset?',
    options: [
      'Interest receivable accrued in profit or loss before it is taxed',
      'Unused tax losses carried forward that can be offset against future taxable profits',
      'A revaluation surplus on land where the tax base is unchanged',
      'A fine that is not deductible for tax purposes',
    ],
    correctOption: 1,
    explanation:
      'Unused tax losses carried forward can be offset against future taxable profits, creating a deductible temporary difference and a deferred tax asset, provided it is probable that future taxable profit will be available. Accrued interest not yet taxed gives a taxable temporary difference and a deferred tax liability. A revaluation with no change in tax base also gives a taxable temporary difference. A non-deductible fine is a permanent difference and does not create deferred tax.',
  },
  {
    id: 'FR-IFRS-019',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 20',
    prompt:
      'On 1 January 20X5, Lark Co receives a government grant of $50,000 towards the cost of an asset costing $200,000. The asset has a four-year useful life and nil residual value. Lark uses the deferred income method for the grant and straight-line depreciation. What amount of grant income is recognised in profit or loss for the year ended 31 December 20X5?',
    numeric: { answer: 12500, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Under the deferred income method, the grant is recognised as income over the periods in which the related asset\'s depreciation is recognised. Grant income for 20X5 = $50,000 ÷ 4 years = $12,500. Depreciation is $200,000 ÷ 4 = $50,000, so the net charge to profit or loss is $37,500. The same net charge arises if the grant is deducted from the asset\'s carrying amount.',
  },
  {
    id: 'FR-IFRS-020',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 9',
    prompt: 'An entity holds bonds with the objective of collecting contractual cash flows. The contractual terms give rise on specified dates to cash flows that are solely payments of principal and interest on the principal outstanding. Under IFRS 9, how should the bonds be measured?',
    options: [
      'At amortised cost',
      'At fair value through other comprehensive income',
      'At fair value through profit or loss',
      'At cost less accumulated impairment',
    ],
    correctOption: 0,
    explanation:
      'A financial asset is measured at amortised cost if both conditions are met: the entity\'s business model for managing the asset is to hold it to collect contractual cash flows, and the contractual terms give rise to cash flows that are solely payments of principal and interest. Both conditions are met here. Fair value through other comprehensive income applies where the business model is to both collect cash flows and sell; other financial assets are measured at fair value through profit or loss.',
  },
  {
    id: 'FR-IFRS-021',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 9',
    prompt:
      'On 1 January 20X5, Rowan Co buys a bond for $95,000, including transaction costs. The bond\'s effective interest rate is 8% and the coupon received on 31 December 20X5 is $5,000. Rowan classifies the bond at amortised cost. What is the carrying amount at 31 December 20X5?',
    numeric: { answer: 97600, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Interest income at the effective interest rate = 8% × $95,000 = $7,600. The carrying amount increases by the interest income of $7,600 and decreases by the cash coupon of $5,000: $95,000 + $7,600 − $5,000 = $97,600. The $600 difference between interest income and the coupon is added to the carrying amount (the discount is amortised).',
  },
  {
    id: 'FR-IFRS-022',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 21',
    prompt:
      'On 1 December 20X5, Elm Co sells goods to a US customer for $10,000 when the exchange rate is $1 = £0.80. Elm has not received payment by 31 December 20X5, when the rate is $1 = £0.83. Elm\'s functional currency is the pound sterling. What exchange gain in pounds sterling is recognised in profit or loss for the year?',
    numeric: { answer: 300, tolerance: 0.5, prefix: '£', decimals: 0 },
    explanation:
      'The trade receivable is a monetary item, so it is translated at the closing rate at the reporting date. Initially it is recorded at $10,000 × £0.80 = £8,000. At 31 December 20X5 it is retranslated at $10,000 × £0.83 = £8,300. The £300 increase is an exchange gain recognised in profit or loss.',
  },
  {
    id: 'FR-IFRS-023',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 10',
    prompt: 'Which of the following events after the reporting period is a non-adjusting event under IAS 10?',
    options: [
      'A customer who owed $40,000 at the year end goes into liquidation in January, confirming that the debt was impaired at the year end.',
      'Goods sold before the year end are returned in January because they were faulty.',
      'A dividend to ordinary shareholders is declared in January, after the year end.',
      'A court judgment in January confirms the amount of a claim that was outstanding at the year end.',
    ],
    correctOption: 2,
    explanation:
      'Non-adjusting events are those that arise after the reporting period and do not relate to conditions that existed at the reporting date. A dividend declared after the year end does not create an obligation at the year end, so it is non-adjusting and is disclosed if material. The liquidation of a customer, the return of faulty goods and the court judgment all provide evidence of conditions that existed at the reporting date and are adjusting events.',
  },
];
