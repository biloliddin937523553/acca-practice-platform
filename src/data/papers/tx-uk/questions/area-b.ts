import type { Question } from '@/types';

const paperId = 'TX-UK';
const taxYear = '2026/27';

const case1Scenario =
  'Amara is a UK resident sole trader. She prepares accounts to 31 March each year. For the year ended 31 March 2027 her statement of profit or loss shows a profit of £91,000 after charging:\n' +
  '• depreciation of £6,000;\n' +
  '• client entertaining of £2,000;\n' +
  '• Amara\'s own private motor expenses of £3,000.\n' +
  'Capital allowances for the year are £14,000 (this figure already reflects the private use adjustment).\n' +
  'Amara also received rent of £12,000 and paid allowable property expenses of £2,000. She paid a gross personal pension contribution of £4,000. She has no other income.';

const case1Fields = {
  paperId,
  section: 'B' as const,
  marks: 2,
  taxYear,
  caseId: 'TX-CASE-1',
  caseTitle: 'Case 1: Amara (sole trader)',
  caseScenario: case1Scenario,
};

export const areaBQuestions: Question[] = [
  {
    id: 'TX-B-001',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Statutory residence test',
    prompt: 'Sofia spends 150 days in the UK during 2026/27. She was UK resident in one of the previous three tax years. Under the statutory residence test, how many UK ties does she need to be resident in the UK for 2026/27?',
    options: ['None - she is automatically not resident', 'One tie or more', 'Two ties or more', 'Three ties or more'],
    correctOption: 1,
    explanation:
      'For an individual who spends 121 to 182 days in the UK and was previously resident, the individual is resident if there is one UK tie or more. An individual who was not previously resident and spends 121 to 182 days needs two ties or more. Spending 183 days or more makes an individual automatically resident.',
  },
  {
    id: 'TX-B-002',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Statutory residence test',
    prompt: 'Which statement about the statutory residence test is correct?',
    options: [
      'An individual who spends 183 days or more in the UK in a tax year is automatically resident.',
      'An individual who spends fewer than 45 days in the UK is always resident.',
      'An individual who was not previously resident and spends 80 days in the UK is resident if they have one UK tie.',
      'UK ties are only relevant if an individual spends more than 183 days in the UK.',
    ],
    correctOption: 0,
    explanation:
      'An individual who is present in the UK for 183 days or more in a tax year is automatically resident. For 46 to 90 days, a previously resident individual needs three ties and a not previously resident individual needs four ties. An individual who was not previously resident and spends 16 to 45 days is automatically not resident. UK ties are used to decide residence for day counts between 16 and 182 days.',
  },
  {
    id: 'TX-B-003',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'UK ties',
    prompt: 'Which of the following is NOT a UK tie for the statutory residence test?',
    options: [
      'A family tie, such as a spouse or child living in the UK',
      'An accommodation tie, such as a home available in the UK',
      'A work tie, such as working in the UK for 40 days or more',
      'Holding shares in a UK company',
    ],
    correctOption: 3,
    explanation:
      'The five UK ties are the family tie, accommodation tie, work tie (40 days or more of work in the UK), 90-day tie (present in the UK for more than 90 days in either of the previous two tax years) and country tie (more time in the UK than in any other country). Holding shares in a UK company is not a UK tie.',
  },
  {
    id: 'TX-B-004',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Car benefit',
    prompt:
      'Derek is provided with a petrol company car for the whole of 2026/27. The car has CO2 emissions of 60 grams per kilometre and a list price of £30,000. Derek makes no capital contribution and no private fuel is provided.\n\nWhat is the taxable car benefit for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 5400, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The car benefit percentage starts at 17% for a petrol car with CO2 emissions of 55 grams per kilometre. It increases by 1% for each complete 5 grams above 55 grams. For 60 grams, the percentage is 17% + 1% = 18%. The taxable benefit is 18% × £30,000 = £5,400.',
  },
  {
    id: 'TX-B-005',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Car fuel benefit',
    prompt:
      'Derek is provided with a petrol company car with CO2 emissions of 60 grams per kilometre (the same car as the car benefit question). His employer also provides private fuel for the whole of 2026/27. The list price is £30,000.\n\nWhat is the taxable car fuel benefit for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 5076, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The car fuel benefit is the appropriate car benefit percentage multiplied by the fixed base figure of £28,200. The car benefit percentage for a 60 g/km petrol car is 18% (17% at 55 g/km plus 1% for the next 5 g/km). The fuel benefit is 18% × £28,200 = £5,076. If the employer provides private fuel, the full fuel benefit applies unless the employee reimburses the employer in full.',
  },
  {
    id: 'TX-B-006',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Mileage allowance relief',
    prompt:
      'Amir uses his own car for business. During 2026/27 he drives 12,000 business miles. His employer pays him 30p per mile for business mileage.\n\nWhat deduction can Amir claim under mileage allowance relief for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 1400, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The approved mileage allowance is 45p per mile for the first 10,000 business miles and 25p per mile after that. For 12,000 miles, the approved amount is (10,000 × 45p) + (2,000 × 25p) = £4,500 + £500 = £5,000. The employer paid 12,000 × 30p = £3,600. Amir can claim the shortfall as a deduction: £5,000 − £3,600 = £1,400.',
  },
  {
    id: 'TX-B-007',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B2',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Exempt employment benefits',
    prompt: 'Which of the following is exempt from income tax as an employment benefit?',
    options: [
      'Private medical insurance paid by the employer for the employee and their family',
      'An employer\'s contribution to a registered occupational pension scheme',
      'A company car available for private use, including fuel for private journeys',
      'An interest-free loan of £20,000 from the employer to help with a house purchase',
    ],
    correctOption: 1,
    explanation:
      'An employer\'s contribution to a registered pension scheme is exempt from income tax and does not create a taxable benefit for the employee. Private medical insurance is a taxable benefit. A company car available for private use creates a car benefit. An interest-free or cheap loan is a taxable benefit when the loan exceeds £10,000 for the tax year.',
  },
  {
    id: 'TX-B-008',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B2',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Company van benefit',
    prompt: 'An employee is provided with a company van that produces zero CO2 emissions and uses it for private travel. What taxable van benefit arises for 2026/27?',
    options: ['£4,020', '£769', 'Nil', '£3,600'],
    correctOption: 2,
    explanation:
      'The standard company van benefit scale charge is £4,020 and the van fuel benefit is £769. However, vans that produce zero CO2 emissions have a 0% benefit, so the taxable van benefit is nil. If the employee also receives private fuel for a zero-emission van, the van fuel benefit is reduced in the same proportion.',
  },
  {
    id: 'TX-B-009',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Basis period rules',
    prompt: 'A sole trader prepares accounts to 30 June each year. Which period of account forms the basis period for the tax year 2026/27?',
    options: [
      'The year ended 30 June 2026 only, because it ends in the tax year 2026/27',
      'The year ended 30 June 2027 only, because it is the first period ending after 5 April 2027',
      'The year ended 30 June 2026 plus 1 July 2026 to 5 April 2027 (based on the accounts to 30 June 2027)',
      'The six months from 6 April 2026 to 5 October 2026, the normal basis period for a new business',
    ],
    correctOption: 2,
    explanation:
      'From 2024/25 onwards, self-employed profits are assessed on the tax year basis. The basis period for 2026/27 is the accounting period that ends in 2026/27 (the year ended 30 June 2026), plus the portion of the next accounting period that falls between the end of that period and 5 April 2027. For a 30 June year end, that is 1 July 2026 to 5 April 2027, apportioned from the accounts for the year ending 30 June 2027.',
  },
  {
    id: 'TX-B-010',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Adjustment of profit',
    prompt:
      'A sole trader\'s statement of profit or loss for the year ended 31 March 2027 shows a net profit of £80,000. The net profit is after charging depreciation of £5,000, client entertaining of £1,200 and the owner\'s private motor expenses of £1,800. There are no other adjustments and capital allowances are dealt with separately.\n\nWhat is the tax-adjusted trading profit for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 88000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Add back expenses that are not allowable for tax: depreciation £5,000, client entertaining £1,200 and private motor expenses £1,800. These total £8,000. The tax-adjusted profit before capital allowances is £80,000 + £8,000 = £88,000. Private expenses of a sole trader and client entertaining are not incurred wholly and exclusively for the trade, and depreciation is replaced by capital allowances.',
  },
  {
    id: 'TX-B-011',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Capital allowances',
    prompt:
      'A sole trader has a main pool brought forward of £20,000 at 1 April 2026. On 1 July 2026 the trader buys new plant and machinery for £40,000 and claims the annual investment allowance (AIA) on the full cost. There are no disposals in the year ended 31 March 2027.\n\nWhat are the total capital allowances for the year?\n\nEnter a number in pounds.',
    numeric: { answer: 43600, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The annual investment allowance gives 100% relief on qualifying plant and machinery up to £1,000,000, so the new plant receives £40,000 of AIA. The main pool brought forward of £20,000 receives a writing down allowance of 18% = £3,600. Total capital allowances are £40,000 + £3,600 = £43,600.',
  },
  {
    id: 'TX-B-012',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Capital allowances and private use',
    prompt:
      'A sole trader buys a new car with CO2 emissions of 40 grams per kilometre for £20,000 on 1 May 2026. The car is used for business purposes 60% of the time and privately 40% of the time. The trader claims the maximum capital allowances.\n\nWhat capital allowance can the trader deduct for the year ended 31 March 2027?\n\nEnter a number in pounds.',
    numeric: { answer: 2160, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'A car with CO2 emissions between 1 and 50 grams per kilometre goes into the main pool and receives writing down allowance at 18%. The allowance on the car is 18% × £20,000 = £3,600. For a sole trader, the allowance is restricted to the business use proportion: 60% × £3,600 = £2,160. The private use proportion is not deductible.',
  },
  {
    id: 'TX-B-013',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Balancing charge',
    prompt:
      'A sole trader has a special rate pool brought forward of £30,000 at 1 April 2026. In the year ended 31 March 2027, the only transaction is the sale of all the assets in that pool for £35,000. The trader makes no new expenditure.\n\nWhat is the balancing charge for the year?\n\nEnter a number in pounds.',
    numeric: { answer: 5000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'When all the assets in a pool are disposed of, the pool ends. The sale proceeds of £35,000 are deducted from the pool brought forward of £30,000, which gives £30,000 − £35,000 = −£5,000. The excess proceeds of £5,000 are a balancing charge, which is added to trading income. No writing down allowance is given because the pool has ended.',
  },
  {
    id: 'TX-B-014',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B4',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Property income',
    prompt:
      'During 2026/27, Lena lets out a flat. She receives rent of £18,000 and pays agent fees of £1,000, insurance of £600 and repairs of £1,400. She also spends £5,000 replacing the roof, which is a capital improvement.\n\nWhat is her property business profit for 2026/27 before any finance cost tax reducer?\n\nEnter a number in pounds.',
    numeric: { answer: 15000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The allowable revenue expenses are agent fees £1,000, insurance £600 and repairs £1,400, which total £3,000. The £5,000 roof replacement is capital expenditure and is not deductible in computing property business profit (it may qualify for capital allowances separately). The property business profit is £18,000 − £3,000 = £15,000.',
  },
  {
    id: 'TX-B-015',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B4',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Dividend income',
    prompt:
      'Sara has employment income (after deducting her personal allowance) of £30,000 and receives dividends of £4,500 in 2026/27. She is a basic rate taxpayer before the dividends are taxed.\n\nWhat is her income tax liability on the dividends?\n\nEnter a number in pounds.',
    numeric: { answer: 350, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Employment income of £30,000 after the personal allowance uses £30,000 of the basic rate band, leaving £7,700 of the £37,700 basic rate band. The dividend nil rate band is £500, so the first £500 of dividends is taxed at 0%. The remaining dividends of £4,000 are within the basic rate band and are taxed at the dividend basic rate of 8.75%. Tax = 8.75% × £4,000 = £350.',
  },
  {
    id: 'TX-B-016',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Savings income',
    prompt:
      'Leo is UK resident. In 2026/27 he has pension income of £50,000 and receives building society interest of £3,000. He has no other income and does not pay into a pension.\n\nWhat is Leo\'s income tax liability on the savings interest?\n\nEnter a number in pounds.',
    numeric: { answer: 946, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The personal allowance of £12,570 is set against the pension income first, leaving taxable non-savings income of £37,430. This leaves £270 of the basic rate band (£37,700 − £37,430). Leo is a higher rate taxpayer overall, so his savings nil rate band is £500 (0%). The remaining interest of £2,500 is taxed at 20% on £270 and 40% on £2,230: (20% × £270 = £54) + (40% × £2,230 = £892) = £946. The 0% starting rate for savings does not apply because non-savings income exceeds £5,000.',
  },
  {
    id: 'TX-B-017',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Personal allowance taper',
    prompt:
      'Nadia has adjusted net income of £110,000 for 2026/27. What is her personal allowance for the year?\n\nEnter a number in pounds.',
    numeric: { answer: 7570, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The personal allowance is £12,570, but it is reduced by £1 for every £2 of adjusted net income over £100,000. Adjusted net income exceeds £100,000 by £10,000. The reduction is £10,000 ÷ 2 = £5,000. The personal allowance is £12,570 − £5,000 = £7,570.',
  },
  {
    id: 'TX-B-018',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Pension contributions and tax bands',
    prompt:
      'Tom has salary of £60,000 in 2026/27 and pays a gross personal pension contribution of £4,000. He has no other income.\n\nWhat is the upper limit of his basic rate tax band for 2026/27 after the pension contribution?\n\nEnter a number in pounds.',
    numeric: { answer: 41700, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The basic rate band for 2026/27 is normally £37,700. A gross personal pension contribution made by an individual extends the basic rate band and the higher rate band by the amount of the contribution. Tom\'s basic rate band is extended to £37,700 + £4,000 = £41,700. His adjusted net income is also reduced by £4,000 for the high income child benefit charge and personal allowance taper.',
  },
  {
    id: 'TX-B-019',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B6',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Class 1 NIC',
    prompt:
      'Liam is employed with an annual salary of £75,000 in 2026/27. He has no other income.\n\nWhat is his employee Class 1 national insurance contribution for 2026/27, rounded to the nearest pound?\n\nEnter a number in pounds.',
    numeric: { answer: 3511, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Employee Class 1 NIC is 8% on earnings between £12,570 and £50,270, and 2% on earnings above £50,270. 8% × (£50,270 − £12,570) = 8% × £37,700 = £3,016. 2% × (£75,000 − £50,270) = 2% × £24,730 = £494.60. Total = £3,510.60, which is £3,511 to the nearest pound.',
  },
  {
    id: 'TX-B-020',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B6',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Class 4 NIC',
    prompt:
      'A self-employed individual has tax-adjusted trading profit of £70,000 for 2026/27. Class 2 national insurance is excluded from the syllabus.\n\nWhat is the Class 4 national insurance contribution for 2026/27, rounded to the nearest pound?\n\nEnter a number in pounds.',
    numeric: { answer: 2657, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Class 4 NIC is 6% on profits between £12,570 and £50,270, and 2% on profits above £50,270. 6% × (£50,270 − £12,570) = 6% × £37,700 = £2,262. 2% × (£70,000 − £50,270) = 2% × £19,730 = £394.60. Total = £2,656.60, which is £2,657 to the nearest pound.',
  },
  {
    id: 'TX-B-021',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B7',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Pension relief',
    prompt: 'A higher rate taxpayer makes a gross personal pension contribution of £6,000 in 2026/27. What is the effect on her income tax computation?',
    options: [
      'The contribution is deducted from her salary before the personal allowance, and the basic rate band is unchanged.',
      'The basic rate band is extended by £6,000 and her adjusted net income is reduced by £6,000.',
      'The contribution gives a tax reducer of £6,000 deducted from her income tax liability.',
      'The contribution has no effect because only employer contributions get tax relief.',
    ],
    correctOption: 1,
    explanation:
      'A gross personal pension contribution extends the basic rate band and the higher rate band by the gross amount, so more of her income is taxed at 20% instead of 40%. It also reduces adjusted net income by the gross contribution, which can affect the personal allowance taper and the high income child benefit charge. The contribution is not deducted from salary before the personal allowance and does not create a £6,000 tax reducer.',
  },
  {
    id: 'TX-B-022',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B7',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Rent-a-room relief',
    prompt:
      'Freya lets a furnished room in her main home for the whole of 2026/27 and receives rent of £9,200. She claims rent-a-room relief and has no other rental income.\n\nWhat is her taxable property income for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 1700, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Rent-a-room relief exempts gross rent of up to £7,500 a year where a furnished room in the owner\'s main home is let. Freya receives £9,200, so the excess of £9,200 − £7,500 = £1,700 is taxable. Alternatively, she could claim the actual allowable expenses instead of the relief, but the question states that she claims rent-a-room relief.',
  },
  {
    id: 'TX-B-023',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B7',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'High income child benefit charge',
    prompt:
      'Heather has adjusted net income of £66,000 for 2026/27 and receives child benefit of £2,000 for the year.\n\nWhat is her child benefit income tax charge for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 600, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Where adjusted net income is between £60,000 and £80,000, the child benefit income tax charge is 1% of the child benefit received for every £200 of income over £60,000. Income over £60,000 is £6,000. £6,000 ÷ £200 = 30, so the charge is 30% × £2,000 = £600.',
  },
  {
    id: 'TX-B-026',
    ...case1Fields,
    topicId: 'tx-b-income-tax',
    chapterId: 'B3',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Amara\'s tax-adjusted trading profit for the year ended 31 March 2027?\n\nEnter a number in pounds.',
    numeric: { answer: 88000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Add back the disallowable expenses: depreciation £6,000, client entertaining £2,000 and private motor expenses £3,000, which total £11,000. Draft profit of £91,000 + £11,000 = £102,000. Deduct capital allowances of £14,000, which are already adjusted for private use. Tax-adjusted trading profit = £102,000 − £14,000 = £88,000.',
    standard: 'Adjustment of profit',
  },
  {
    id: 'TX-B-027',
    ...case1Fields,
    topicId: 'tx-b-income-tax',
    chapterId: 'B4',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Amara\'s property business profit for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 10000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Property business profit is rent received of £12,000 less allowable property expenses of £2,000 = £10,000. Property income is taxed as non-savings income in the income tax computation.',
    standard: 'Property income',
  },
  {
    id: 'TX-B-028',
    ...case1Fields,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Amara\'s adjusted net income for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 94000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Net income is trading profit £88,000 + property profit £10,000 = £98,000. Adjusted net income is net income less gross personal pension contributions: £98,000 − £4,000 = £94,000. Her adjusted net income is below £100,000, so her personal allowance is not reduced.',
    standard: 'Adjusted net income',
  },
  {
    id: 'TX-B-029',
    ...case1Fields,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Amara\'s income tax liability for 2026/27?\n\nEnter a number in pounds.',
    numeric: { answer: 25832, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Total income is £88,000 + £10,000 = £98,000. The personal allowance is £12,570 (adjusted net income £94,000 is below £100,000), so taxable income is £85,430. The gross pension contribution of £4,000 extends the basic rate band from £37,700 to £41,700. Tax = 20% × £41,700 = £8,340, plus 40% × (£85,430 − £41,700) = 40% × £43,730 = £17,492. Total income tax = £8,340 + £17,492 = £25,832.',
    standard: 'Income tax computation',
  },
  {
    id: 'TX-B-030',
    ...case1Fields,
    topicId: 'tx-b-income-tax',
    chapterId: 'B6',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Amara\'s Class 4 national insurance contribution for 2026/27, rounded to the nearest pound?\n\nEnter a number in pounds.',
    numeric: { answer: 3017, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Class 4 NIC is based on the tax-adjusted trading profit of £88,000. 6% × (£50,270 − £12,570) = 6% × £37,700 = £2,262. 2% × (£88,000 − £50,270) = 2% × £37,730 = £754.60. Total = £3,016.60, which is £3,017 to the nearest pound. Property income does not attract Class 4 NIC.',
    standard: 'Class 4 NIC',
  },
];
