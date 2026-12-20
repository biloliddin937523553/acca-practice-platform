import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'analysis-interpretation';

export const analysisInterpretationQuestions: Question[] = [
  {
    id: 'FR-AN-001',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Liquidity ratios',
    prompt:
      'Lumen Co has current assets of $300,000 (inventory $140,000, trade receivables $150,000 and cash $10,000) and current liabilities of $120,000. What is the current ratio (current assets ÷ current liabilities) to one decimal place?',
    numeric: { answer: 2.5, tolerance: 0.05, decimals: 1 },
    explanation:
      'Current ratio = current assets ÷ current liabilities = $300,000 ÷ $120,000 = 2.5. The company has $2.50 of current assets for every $1 of current liabilities.',
  },
  {
    id: 'FR-AN-002',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Liquidity ratios',
    prompt:
      'A company has current assets of $300,000, inventory of $140,000 and current liabilities of $120,000. It has no prepayments. What is the quick ratio ((current assets − inventory) ÷ current liabilities) to two decimal places?',
    numeric: { answer: 1.33, tolerance: 0.01, decimals: 2 },
    explanation:
      'Quick ratio = (current assets − inventory) ÷ current liabilities = ($300,000 − $140,000) ÷ $120,000 = 160,000 ÷ 120,000 = 1.333, which is 1.33 to two decimal places. Inventory is excluded because it may take time to convert into cash.',
  },
  {
    id: 'FR-AN-003',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Efficiency ratios',
    prompt:
      'A company has revenue of $1,095,000 and trade receivables of $180,000 at the year end. What is the average receivables collection period in days, using 365 days and one decimal place?',
    numeric: { answer: 60, tolerance: 0.2, suffix: ' days', decimals: 1 },
    explanation:
      'Receivables collection period = trade receivables ÷ revenue × 365 = $180,000 ÷ $1,095,000 × 365 = 60.0 days. On average, customers take 60 days to pay.',
  },
  {
    id: 'FR-AN-004',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Efficiency ratios',
    prompt:
      'A company has cost of sales of $900,000 and inventory of $150,000 at the year end. What is the inventory holding period in days, using 365 days and one decimal place?',
    numeric: { answer: 60.8, tolerance: 0.15, suffix: ' days', decimals: 1 },
    explanation:
      'Inventory days = inventory ÷ cost of sales × 365 = $150,000 ÷ $900,000 × 365 = 60.83 days, which is 60.8 days to one decimal place. It shows how long, on average, inventory is held before being sold.',
  },
  {
    id: 'FR-AN-005',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Efficiency ratios',
    prompt:
      'A company has purchases of $800,000 and trade payables of $200,000 at the year end. What is the payables payment period in days, using 365 days and one decimal place?',
    numeric: { answer: 91.3, tolerance: 0.1, suffix: ' days', decimals: 1 },
    explanation:
      'Payables payment period = trade payables ÷ purchases × 365 = $200,000 ÷ $800,000 × 365 = 91.25 days, which is 91.3 days to one decimal place. Purchases are used here because they are available; cost of sales is used only when purchases cannot be derived.',
  },
  {
    id: 'FR-AN-006',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Gearing',
    prompt:
      'A company has interest-bearing debt of $400,000 and equity of $600,000. Gearing is measured as debt ÷ (debt + equity). What is gearing to the nearest whole percent?',
    numeric: { answer: 40, tolerance: 0.5, suffix: '%', decimals: 0 },
    explanation:
      'Gearing = debt ÷ (debt + equity) = $400,000 ÷ ($400,000 + $600,000) = 40%. The company is financed 40% by interest-bearing debt.',
  },
  {
    id: 'FR-AN-007',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Interest cover',
    prompt:
      'A company has operating profit (profit before interest and tax) of $300,000 and finance costs of $50,000. What is interest cover to one decimal place?',
    numeric: { answer: 6, tolerance: 0.05, suffix: ' times', decimals: 1 },
    explanation:
      'Interest cover = operating profit ÷ finance costs = $300,000 ÷ $50,000 = 6.0 times. Operating profit could fall by five-sixths before the company could not cover its finance costs from operating profit.',
  },
  {
    id: 'FR-AN-008',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Return on capital employed',
    prompt:
      'A company has operating profit of $300,000, equity of $600,000 and interest-bearing debt of $400,000. What is return on capital employed (operating profit ÷ (equity + interest-bearing debt)) to the nearest whole percent?',
    numeric: { answer: 30, tolerance: 0.5, suffix: '%', decimals: 0 },
    explanation:
      'Capital employed = equity $600,000 + interest-bearing debt $400,000 = $1,000,000. ROCE = operating profit ÷ capital employed = $300,000 ÷ $1,000,000 = 30%.',
  },
  {
    id: 'FR-AN-009',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'Investor ratios',
    prompt:
      'A company has profit attributable to ordinary shareholders of $240,000 and paid ordinary dividends of $80,000. What is dividend cover to one decimal place?',
    numeric: { answer: 3, tolerance: 0.05, suffix: ' times', decimals: 1 },
    explanation:
      'Dividend cover = profit attributable to ordinary shareholders ÷ ordinary dividends = $240,000 ÷ $80,000 = 3.0 times. The company earns three times the amount it distributes as ordinary dividends.',
  },
  {
    id: 'FR-AN-010',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Liquidity ratios',
    prompt: 'A company has a current ratio of 2.0 and positive working capital. Which transaction will increase the current ratio, all else equal?',
    options: [
      'Paying a trade payable in cash',
      'Buying inventory on credit',
      'Receiving cash from a credit customer',
      'Paying a long-term bank loan with cash',
    ],
    correctOption: 0,
    explanation:
      'When the current ratio is greater than 1, reducing current assets and current liabilities by the same amount increases the ratio. Paying a trade payable in cash does this: for example, (200 − 20) ÷ (100 − 20) = 2.25, up from 2.0. Buying inventory on credit increases both sides and lowers the ratio. Receiving cash from a credit customer only changes the mix of current assets. Paying a long-term loan reduces current assets but not current liabilities, so the ratio falls.',
  },
  {
    id: 'FR-AN-011',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Gearing',
    prompt: 'A company\'s gearing has risen from 35% to 50% after it raised a large bank loan. Which is the most likely consequence?',
    options: [
      'Lower financial risk for ordinary shareholders, because debt is cheaper than equity finance.',
      'Higher financial risk, because interest must be paid before dividends and the company has a greater obligation to repay debt.',
      'A guaranteed fall in return on capital employed, because total assets have increased.',
      'A guaranteed increase in dividend cover, because the loan increases the profit available to shareholders.',
    ],
    correctOption: 1,
    explanation:
      'Higher gearing means a larger proportion of debt finance. This increases financial risk because interest and debt repayments must be met before ordinary shareholders receive anything, and the company has a greater obligation to repay principal. It does not guarantee a fall in ROCE or an increase in dividend cover; those depend on how the loan is used and on future profits.',
  },
  {
    id: 'FR-AN-012',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Limitations of ratios',
    prompt: 'Which of the following is the most likely reason that comparing the inventory days of two companies in the same industry could be misleading?',
    options: [
      'Both companies use a 365-day year to calculate their inventory holding period and turnover ratios.',
      'The companies use different inventory costing methods and have different seasonal inventory levels at year end.',
      'Both companies report their financial statements in the same currency and use the same year end.',
      'Both companies have the same accounting period end and prepare their accounts under the same standards.',
    ],
    correctOption: 1,
    explanation:
      'Ratios are only comparable when they are calculated on a consistent basis. Different inventory costing methods (for example FIFO and weighted average cost) change cost of sales and inventory values. Seasonal businesses can also hold unusually high or low inventory at the year end, which distorts inventory days. Same currency and same period end help comparability, not harm it.',
  },
  {
    id: 'FR-AN-013',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Investor ratios',
    prompt: 'A company\'s profit attributable to ordinary shareholders increased by 10% in 20X5, but basic EPS fell by 3%. Which is the most likely explanation?',
    options: [
      'The company made a bonus issue of shares after the year end, which increased the number of shares in issue.',
      'The company issued a large number of new shares for cash during the year, so the weighted average number of shares rose by more than 10%.',
      'The company changed its accounting policy for revenue recognition, which reduced the reported profit for the year.',
      'The company paid a higher ordinary dividend per share, which reduces the earnings per share figure.',
    ],
    correctOption: 1,
    explanation:
      'EPS = earnings ÷ weighted average number of shares. If earnings rise by 10% but the weighted average number of shares rises by more than 10%, EPS falls. A large cash issue during the year increases the weighted average number of shares. A bonus issue after the year end does not reduce profit and is treated as if it existed from the start of the year; a revenue policy change that reduced profit is inconsistent with the 10% profit increase; dividends do not affect the EPS numerator.',
  },
  {
    id: 'FR-AN-014',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'ROCE analysis',
    prompt: 'A company\'s operating profit margin fell from 12% to 9%, but its return on capital employed rose from 10% to 11%. What is the most likely explanation?',
    options: [
      'Its asset turnover (revenue ÷ capital employed) increased.',
      'Its tax rate increased, reducing profit after tax.',
      'Its finance costs increased, reducing profit before tax.',
      'Its dividend payout ratio increased, reducing retained earnings.',
    ],
    correctOption: 0,
    explanation:
      'ROCE = operating profit margin × asset turnover. If the margin falls but ROCE rises, asset turnover must have increased enough to more than offset the fall in margin. Tax, finance costs and dividends do not enter this calculation, because ROCE uses operating profit (before interest and tax) and capital employed (equity plus interest-bearing debt).',
  },
];
