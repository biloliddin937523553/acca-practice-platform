import type { StudyChapter } from '../types';

export const frChapter22: StudyChapter = {
  number: 22,
  title: 'Interpretation of financial statements',
  practiceTopicId: 'analysis-interpretation',
  sections: [
    {
      id: '22.1',
      title: 'Purpose, users and sources of information',
      subsections: [
        {
          id: '22.1.1',
          title: 'Who uses ratio analysis and why',
          blocks: [
            {
              kind: 'p',
              text: 'Ratio analysis helps users interpret the financial statements and assess performance, position and trends. Different users focus on different aspects: investors look at profitability and returns, lenders look at liquidity and gearing, and suppliers look at short-term liquidity and payment patterns.',
            },
            {
              kind: 'list',
              items: [
                'Ratio analysis uses the statement of financial position, statement of profit or loss, statement of cash flows and the notes.',
                'Comparisons with prior years, competitors, industry averages and budgets give the ratios meaning. A ratio on its own says little.',
                'Non-financial information, such as staff numbers, customer satisfaction and market share, helps explain the numbers.',
              ],
            },
          ],
        },
        {
          id: '22.1.2',
          title: 'Limitations of published information',
          blocks: [
            {
              kind: 'p',
              text: 'Financial statements are based on historical cost and estimates, and they are published some months after the year end. They do not show the current value of the business, and different accounting policies can make comparisons difficult.',
            },
            {
              kind: 'list',
              items: [
                'Companies in different industries, or with different year ends or accounting policies, may not be directly comparable.',
                'Seasonal businesses can look healthy or weak at the year end depending on the timing of the reporting date.',
                'Creative accounting and window dressing can distort the figures, so users should read the notes and the cash flow statement.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '22.2',
      title: 'Profitability ratios',
      subsections: [
        {
          id: '22.2.1',
          title: 'Margins and return on capital',
          blocks: [
            {
              kind: 'p',
              text: 'Profitability ratios show how effectively the company turns revenue and capital into profit. Margins are based on the statement of profit or loss; return ratios compare profit with the capital invested.',
            },
            {
              kind: 'table',
              headers: ['Ratio', 'Formula'],
              rows: [
                ['Gross profit margin', 'Gross profit ÷ revenue × 100%'],
                ['Operating profit margin', 'Operating profit ÷ revenue × 100%'],
                ['Net profit margin', 'Profit for the year ÷ revenue × 100%'],
                ['Return on capital employed (ROCE)', 'Operating profit ÷ (equity + long-term debt) × 100%'],
                ['Return on equity (ROE)', 'Profit for the year ÷ ordinary shareholders\' equity × 100%'],
                ['Asset turnover', 'Revenue ÷ total assets (or capital employed)'],
              ],
            },
            {
              kind: 'list',
              items: [
                'ROCE can be split into operating margin × asset turnover, which helps explain whether a change comes from pricing and cost control or from using assets more efficiently.',
                'When comparing ROCE between companies, check whether the calculation uses opening, closing or average capital employed and apply it consistently.',
              ],
            },
            {
              kind: 'example',
              text: 'Revenue is $2,000,000, gross profit $600,000 and operating profit $300,000. Equity is $1,000,000 and long-term debt is $400,000. Gross margin = 30%, operating margin = 15%, ROCE = $300,000 ÷ $1,400,000 = 21.4%. Asset turnover = $2,000,000 ÷ $1,400,000 = 1.43 times.',
            },
          ],
        },
      ],
    },
    {
      id: '22.3',
      title: 'Liquidity and efficiency ratios',
      subsections: [
        {
          id: '22.3.1',
          title: 'Short-term liquidity',
          blocks: [
            {
              kind: 'p',
              text: 'Liquidity ratios show whether the company can meet its short-term obligations. The current ratio compares all current assets with current liabilities; the quick (acid test) ratio excludes inventory because inventory takes time to sell.',
            },
            {
              kind: 'list',
              items: [
                'Current ratio = current assets ÷ current liabilities. A ratio below 1 can be a warning sign, although some businesses with strong cash collection can operate below 1.',
                'Quick ratio = (current assets − inventory) ÷ current liabilities. It is a stricter test of immediate liquidity.',
                'Cash ratio = cash and cash equivalents ÷ current liabilities. It shows the cash available right now.',
              ],
            },
            {
              kind: 'tip',
              text: 'A high current ratio is not always good. Large slow-moving inventory or old receivables can inflate the ratio while the company has a cash problem.',
            },
          ],
        },
        {
          id: '22.3.2',
          title: 'Efficiency and the working capital cycle',
          blocks: [
            {
              kind: 'p',
              text: 'Efficiency ratios show how well the company manages its working capital. Using average balances for the year gives a more accurate result than using only the year-end figures.',
            },
            {
              kind: 'table',
              headers: ['Ratio', 'Formula'],
              rows: [
                ['Inventory turnover period', 'Average inventory ÷ cost of sales × 365 days'],
                ['Receivable collection period', 'Average trade receivables ÷ revenue × 365 days'],
                ['Payable payment period', 'Average trade payables ÷ purchases or cost of sales × 365 days'],
                ['Working capital cycle', 'Inventory days + receivable days − payable days'],
              ],
            },
            {
              kind: 'list',
              items: [
                'A shorter collection period and shorter inventory period release cash; a longer payment period keeps cash for longer but may damage supplier relations.',
                'A negative working capital cycle means suppliers are funding the business, which can be efficient but risky if suppliers demand quicker payment.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '22.4',
      title: 'Gearing and investor ratios',
      subsections: [
        {
          id: '22.4.1',
          title: 'Gearing and interest cover',
          blocks: [
            {
              kind: 'p',
              text: 'Gearing measures the financial risk of the company: the proportion of capital that is funded by debt. Higher gearing means more fixed finance costs and more risk for lenders and shareholders. Interest cover shows how easily operating profit covers the interest charge.',
            },
            {
              kind: 'list',
              items: [
                'Debt / equity = interest-bearing debt ÷ equity × 100%. An alternative is debt ÷ (debt + equity) × 100%.',
                'Interest cover = operating profit ÷ finance costs. A low figure, such as below 3 times, suggests the company may struggle to service its debt.',
                'Gearing should be compared with the sector. Utilities can carry more debt than businesses with volatile cash flows.',
              ],
            },
          ],
        },
        {
          id: '22.4.2',
          title: 'Investor ratios',
          blocks: [
            {
              kind: 'p',
              text: 'Investor ratios help shareholders assess the return they receive and the market\'s view of the company. They use figures from the statement of profit or loss and the market price of the shares.',
            },
            {
              kind: 'table',
              headers: ['Ratio', 'Formula'],
              rows: [
                ['Earnings per share (EPS)', 'Profit attributable to ordinary shareholders ÷ weighted average ordinary shares'],
                ['Price-to-earnings (P/E)', 'Market price per share ÷ EPS'],
                ['Dividend cover', 'Profit attributable to ordinary shareholders ÷ total ordinary dividends'],
                ['Dividend payout ratio', 'Total ordinary dividends ÷ profit attributable to ordinary shareholders × 100%'],
                ['Dividend yield', 'Dividend per share ÷ market price per share × 100%'],
              ],
            },
            {
              kind: 'list',
              items: [
                'A high P/E suggests the market expects future growth or sees the shares as low risk; it can also mean the shares are overvalued.',
                'Dividend cover below 1 means the company is paying more in dividends than it earns, which may not be sustainable.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '22.5',
      title: 'Interpreting changes and writing the answer',
      subsections: [
        {
          id: '22.5.1',
          title: 'Explaining why a ratio changed',
          blocks: [
            {
              kind: 'p',
              text: 'A good interpretation answer does not stop at describing whether a ratio rose or fell. It explains the likely cause using the underlying figures, the business context in the question and the links between ratios.',
            },
            {
              kind: 'list',
              items: [
                'Link the ratios: a fall in ROCE may come from a lower operating margin, a lower asset turnover, or both.',
                'Use absolute figures as well as percentages. Revenue may grow while the margin falls because costs grew faster.',
                'Consider the cash flow statement. Profit can rise while operating cash flow falls because of higher receivables or inventory.',
                'Mention the effect on users: a rise in gearing matters to lenders because interest cover may fall; a fall in dividend cover matters to shareholders.',
              ],
            },
            {
              kind: 'tip',
              text: 'For each ratio you comment on, write: the movement, the reason, and the effect. This structure earns application marks.',
            },
          ],
        },
        {
          id: '22.5.2',
          title: 'Limitations of ratio analysis',
          blocks: [
            {
              kind: 'p',
              text: 'Ratio analysis is only as good as the underlying information. Users should be aware of its limitations when drawing conclusions.',
            },
            {
              kind: 'list',
              items: [
                'Different accounting policies, such as depreciation methods or inventory cost formulas, reduce comparability.',
                'Year-end figures may not be representative because of seasonality or window dressing.',
                'Ratios are based on historical data and do not capture qualitative factors such as management quality or brand strength.',
                'No two companies are identical, so industry averages should be used with care.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
