import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'financial-statements';

export const financialStatementsQuestions: Question[] = [
  {
    id: 'FR-FS-001',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 33',
    prompt:
      'Thorn Co had 2,000,000 ordinary shares in issue on 1 January 20X5. It issued 600,000 new ordinary shares at full market price on 1 July 20X5. Profit after tax for 20X5 is $1,000,000. Preference dividends of $100,000 were declared on preference shares classified as equity. What is basic earnings per share for 20X5 (to the nearest cent)?',
    numeric: { answer: 0.39, tolerance: 0.005, prefix: '$', decimals: 2 },
    explanation:
      'Basic EPS = profit attributable to ordinary equity holders ÷ weighted average number of ordinary shares. Earnings = $1,000,000 − $100,000 preference dividend = $900,000. Weighted average shares = 2,000,000 + (600,000 × 6/12) = 2,300,000. EPS = $900,000 ÷ 2,300,000 = $0.3913, which is $0.39 to the nearest cent.',
  },
  {
    id: 'FR-FS-002',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 33',
    prompt:
      'Brook Co had 2,000,000 ordinary shares in issue on 1 January 20X5. On 1 October 20X5 it made a bonus issue of one new share for every four shares held. Profit attributable to ordinary shareholders for 20X5 is $500,000. What is basic earnings per share for 20X5 (to the nearest cent)?',
    numeric: { answer: 0.2, tolerance: 0.005, prefix: '$', decimals: 2 },
    explanation:
      'A bonus issue is treated as if it had existed from the beginning of the earliest period presented, because no new resources are introduced. The weighted average number of shares is 2,000,000 × 1.25 = 2,500,000 for the whole year, not time-apportioned from 1 October. EPS = $500,000 ÷ 2,500,000 = $0.20.',
  },
  {
    id: 'FR-FS-003',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 33',
    prompt: 'Which statement about a rights issue in the calculation of basic EPS under IAS 33 is correct?',
    options: [
      'New shares from a rights issue are included only from the date the cash is received, with no restatement of earlier periods.',
      'The weighted average number of shares includes a bonus element, adjusted using the theoretical ex-rights price, because the rights issue is priced below fair value.',
      'A rights issue is ignored in the year of issue and the comparative EPS figure for the prior year is not restated.',
      'Rights issue shares are treated in the same way as a bonus issue, with no cash proceeds included in the calculation.',
    ],
    correctOption: 1,
    explanation:
      'A rights issue is usually offered at a price below the current market price, so it contains a bonus element. IAS 33 requires the number of shares outstanding before the rights issue to be multiplied by an adjustment factor: fair value per share immediately before the exercise of rights ÷ theoretical ex-rights price. The new shares are then time-weighted from the date the rights are exercised. Comparative EPS is restated, but the new shares are not treated exactly like a bonus issue for the whole period.',
  },
  {
    id: 'FR-FS-004',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 8',
    prompt:
      'At 1 January 20X5, Dawn Co\'s retained earnings were brought forward at $800,000. During 20X5, the company discovered that a prior period error had overstated profit for 20X4 by $60,000 (net of tax). Profit for 20X5 is $250,000 and dividends of $50,000 were paid in 20X5. What is retained earnings at 31 December 20X5?',
    numeric: { answer: 940000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'A material prior period error is corrected retrospectively. Opening retained earnings are restated to $800,000 − $60,000 = $740,000. Closing retained earnings = $740,000 + $250,000 profit − $50,000 dividends = $940,000. The comparative figures for 20X4 are also restated.',
  },
  {
    id: 'FR-FS-005',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 8',
    prompt: 'Which of the following is a change in accounting estimate under IAS 8?',
    options: [
      'Changing from the cost model to the revaluation model for property, plant and equipment.',
      'Changing from FIFO to weighted average cost for inventories.',
      'Revising the remaining useful life of a machine after reassessing its expected use.',
      'Correcting a material error in the prior year\'s financial statements.',
    ],
    correctOption: 2,
    explanation:
      'A change in accounting estimate is an adjustment to the carrying amount of an asset or liability, or the amount of an expense or income, that results from a reassessment of the expected future benefits and obligations. Revising a machine\'s remaining useful life is a change in estimate and is applied prospectively. Changing an accounting policy (such as the inventory cost formula) is applied retrospectively, and correcting a prior period error is also retrospective.',
  },
  {
    id: 'FR-FS-006',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 5',
    prompt: 'Which of the following best describes a discontinued operation under IFRS 5?',
    options: [
      'Any division, branch or product line that makes a loss in the current year and is expected to return to profit in a later period.',
      'A component that has been disposed of or is held for sale, and that is a separate major line of business or geographical area, or a subsidiary bought only for resale.',
      'A group of assets that management plans to sell within five years and that is being actively marketed to potential buyers.',
      'Any disposal of an individual machine or item of equipment that is no longer used in the production process or has been scrapped.',
    ],
    correctOption: 1,
    explanation:
      'Under IFRS 5, a discontinued operation is a component of an entity that either has been disposed of, or is classified as held for sale, and represents a separate major line of business or geographical area of operations, is part of a single coordinated plan to dispose of such a line or area, or is a subsidiary acquired exclusively with a view to resale. A loss-making division or the sale of a single machine is not automatically a discontinued operation.',
  },
  {
    id: 'FR-FS-007',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 5',
    prompt:
      'Kite Co\'s profit from continuing operations for 20X5 is $1,000,000 before tax. The tax rate is 25%. During 20X5, a discontinued operation made a loss after tax of $80,000, and a gain after tax of $150,000 was made on its disposal. What is profit for the year?',
    numeric: { answer: 820000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Profit from continuing operations after tax = $1,000,000 × 75% = $750,000. Total profit after tax from the discontinued operation = −$80,000 + $150,000 = $70,000. Profit for the year = $750,000 + $70,000 = $820,000. The discontinued operation\'s results and disposal gain are presented separately from continuing operations.',
  },
  {
    id: 'FR-FS-008',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 1 / IFRS 18',
    prompt: 'Which of the following would be presented in other comprehensive income for a manufacturing company?',
    options: [
      'Interest income on a bank deposit',
      'Gain on disposal of production equipment',
      'A revaluation surplus on owner-occupied property, plant and equipment under the revaluation model',
      'An unrealised gain on a trading investment measured at fair value through profit or loss',
    ],
    correctOption: 2,
    explanation:
      'A revaluation surplus on owner-occupied property, plant and equipment under the revaluation model is recognised in other comprehensive income. Interest income and the gain on disposal of equipment are recognised in profit or loss. A gain on an investment measured at fair value through profit or loss is also recognised in profit or loss.',
  },
  {
    id: 'FR-FS-009',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 18',
    prompt: 'Which subtotal must be presented in the statement of profit or loss under IFRS 18?',
    options: ['Gross profit', 'Profit before income taxes', 'Operating profit', 'EBITDA'],
    correctOption: 2,
    explanation:
      'IFRS 18 requires an entity to present operating profit or loss, profit or loss before financing and income taxes, and profit or loss (or loss for the period). Gross profit and profit before income taxes are not mandatory subtotals, although an entity may present them as additional subtotals when they provide a useful structured summary. EBITDA is not a required subtotal.',
  },
  {
    id: 'FR-FS-010',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 12',
    prompt:
      'On 31 December 20X5, Wren Co has profit before tax of $500,000. Accounting depreciation was $60,000 and capital allowances (tax depreciation) were $90,000. All other income and expenses are taxable or deductible in the same period as they are recognised in profit or loss. The tax rate is 25%. What is the current tax expense for 20X5?',
    numeric: { answer: 117500, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Taxable profit is accounting profit adjusted for temporary differences. Add back accounting depreciation of $60,000 and deduct capital allowances of $90,000: $500,000 + $60,000 − $90,000 = $470,000. Current tax = $470,000 × 25% = $117,500.',
  },
  {
    id: 'FR-FS-011',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 10 / IAS 1',
    prompt:
      'During 20X5, Vista Co paid an interim dividend of $80,000. On 28 February 20X6, before the 20X5 financial statements were authorised for issue, the directors proposed a final dividend of $120,000 for 20X5. What total amount should be deducted from retained earnings in the statement of changes in equity for the year ended 31 December 20X5?',
    numeric: { answer: 80000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Only the interim dividend of $80,000 is deducted in the statement of changes in equity for 20X5. The final dividend was proposed after the reporting date, so it is a non-adjusting event under IAS 10. It is not recognised as a liability or a distribution in the 20X5 financial statements, but it is disclosed in the notes.',
  },
  {
    id: 'FR-FS-012',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 1 / IFRS 18',
    prompt:
      'On 1 July 20X5, Orion Co issued 1,000,000 ordinary shares with a nominal value of $0.50 each at an issue price of $2.50 per share. All shares were paid for in full. By what amount did share premium increase?',
    numeric: { answer: 2000000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Total proceeds = 1,000,000 × $2.50 = $2,500,000. Share capital increases by the nominal value: 1,000,000 × $0.50 = $500,000. The excess over nominal value is share premium: $2,500,000 − $500,000 = $2,000,000.',
  },
  {
    id: 'FR-FS-013',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 18',
    prompt: 'In the IFRS 18 statement of profit or loss of a manufacturing company, in which category is the share of profit of an associate presented?',
    options: ['Operating', 'Investing', 'Financing', 'Income taxes'],
    correctOption: 1,
    explanation:
      'IFRS 18 classifies income and expenses into operating, investing, financing, income taxes and discontinued operations categories. The investing category includes income and expenses from investments in associates, cash and cash equivalents, and other assets that generate a return individually and largely independently of the entity\'s other resources. The share of profit of an associate is therefore presented in the investing category.',
  },
  {
    id: 'FR-FS-014',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 33',
    prompt:
      'Vega Co has basic EPS of $2.00. It has outstanding share options that would increase EPS to $2.10 if treated as exercised. How should the options be treated in the calculation of diluted EPS?',
    options: [
      'Included, because all potential ordinary shares are included in diluted EPS.',
      'Excluded, because they are anti-dilutive.',
      'Included using the weighted average number of shares from the start of the year.',
      'Excluded from both basic and diluted EPS only if they expire in the next year.',
    ],
    correctOption: 1,
    explanation:
      'Potential ordinary shares are included in diluted EPS only when they are dilutive. They are dilutive when conversion would decrease earnings per share from continuing operations or increase loss per share. Here the options would increase EPS from $2.00 to $2.10, so they are anti-dilutive and are excluded from diluted EPS. Basic EPS never includes potential ordinary shares.',
  },
];
