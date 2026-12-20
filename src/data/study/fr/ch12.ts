import type { StudyChapter } from '../types';

export const frChapter12: StudyChapter = {
  number: 12,
  title: 'Financial assets and financial liabilities',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '12.1',
      title: 'Classifying financial assets',
      subsections: [
        {
          id: '12.1.1',
          title: 'Business model and cash flow characteristics',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 9 classifies financial assets by reference to two tests: the company\'s business model for managing the asset, and the contractual cash flow characteristics of the asset. The cash flow test asks whether the cash flows are solely payments of principal and interest (SPPI) on the principal amount outstanding.',
            },
            {
              kind: 'list',
              items: [
                'The business model is how the company manages its financial assets to generate cash flows. It may be to collect contractual cash flows, to collect cash flows and sell, or another model such as trading.',
                'If the asset fails the SPPI test, for example because the return is linked to an equity index or commodity price, it is measured at fair value through profit or loss.',
                'The classification is made at initial recognition and is normally not changed.',
              ],
            },
          ],
        },
        {
          id: '12.1.2',
          title: 'The three measurement categories',
          blocks: [
            {
              kind: 'p',
              text: 'Financial assets are measured at amortised cost, fair value through other comprehensive income (FVOCI), or fair value through profit or loss (FVTPL).',
            },
            {
              kind: 'table',
              headers: ['Category', 'When it applies'],
              rows: [
                ['Amortised cost', 'Business model is to hold to collect cash flows, and the asset passes the SPPI test'],
                ['FVOCI (debt)', 'Business model is to hold to collect and sell, and the asset passes the SPPI test'],
                ['FVOCI (equity)', 'An irrevocable election at initial recognition for an equity investment not held for trading'],
                ['FVTPL', 'All other financial assets, including derivatives and assets held for trading'],
              ],
            },
            {
              kind: 'list',
              items: [
                'Equity investments are normally measured at FVTPL. The FVOCI election for equity instruments is irrevocable, and gains and losses stay in OCI with dividends in profit or loss.',
                'Changes in fair value of debt investments at FVOCI are recognised in OCI, with interest income, impairment and exchange differences recognised in profit or loss.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '12.2',
      title: 'Measurement of financial assets',
      subsections: [
        {
          id: '12.2.1',
          title: 'Amortised cost and the effective interest method',
          blocks: [
            {
              kind: 'p',
              text: 'Financial assets and liabilities at amortised cost are initially measured at fair value plus transaction costs. After initial recognition, the carrying amount is adjusted for repayments and the interest income or expense calculated using the effective interest method.',
            },
            {
              kind: 'list',
              items: [
                'The effective interest rate is the rate that exactly discounts estimated future cash flows over the expected life of the instrument to the gross carrying amount.',
                'Transaction costs are included in the initial carrying amount and amortised over the life of the asset using the effective rate.',
                'Assets at FVTPL are initially measured at fair value, and transaction costs are expensed immediately in profit or loss.',
              ],
            },
            {
              kind: 'example',
              text: 'A bond with a nominal value of $100,000 and a coupon of 5% is bought for $95,000 with transaction costs of $2,000. The initial carrying amount is $97,000. If the effective interest rate is 6%, year 1 interest income is $97,000 × 6% = $5,820. Cash received is $5,000, so the carrying amount at the end of year 1 is $97,000 + $5,820 − $5,000 = $97,820.',
            },
          ],
        },
        {
          id: '12.2.2',
          title: 'Fair value movements',
          blocks: [
            {
              kind: 'p',
              text: 'At each reporting date, financial assets at fair value are remeasured with the change recognised in profit or loss or in OCI according to their category. Dividends and interest are recognised in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'For a debt investment at FVOCI, the cumulative gain or loss in OCI is recycled to profit or loss when the asset is derecognised.',
                'For an equity investment designated at FVOCI, gains and losses are never recycled to profit or loss, although a transfer within equity is allowed.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '12.3',
      title: 'Impairment of financial assets',
      subsections: [
        {
          id: '12.3.1',
          title: 'The expected credit loss model',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 9 uses a forward-looking expected credit loss (ECL) model. Expected credit losses are the present value of the difference between the cash flows due under the contract and the cash flows the company expects to receive, weighted by the probability of different outcomes.',
            },
            {
              kind: 'list',
              items: [
                'At initial recognition, a loss allowance is recognised for 12-month expected credit losses.',
                'If credit risk increases significantly since initial recognition, the loss allowance is increased to the lifetime expected credit losses.',
                'If the asset is credit-impaired, interest revenue is calculated on the net carrying amount (gross amount less loss allowance).',
              ],
            },
          ],
        },
        {
          id: '12.3.2',
          title: 'The simplified approach for trade receivables',
          blocks: [
            {
              kind: 'p',
              text: 'For trade receivables and contract assets that do not contain a significant financing component, the simplified approach is required: the loss allowance is measured at lifetime expected credit losses. A provision matrix is often used, based on the age of the receivable and historical loss experience adjusted for forward-looking factors.',
            },
            {
              kind: 'example',
              text: 'Trade receivables of $200,000 are analysed by age. Current balances of $150,000 have an expected loss of 1% ($1,500) and balances 30 to 60 days old of $50,000 have an expected loss of 5% ($2,500). The loss allowance is $4,000, with an impairment expense of $4,000 if there was no opening allowance.',
            },
            {
              kind: 'tip',
              text: 'The expense is the movement in the loss allowance, not the closing allowance. If the opening allowance was $1,000, the expense is $4,000 − $1,000 = $3,000.',
            },
          ],
        },
      ],
    },
    {
      id: '12.4',
      title: 'Financial liabilities and compound instruments',
      subsections: [
        {
          id: '12.4.1',
          title: 'Liability or equity?',
          blocks: [
            {
              kind: 'p',
              text: 'Under IAS 32, a financial liability is a contractual obligation to deliver cash or another financial asset, or to exchange financial instruments on potentially unfavourable terms. An equity instrument is a contract that gives evidence of a residual interest in the assets of the entity after deducting all liabilities.',
            },
            {
              kind: 'list',
              items: [
                'Mandatorily redeemable preference shares are liabilities. Irredeemable preference shares may be equity if dividends are discretionary.',
                'Financial liabilities are normally measured at amortised cost using the effective interest method, unless they are held for trading or designated at FVTPL.',
                'A compound instrument, such as convertible loan notes, is split into a liability component and an equity component.',
              ],
            },
          ],
        },
        {
          id: '12.4.2',
          title: 'Convertible loan notes: worked example',
          blocks: [
            {
              kind: 'p',
              text: 'A company issues $100,000 of convertible loan notes at par. The interest rate is 4% and the market rate for similar non-convertible debt is 8%. The notes are redeemable in three years. The present value of the interest and principal cash flows discounted at 8% is $89,690.',
            },
            {
              kind: 'example',
              text: 'The liability component is $89,690 and the equity component is the residual: $100,000 − $89,690 = $10,310, recognised in equity. Each year, interest expense is 8% of the liability balance, not the 4% cash coupon. The difference between the cash coupon and the interest expense increases the carrying amount of the liability.',
            },
            {
              kind: 'tip',
              text: 'The equity component is never remeasured. On conversion, the liability and equity components are transferred to share capital and share premium.',
            },
          ],
        },
      ],
    },
    {
      id: '12.5',
      title: 'Derivatives, hedge accounting and disclosure',
      subsections: [
        {
          id: '12.5.1',
          title: 'Derivatives and hedge accounting basics',
          blocks: [
            {
              kind: 'p',
              text: 'A derivative is a financial instrument whose value changes in response to an underlying variable, requires little or no initial investment, and is settled at a future date. All derivatives are measured at fair value, with gains and losses normally recognised in profit or loss.',
            },
            {
              kind: 'list',
              items: [
                'Hedge accounting aligns the accounting for the hedging instrument with the item being hedged, reducing volatility in profit or loss.',
                'A fair value hedge hedges changes in the fair value of a recognised asset or liability; the gain or loss on both the hedging instrument and the hedged item goes to profit or loss.',
                'A cash flow hedge hedges exposure to variability in cash flows. The effective part of the gain or loss on the hedging instrument goes to OCI and is reclassified to profit or loss when the hedged cash flows affect profit.',
              ],
            },
          ],
        },
        {
          id: '12.5.2',
          title: 'Disclosure',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 7 requires disclosures about the significance of financial instruments and the nature and extent of risks arising from them. IFRS 13 requires fair value disclosures, including the level of the fair value hierarchy for assets and liabilities measured at fair value.',
            },
            {
              kind: 'list',
              items: [
                'Disclose the carrying amounts of each category of financial asset and liability, and the amount of the loss allowance for credit losses.',
                'Disclose credit risk, liquidity risk and market risk information, including a maturity analysis of financial liabilities.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
