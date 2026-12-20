import type { StudyChapter } from '../types';

export const frChapter14: StudyChapter = {
  number: 14,
  title: 'Earnings per share',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '14.1',
      title: 'Basic earnings per share',
      subsections: [
        {
          id: '14.1.1',
          title: 'The basic EPS formula',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 33 requires listed companies to present basic earnings per share. The basic figure is the profit or loss attributable to ordinary equity holders of the parent divided by the weighted average number of ordinary shares outstanding during the period.',
            },
            {
              kind: 'list',
              items: [
                'Earnings for basic EPS are profit or loss after tax, after deducting preference dividends and other amounts attributable to preference shareholders.',
                'Preference dividends deducted include those declared in the period for cumulative preference shares, even if not yet paid.',
                'If the company has discontinued operations, it must also present earnings per share for continuing operations.',
              ],
            },
          ],
        },
        {
          id: '14.1.2',
          title: 'Weighted average number of shares',
          blocks: [
            {
              kind: 'p',
              text: 'The weighted average number of shares is the number of ordinary shares outstanding at the start of the period, adjusted for shares issued or cancelled during the period, weighted by the fraction of the period they were outstanding.',
            },
            {
              kind: 'example',
              text: 'A company had 2,000,000 shares on 1 January. It issued 600,000 shares at full market price on 1 July. Profit after tax is $1,000,000 and preference dividends are $100,000. Earnings are $900,000. Weighted average shares = 2,000,000 + (600,000 × 6/12) = 2,300,000. Basic EPS = $900,000 ÷ 2,300,000 = $0.39.',
            },
          ],
        },
      ],
    },
    {
      id: '14.2',
      title: 'Changes in share capital',
      subsections: [
        {
          id: '14.2.1',
          title: 'Full price issues, bonus issues and share splits',
          blocks: [
            {
              kind: 'p',
              text: 'Shares issued at full market price bring in new resources, so they are included in the weighted average from the date of issue. A bonus issue (capitalisation of reserves) or a share split brings in no new resources, so it is treated as if it had always been in issue.',
            },
            {
              kind: 'list',
              items: [
                'For a bonus issue, adjust the number of shares before the bonus issue by the bonus factor for the whole period, and restate the previous year\'s EPS.',
                'A share split or share consolidation changes the number of shares without changing resources, so earlier figures are restated in the same way.',
                'A bonus issue or share split after the reporting date but before the statements are authorised for issue is reflected in the EPS for all periods presented, because it changes the number of shares without changing resources.',
              ],
            },
            {
              kind: 'example',
              text: 'A company had 2,000,000 shares all year, then made a bonus issue of one share for every four held. The weighted average number of shares becomes 2,000,000 × 1.25 = 2,500,000 for the whole year, not just from the date of the bonus issue.',
            },
          ],
        },
        {
          id: '14.2.2',
          title: 'Rights issues and the theoretical ex-rights price',
          blocks: [
            {
              kind: 'p',
              text: 'A rights issue gives existing shareholders the right to buy new shares at a discount to market price. It contains both a full price element and a bonus element. The weighted average number of shares is adjusted for the bonus element using the theoretical ex-rights price (TERP).',
            },
            {
              kind: 'list',
              items: [
                'TERP = (market value before the issue + proceeds of the issue) ÷ number of shares after the issue.',
                'The adjustment factor is fair value per share before the issue ÷ TERP.',
                'Shares before the rights issue are multiplied by the adjustment factor; shares issued under the rights issue are included from the date of the issue, using the actual number issued.',
              ],
            },
            {
              kind: 'example',
              text: 'A company has 4,000,000 shares worth $5 each. It makes a 1 for 4 rights issue at $4. Proceeds are 1,000,000 × $4 = $4,000,000. TERP = ($20,000,000 + $4,000,000) ÷ 5,000,000 = $4.80. Adjustment factor = $5.00 ÷ $4.80 = 1.0417. The 4,000,000 old shares become 4,166,667 equivalent shares for the whole year, plus the new 1,000,000 shares for the part of the year after the issue.',
            },
            {
              kind: 'tip',
              text: 'The bonus element is the key idea: rights issues are partly free shares. Always calculate TERP and the adjustment factor before you build the weighted average.',
            },
          ],
        },
      ],
    },
    {
      id: '14.3',
      title: 'Diluted earnings per share',
      subsections: [
        {
          id: '14.3.1',
          title: 'The purpose of diluted EPS',
          blocks: [
            {
              kind: 'p',
              text: 'Diluted earnings per share shows the worst possible position for ordinary shareholders if all dilutive potential ordinary shares were converted to ordinary shares. Dilution occurs when the conversion would decrease earnings per share or increase a loss per share.',
            },
            {
              kind: 'list',
              items: [
                'Potential ordinary shares include convertible debt, convertible preference shares, options and warrants, and contingently issuable shares.',
                'Each potential issue is tested to see whether it is dilutive. Antidilutive potential shares are ignored.',
                'Diluted EPS is calculated by adjusting earnings and the weighted average number of shares for the dilutive potential shares.',
              ],
            },
          ],
        },
        {
          id: '14.3.2',
          title: 'Convertibles, options and ranking',
          blocks: [
            {
              kind: 'p',
              text: 'For convertible debt, earnings are increased by the after-tax interest saving and the weighted average number of shares is increased by the shares that would be issued on conversion. For options and warrants, the number of shares is increased by the shares that would be issued less the shares that could be bought at fair value with the proceeds.',
            },
            {
              kind: 'list',
              items: [
                'For convertible preference shares, add back the preference dividend to earnings, and adjust for any related tax effect.',
                'The options calculation uses the average market price over the period. Shares that would be bought back at fair value are not included in the dilution.',
                'Dilutive potential shares are ranked from the most dilutive (lowest incremental earnings per share) to the least dilutive, and included one by one until EPS stops falling.',
              ],
            },
            {
              kind: 'example',
              text: 'Profit is $1,000,000 and the weighted average number of shares is 2,000,000, so basic EPS is $0.50. The company has 100,000 share options with an exercise price of $3 and the average market price is $5. Shares issued at fair value would be 100,000 × $3/$5 = 60,000. The extra shares are 40,000, so diluted EPS = $1,000,000 ÷ 2,040,000 = $0.49.',
            },
          ],
        },
      ],
    },
    {
      id: '14.4',
      title: 'Presentation and disclosure',
      subsections: [
        {
          id: '14.4.1',
          title: 'Presenting and restating EPS',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 33 requires basic and diluted EPS to be presented in the statement of profit or loss and other comprehensive income for each class of ordinary share. The same figures are presented for each prior period shown.',
            },
            {
              kind: 'list',
              items: [
                'Prior period figures are restated for bonus issues, share splits and share consolidations, and for corrections of errors and changes in accounting policy.',
                'If the number of ordinary shares or potential ordinary shares changes after the reporting date without a corresponding change in resources, the calculation is adjusted as if the change happened before the reporting date.',
                'The amounts used as numerators in the basic and diluted EPS calculations must be disclosed and reconciled to profit or loss.',
              ],
            },
            {
              kind: 'tip',
              text: 'Check the wording of the question for the date of any issue. Shares issued midway through the year are weighted by months; a bonus issue is applied to the whole year.',
            },
          ],
        },
      ],
    },
  ],
};
