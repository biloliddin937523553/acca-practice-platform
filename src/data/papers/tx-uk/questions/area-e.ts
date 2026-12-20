import type { Question } from '@/types';

const paperId = 'TX-UK';
const taxYear = '2026/27';

const case3Scenario =
  'Pinnacle Ltd is a UK-resident company with one accounting period: the year ended 31 March 2026. It has one associated company and no exempt dividends. Its draft statement of profit or loss shows a profit before tax of £120,000 after charging:\n' +
  '• depreciation of £25,000;\n' +
  '• client entertaining of £3,000.\n' +
  'Capital allowances for the year are £60,000.\n' +
  'Pinnacle Ltd also made a chargeable gain of £20,000 on the sale of a property. This gain is not included in the draft profit before tax.\n' +
  'Pinnacle Ltd owns 100% of the ordinary share capital of a subsidiary, which has a trading loss of £30,000 for the same accounting period. Pinnacle Ltd claims the maximum group relief.';

const case3Fields = {
  paperId,
  section: 'B' as const,
  marks: 2,
  taxYear,
  caseId: 'TX-CASE-3',
  caseTitle: 'Case 3: Pinnacle Ltd (corporation tax)',
  caseScenario: case3Scenario,
};

export const areaEQuestions: Question[] = [
  {
    id: 'TX-E-001',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Scope of corporation tax',
    prompt: 'Which of the following makes a company UK resident for corporation tax purposes?',
    options: [
      'It sells goods to UK customers.',
      'Its central management and control is exercised in the UK.',
      'All of its shareholders are UK resident.',
      'Its shares are listed on a UK stock exchange.',
    ],
    correctOption: 1,
    explanation:
      'A company is UK resident for corporation tax if it is incorporated in the UK, or if it is not incorporated in the UK but its central management and control is exercised in the UK. Where it sells its goods, where its shareholders live and where its shares are listed do not determine residence.',
  },
  {
    id: 'TX-E-002',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E1',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Accounting periods',
    prompt: 'What is the maximum length of a corporation tax accounting period?',
    options: ['6 months', '12 months', '18 months', '24 months'],
    correctOption: 1,
    explanation:
      'A corporation tax accounting period cannot be longer than 12 months. If a company prepares accounts for a period longer than 12 months, the period is split into separate accounting periods, each of up to 12 months. Profits and the corporation tax limits are apportioned between the accounting periods.',
  },
  {
    id: 'TX-E-003',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Taxable total profits',
    prompt:
      'For the year ended 31 March 2026, a company has a draft profit before tax of £500,000. The draft profit is after charging depreciation of £30,000, a fine for the late filing of a tax return of £2,000 and client entertaining of £5,000. Staff entertaining of £4,000 is also included in the draft profit and is allowable. Capital allowances for the year are £70,000.\n\nWhat is the company\'s taxable total profits (before any chargeable gains)?\n\nEnter a number in pounds.',
    numeric: { answer: 467000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Add back expenditure that is not allowable: depreciation £30,000, the fine for late filing £2,000 and client entertaining £5,000. Staff entertaining is allowable and is not added back. Deduct capital allowances of £70,000. Taxable total profits = £500,000 + £30,000 + £2,000 + £5,000 − £70,000 = £467,000.',
  },
  {
    id: 'TX-E-004',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Annual investment allowance',
    prompt:
      'For the year ended 31 March 2026, a company buys new plant and machinery for £600,000. The main pool brought forward at 1 April 2025 is £100,000. The company claims the annual investment allowance (AIA) on the new expenditure. There are no other transactions in the year and no associated companies.\n\nWhat are the company\'s total capital allowances for the year?\n\nEnter a number in pounds.',
    numeric: { answer: 618000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The AIA gives 100% relief on the first £1,000,000 of qualifying expenditure, so the new plant receives £600,000 of AIA. The main pool brought forward of £100,000 receives a writing down allowance of 18% = £18,000. Total capital allowances = £600,000 + £18,000 = £618,000.',
  },
  {
    id: 'TX-E-005',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Special rate pool first year allowance',
    prompt:
      'For the year ended 31 March 2026, a company spends £100,000 on new integral features, which are special rate expenditure. The company claims the enhanced 50% special rate pool first year allowance and does not claim the annual investment allowance on this expenditure. It has no other special rate pool expenditure and makes the maximum claim.\n\nWhat is the total capital allowance on this expenditure for the year?\n\nEnter a number in pounds.',
    numeric: { answer: 53000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Companies can claim a 50% first year allowance on new special rate expenditure. The first year allowance is 50% × £100,000 = £50,000. The remaining £50,000 goes into the special rate pool and receives a writing down allowance of 6% = £3,000. Total capital allowance = £50,000 + £3,000 = £53,000.',
  },
  {
    id: 'TX-E-006',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Company cars',
    prompt:
      'A company buys a new petrol car with CO2 emissions of 60 grams per kilometre for £30,000 on 1 May 2025. The car is made available to an employee for both business and private use. The company claims the maximum capital allowances but no first year allowance applies to this car.\n\nWhat is the capital allowance on the car for the year ended 31 March 2026?\n\nEnter a number in pounds.',
    numeric: { answer: 1800, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'A new car with CO2 emissions over 50 grams per kilometre goes into the special rate pool and receives a writing down allowance of 6%. Capital allowance = 6% × £30,000 = £1,800. A new zero-emission car would qualify for a 100% first year allowance, and a car with emissions between 1 and 50 grams per kilometre would go into the main pool at 18%.',
  },
  {
    id: 'TX-E-007',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E3',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Company gains and indexation',
    prompt:
      'A company sold a freehold warehouse in March 2026 for £500,000. It had bought the warehouse in 2005 for £200,000. The indexation factor from the month of acquisition to December 2017 is 0.750. There are no incidental costs of acquisition or disposal.\n\nWhat is the company\'s chargeable gain on the disposal?\n\nEnter a number in pounds.',
    numeric: { answer: 150000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Companies are entitled to indexation allowance on the cost of an asset from the month of acquisition to December 2017. Indexation allowance = £200,000 × 0.750 = £150,000. Chargeable gain = proceeds £500,000 − cost £200,000 − indexation allowance £150,000 = £150,000. Companies do not receive an annual exempt amount, and company gains are taxed at corporation tax rates.',
  },
  {
    id: 'TX-E-008',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E3',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Chargeable gains for companies',
    prompt: 'Which statement about the taxation of chargeable gains of a company is correct?',
    options: [
      'A company receives an annual exempt amount of £3,000 for chargeable gains in the tax year.',
      'A company can claim business asset disposal relief at 14% on gains from selling its trading business.',
      'A company can deduct indexation allowance on the cost of an asset up to December 2017.',
      'Company chargeable gains are charged at the capital gains tax rates of 18% or 24% under the current rules.',
    ],
    correctOption: 2,
    explanation:
      'Companies can deduct indexation allowance on acquisition cost from the date of acquisition to December 2017 (the allowance was frozen at that date). Companies do not receive the annual exempt amount and cannot claim business asset disposal relief or investors\' relief. Their chargeable gains are included in taxable total profits and taxed at corporation tax rates (19% to 25%).',
  },
  {
    id: 'TX-E-009',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E3',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Substantial shareholding exemption',
    prompt: 'Which condition must normally be met for the substantial shareholding exemption to apply to a company\'s disposal of shares?',
    options: [
      'The company must hold at least 10% of the shares for 12 months in the 2 years before disposal, and the company sold must be a trading company or trading group holding company.',
      'The company must hold at least 51% of the ordinary shares for at least 2 years and the subsidiary must remain trading after the sale.',
      'The company must be quoted on a recognised stock exchange and must hold the shares as a long-term investment.',
      'The gain must be reinvested in a replacement business asset within 3 years and a claim for rollover relief must be made.',
    ],
    correctOption: 0,
    explanation:
      'The substantial shareholding exemption (SSE) exempts a gain on the disposal of shares by a company where it has held at least 10% of the ordinary share capital of the company for a continuous period of 12 months in the 6 years ending with the disposal. The company whose shares are sold must be a trading company or the holding company of a trading group. The other options are not conditions for SSE: reinvestment is relevant to rollover relief.',
  },
  {
    id: 'TX-E-010',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'CT computation',
    prompt:
      'A company has taxable total profits of £120,000 for the year ended 31 March 2026. It has no exempt dividends and no associated companies.\n\nWhat is the company\'s corporation tax liability?\n\nEnter a number in pounds.',
    numeric: { answer: 28050, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Taxable total profits of £120,000 fall between the lower limit of £50,000 and the upper limit of £250,000, so marginal relief applies. Corporation tax at the main rate of 25% = £30,000. Marginal relief = (£250,000 − £120,000) ÷ £120,000 × 3/200 × £120,000 = £1,950. Tax = £30,000 − £1,950 = £28,050.',
  },
  {
    id: 'TX-E-011',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Small profits rate',
    prompt:
      'A company has taxable total profits of £40,000 for the year ended 31 March 2026. It has no exempt dividends and no associated companies.\n\nWhat is the company\'s corporation tax liability?\n\nEnter a number in pounds.',
    numeric: { answer: 7600, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Taxable total profits of £40,000 are below the lower limit of £50,000, so the small profits rate of 19% applies. Corporation tax = 19% × £40,000 = £7,600.',
  },
  {
    id: 'TX-E-012',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Associated companies',
    prompt:
      'For the year ended 31 March 2026, a company has taxable total profits of £60,000 and augmented profits of £60,000. It has no exempt dividends and has two associated companies throughout the year.\n\nWhat is the company\'s corporation tax liability?\n\nEnter a number in pounds.',
    numeric: { answer: 14650, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'The lower and upper limits are divided by the number of associated companies plus the company itself: 1 + 2 = 3. Lower limit = £50,000 ÷ 3 = £16,667. Upper limit = £250,000 ÷ 3 = £83,333. Augmented profits of £60,000 fall between the limits, so marginal relief applies. Tax at 25% = £15,000. Marginal relief = (£250,000 ÷ 3 − £60,000) × 3/200 × £60,000 ÷ £60,000 = £23,333.33 × 0.015 = £350. Tax = £15,000 − £350 = £14,650.',
  },
  {
    id: 'TX-E-013',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Augmented profits',
    prompt: 'Which dividend received by a company is included in its augmented profits for corporation tax purposes?',
    options: [
      'A dividend from a 100% subsidiary that is in the same group as the receiving company',
      'A dividend from a 60% subsidiary that is not in the same group as the receiving company',
      'A dividend from a 10% shareholding in another trading company',
      'A dividend received by an individual savings account that holds shares in the company',
    ],
    correctOption: 2,
    explanation:
      'Most dividends received by a company are exempt from corporation tax, but exempt dividends from non-group companies are included in augmented profits because they affect the limits for marginal relief and associated companies. Dividends from 51% or greater subsidiaries are excluded from augmented profits. ISA investments belong to an individual, not the company, so a dividend received by an ISA is not included.',
  },
  {
    id: 'TX-E-014',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E5',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Group relief',
    prompt: 'Group relief for losses is available between companies that are members of which type of group?',
    options: [
      'A 51% group',
      'A 75% group',
      'Companies with common directors',
      'Companies with the same accounting date',
    ],
    correctOption: 1,
    explanation:
      'Group relief is available between members of a 75% group. This normally requires one company to own at least 75% of the ordinary share capital of the other, directly or indirectly, and both companies must be UK resident (or meet the rules for non-UK companies). A 51% relationship is relevant to associated companies and the corporation tax limits, not to group relief.',
  },
  {
    id: 'TX-E-015',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E5',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Group relief',
    prompt:
      'H Ltd has taxable total profits of £200,000 for the year ended 31 March 2026. S Ltd, a 100% subsidiary in the same accounting period, has a trading loss of £80,000. H Ltd claims the maximum group relief available.\n\nWhat are H Ltd\'s taxable total profits after group relief?\n\nEnter a number in pounds.',
    numeric: { answer: 120000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Group relief allows the subsidiary\'s trading loss to be surrendered to the parent company. H Ltd can claim the lower of the loss available (£80,000) and its taxable total profits (£200,000). Taxable total profits after group relief = £200,000 − £80,000 = £120,000.',
  },
  {
    id: 'TX-E-016',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E5',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Chargeable gains group',
    prompt: 'A parent company sells a business asset to its 75% subsidiary for £500,000. The issue is within a chargeable gains group. How is the disposal treated for corporation tax on chargeable gains?',
    options: [
      'The parent pays corporation tax immediately on the gain based on the market value of £500,000.',
      'The transfer is treated as no gain/no loss, so the gain is deferred until the asset leaves the group.',
      'The disposal is exempt from tax because it is between companies in the same chargeable gains group.',
      'The subsidiary can claim group relief for the gain and set it against its own taxable profits.',
    ],
    correctOption: 1,
    explanation:
      'Transfers of assets between members of a 75% chargeable gains group are treated as no gain/no loss. The subsidiary takes the asset at the parent\'s original cost (plus indexation allowance). The gain is not exempt: it is deferred and will be brought into charge when the asset is eventually sold outside the group.',
  },
  {
    id: 'TX-E-017',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E6',
    type: 'mcq',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Loss relief',
    prompt: 'Which statement about corporation tax trading loss relief is correct?',
    options: [
      'A trading loss can be carried forward and set against future profits of the same trade, with no time limit.',
      'A trading loss can only be carried back three years.',
      'A trading loss can be set against the company\'s subsidiary\'s profits without any group relationship test.',
      'A trading loss can be set against capital gains of the same period before other profits.',
    ],
    correctOption: 0,
    explanation:
      'A company can carry a trading loss forward and set it against future profits of the same trade, with no time limit. A trading loss can also be set against current-year total profits and carried back 12 months against earlier total profits for a continuing trade, and can be surrendered as group relief to a 75% group company. Group relief requires the 75% group relationship.',
  },
  {
    id: 'TX-E-018',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E6',
    type: 'numeric',
    section: 'A',
    marks: 2,
    taxYear,
    standard: 'Rollover relief',
    prompt:
      'A company sells a factory used in its trade in June 2026 for £1,000,000, making a chargeable gain of £300,000. In October 2026 it buys a replacement factory for £900,000 and claims rollover relief.\n\nWhat is the base cost of the replacement factory for capital gains purposes?\n\nEnter a number in pounds.',
    numeric: { answer: 700000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Not all the proceeds are reinvested: £1,000,000 − £900,000 = £100,000 is not reinvested, so £100,000 of the gain is chargeable immediately. The remaining gain rolled over is £300,000 − £100,000 = £200,000. The base cost of the new factory is reduced by the rolled-over gain: £900,000 − £200,000 = £700,000.',
  },
  {
    id: 'TX-E-019',
    ...case3Fields,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Pinnacle Ltd\'s tax-adjusted trading profit for the year ended 31 March 2026?\n\nEnter a number in pounds.',
    numeric: { answer: 88000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Draft profit before tax is £120,000. Add back depreciation £25,000 and client entertaining £3,000. Deduct capital allowances £60,000. Tax-adjusted trading profit = £120,000 + £25,000 + £3,000 − £60,000 = £88,000.',
    standard: 'Adjustment of profit',
  },
  {
    id: 'TX-E-020',
    ...case3Fields,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E2',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Pinnacle Ltd\'s taxable total profits before group relief?\n\nEnter a number in pounds.',
    numeric: { answer: 108000, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Tax-adjusted trading profit is £88,000. Add the chargeable gain of £20,000, which is not included in the draft profit before tax. Taxable total profits = £88,000 + £20,000 = £108,000.',
    standard: 'Taxable total profits',
  },
  {
    id: 'TX-E-021',
    ...case3Fields,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Pinnacle Ltd\'s corporation tax liability for the year ended 31 March 2026 before group relief?\n\nEnter a number in pounds.',
    numeric: { answer: 26745, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Pinnacle Ltd has one associated company (its 100% subsidiary), so the limits are shared between 2 companies: lower limit £50,000 ÷ 2 = £25,000 and upper limit £250,000 ÷ 2 = £125,000. Taxable total profits of £108,000 fall between the limits, so marginal relief applies. Tax at 25% = £27,000. Marginal relief = (£125,000 − £108,000) × 3/200 × £108,000 ÷ £108,000 = £17,000 × 0.015 = £255. Corporation tax = £27,000 − £255 = £26,745.',
    standard: 'CT computation',
  },
  {
    id: 'TX-E-022',
    ...case3Fields,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E1',
    type: 'mcq',
    prompt: 'Using the case scenario, by what date must Pinnacle Ltd normally pay its corporation tax for the year ended 31 March 2026?',
    options: ['1 October 2026', '1 January 2027', '31 March 2027', '1 April 2027'],
    correctOption: 1,
    explanation:
      'Corporation tax is normally due nine months and one day after the end of the accounting period. For the accounting period ended 31 March 2026, the due date is 1 January 2027. Pinnacle Ltd is not a large company for quarterly instalments because its augmented profits are below the £1,500,000 threshold divided by the number of associated companies.',
    standard: 'Due date for corporation tax',
  },
  {
    id: 'TX-E-023',
    ...case3Fields,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E5',
    type: 'numeric',
    prompt:
      'Using the case scenario, what is Pinnacle Ltd\'s corporation tax liability for the year ended 31 March 2026 after claiming the maximum group relief?\n\nEnter a number in pounds.',
    numeric: { answer: 18795, tolerance: 1, prefix: '£', decimals: 0 },
    explanation:
      'Group relief of £30,000 reduces taxable total profits from £108,000 to £78,000. With one associated company, the limits are £25,000 (lower) and £125,000 (upper). £78,000 falls between the limits, so marginal relief applies. Tax at 25% = 25% × £78,000 = £19,500. Marginal relief = (£125,000 − £78,000) × 3/200 × £78,000 ÷ £78,000 = £47,000 × 0.015 = £705. Corporation tax = £19,500 − £705 = £18,795.',
    standard: 'Group relief',
  },
];
