import type { Question } from '@/types';

const paperId = 'TX-UK';
const taxYear = '2026/27';

const case2Scenario =
  'Brightwell Ltd is VAT-registered and makes only standard-rated supplies. It uses the standard method of VAT accounting and submits quarterly VAT returns. In the quarter ended 31 March 2026:\n' +
  '• standard-rated sales were £180,000 (excluding VAT);\n' +
  '• zero-rated sales were £40,000 (excluding VAT);\n' +
  '• standard-rated purchases and expenses were £96,000 (excluding VAT), including client entertaining of £4,000 (excluding VAT).\n' +
  'Brightwell Ltd pays its VAT for the quarter 20 days after the due date.';

const case2Fields = {
  paperId,
  section: 'B' as const,
  marks: 2,
  taxYear,
  caseId: 'TX-CASE-2',
  caseTitle: 'Case 2: Brightwell Ltd (VAT)',
  caseScenario: case2Scenario,
};

export const areaFQuestions: Question[] = [
  {
    id: 'TX-F-001',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'VAT registration',
    prompt:
      'A business\'s taxable turnover exceeds £90,000 on 31 August 2026 (measured over the previous 12 months). By when must it notify HMRC, and from what date is it registered?',
    options: [
      'Notify by 30 September 2026 and registered from 1 October 2026',
      'Notify by 30 September 2026 and registered from 1 September 2026',
      'Notify by 31 August 2026 and registered from 1 September 2026',
      'Notify by 31 October 2026 and registered from 1 November 2026',
    ],
    correctOption: 0,
    explanation:
      'Where taxable turnover exceeds £90,000 in any rolling 12-month period, the business must notify HMRC within 30 days of the end of the month in which the threshold was exceeded. For 31 August 2026, notification is due by 30 September 2026. The business is registered from the first day of the second month after the end of that month, which is 1 October 2026.',
  },
  {
    id: 'TX-F-002',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'VAT registration',
    prompt: 'A business has not exceeded the £90,000 registration threshold in the last 12 months, but it expects its taxable turnover to exceed £90,000 in the next 30 days. What must the business do?',
    options: [
      'Nothing until the turnover actually exceeds £90,000.',
      'Notify HMRC within 30 days and register from the start of the 30-day period.',
      'Notify HMRC by 5 April following the end of the tax year.',
      'Register only if its taxable turnover exceeds £88,000.',
    ],
    correctOption: 1,
    explanation:
      'This is the forward look test. Where a business expects to exceed the £90,000 registration threshold in the next 30 days, it must notify HMRC within 30 days of the start of the 30-day period and is registered from the start of that 30-day period. Waiting until the turnover has actually exceeded the threshold would be late. The £88,000 figure is the deregistration threshold.',
  },
  {
    id: 'TX-F-003',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'VAT deregistration',
    prompt: 'What is the VAT deregistration threshold for 2026/27?',
    options: ['£85,000', '£88,000', '£90,000', '£93,000'],
    correctOption: 1,
    explanation:
      'The VAT registration threshold is £90,000 and the deregistration threshold is £88,000. A VAT-registered business can apply to deregister if its taxable turnover falls below £88,000. The deregistration threshold is lower than the registration threshold so that businesses do not have to keep registering and deregistering when turnover moves slightly around the threshold.',
  },
  {
    id: 'TX-F-004',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'VAT payable',
    prompt:
      'For a quarter, a VAT-registered business has standard-rated sales of £120,000 excluding VAT, zero-rated sales of £30,000 excluding VAT, and standard-rated purchases and expenses of £50,000 excluding VAT. The purchases include client entertaining of £2,000 excluding VAT, on which input VAT is blocked.\n\nWhat is the VAT payable for the quarter?\n\nEnter a number in pounds.',
    numeric: { answer: 14400, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Output VAT is 20% × £120,000 = £24,000. Zero-rated sales produce no output VAT, but they are taxable supplies so input VAT relating to them can be recovered. Input VAT is 20% × (£50,000 − £2,000) = 20% × £48,000 = £9,600, because input VAT on client entertaining is blocked. VAT payable = £24,000 − £9,600 = £14,400.',
  },
  {
    id: 'TX-F-005',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'VAT inclusive amounts',
    prompt:
      'A VAT-registered business makes standard-rated sales of £36,000 including VAT. Its standard-rated purchases are £12,000 including VAT. All supplies are standard-rated and it can recover all input VAT.\n\nWhat is the VAT payable for the period?\n\nEnter a number in pounds.',
    numeric: { answer: 4000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'When amounts include VAT, the VAT element is 20/120 of the VAT-inclusive amount. Output VAT = £36,000 × 20/120 = £6,000. Input VAT = £12,000 × 20/120 = £2,000. VAT payable = £6,000 − £2,000 = £4,000. Alternatively, the net sales are £30,000 and net purchases £10,000, so the VAT is 20% × £20,000 = £4,000.',
  },
  {
    id: 'TX-F-006',
    ...case2Fields,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is the output VAT for the quarter ended 31 March 2026?\n\nEnter a number in pounds.',
    numeric: { answer: 36000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Output VAT is charged at 20% on standard-rated sales only. Zero-rated sales have a 0% rate and produce no output VAT. Output VAT = 20% × £180,000 = £36,000.',
    standard: 'Output VAT',
  },
  {
    id: 'TX-F-007',
    ...case2Fields,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is the input VAT recoverable for the quarter ended 31 March 2026?\n\nEnter a number in pounds.',
    numeric: { answer: 18400, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Input VAT on client entertaining is blocked and cannot be recovered. Recoverable purchases = £96,000 − £4,000 = £92,000. Input VAT = 20% × £92,000 = £18,400.',
    standard: 'Input VAT',
  },
  {
    id: 'TX-F-008',
    ...case2Fields,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is the VAT payable for the quarter ended 31 March 2026?\n\nEnter a number in pounds.',
    numeric: { answer: 17600, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'VAT payable is output VAT less recoverable input VAT. Output VAT is £36,000 (20% × £180,000). Input VAT recoverable is £18,400 (20% × (£96,000 − £4,000)). VAT payable = £36,000 − £18,400 = £17,600.',
    standard: 'VAT payable',
  },
  {
    id: 'TX-F-009',
    ...case2Fields,
    topicId: 'tx-f-vat',
    chapterId: 'F1',
    type: 'numeric',
    prompt:
      'Using the case scenario, what late payment penalty applies because Brightwell Ltd pays its VAT 20 days after the due date?\n\nEnter a number in pounds.',
    numeric: { answer: 528, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'For VAT paid between 16 and 30 days after the due date, the penalty is 3% of the tax unpaid at the 15-day point. The VAT due is £17,600. Penalty = 3% × £17,600 = £528. There is no penalty if the VAT is paid within 15 days of the due date.',
    standard: 'Late VAT payment penalty',
  },
  {
    id: 'TX-F-010',
    ...case2Fields,
    topicId: 'tx-f-vat',
    chapterId: 'F1',
    type: 'mcq',
    prompt: 'Using the case scenario, by what date must Brightwell Ltd normally submit its VAT return and pay the VAT for the quarter ended 31 March 2026?',
    options: ['30 April 2026', '7 May 2026', '31 May 2026', '7 June 2026'],
    correctOption: 1,
    explanation:
      'A quarterly VAT return and payment are normally due one month and seven days after the end of the VAT quarter. For the quarter ended 31 March 2026, the due date is 7 May 2026.',
    standard: 'VAT return deadline',
  },
  {
    id: 'TX-F-011',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Zero-rated supplies',
    prompt: 'Which of the following supplies is zero-rated for VAT?',
    options: ['Private medical care', 'Most basic food items', 'Insurance', 'Private residential rent'],
    correctOption: 1,
    explanation:
      'Zero-rated supplies include most basic food, children\'s clothing, books and newspapers, public transport, prescribed medicines and exports. Zero-rated supplies are taxable supplies, so input VAT on them can be recovered. Private medical care, insurance and private residential rent are exempt supplies, so input VAT relating to them is normally blocked.',
  },
  {
    id: 'TX-F-012',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F2',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Blocked input VAT',
    prompt: 'Which of the following input VAT amounts is normally blocked (not recoverable) by a VAT-registered business?',
    options: [
      'Input VAT on stock bought for resale',
      'Input VAT on accountancy fees',
      'Input VAT on client entertaining',
      'Input VAT on computers used in the business',
    ],
    correctOption: 2,
    explanation:
      'Input VAT on business entertaining of clients is blocked and cannot be recovered. Input VAT on staff entertaining is recoverable. Input VAT on stock for resale, accountancy fees and business computers is recoverable where it relates to taxable supplies. Input VAT on motor cars is also generally blocked unless the car is stock for resale, used for leasing or a taxi.',
  },
  {
    id: 'TX-F-013',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F3',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Cash accounting',
    prompt: 'Which business can normally use the VAT cash accounting scheme?',
    options: [
      'A business with taxable turnover of £1,200,000',
      'A business with taxable turnover of £1,500,000',
      'A business that only makes exempt supplies',
      'A business with taxable turnover of £2,000,000',
    ],
    correctOption: 0,
    explanation:
      'The cash accounting scheme is available to a business whose taxable turnover is £1,350,000 or less. Under the scheme, output VAT is accounted for when the customer pays, and input VAT is recovered when the business pays its suppliers. This helps cash flow and gives automatic relief for bad debts. The scheme is not available to a business that only makes exempt supplies, because it is not taxable.',
  },
  {
    id: 'TX-F-014',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Flat rate scheme',
    prompt:
      'A business uses the VAT flat rate scheme with a flat rate percentage of 12.5%. It is not in its first year of VAT registration. Its VAT-inclusive turnover for the quarter is £30,000.\n\nWhat amount of VAT is due under the flat rate scheme for the quarter?\n\nEnter a number in pounds.',
    numeric: { answer: 3750, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Under the flat rate scheme, VAT due is the flat rate percentage multiplied by the VAT-inclusive turnover. VAT due = 12.5% × £30,000 = £3,750. Input VAT is not normally recovered under this scheme, except on capital assets costing £2,000 or more including VAT. A business in its first year of VAT registration gets a 1% reduction in the flat rate, but the question states this is not the first year.',
  },
  {
    id: 'TX-F-015',
    paperId,
    topicId: 'tx-f-vat',
    chapterId: 'F3',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Annual accounting',
    prompt: 'Which statement about the VAT annual accounting scheme is correct?',
    options: [
      'Businesses with taxable turnover up to £1,350,000 make nine interim payments and one balancing payment with one annual return.',
      'It allows a business to ignore VAT on all sales below £90,000 and to submit one return each year.',
      'It requires a business to submit 12 VAT returns each year with payments on account by direct debit.',
      'It is only available to businesses with taxable turnover above £1,500,000 that are registered for VAT.',
    ],
    correctOption: 0,
    explanation:
      'The annual accounting scheme is available to a business whose taxable turnover is £1,350,000 or less. The business submits one VAT return each year, usually 2 months after the end of its annual accounting period, and makes nine monthly interim payments based on the previous year\'s VAT liability, followed by a balancing payment with the annual return. It reduces administration.',
  },
];
