import type { StudyChapter } from '../types';

export const frChapter16: StudyChapter = {
  number: 16,
  title: 'Statement of cash flows',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '16.1',
      title: 'Purpose and structure',
      subsections: [
        {
          id: '16.1.1',
          title: 'What the statement shows',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 7 requires a statement of cash flows that shows the changes in cash and cash equivalents during the period. It helps users assess the ability of the company to generate cash, its liquidity and solvency, and how it uses cash.',
            },
            {
              kind: 'list',
              items: [
                'Cash flows are classified as operating, investing or financing activities.',
                'Operating activities are the main revenue-producing activities of the company. Investing activities are the acquisition and disposal of long-term assets and other investments. Financing activities change the size and composition of equity and borrowings.',
                'Cash and cash equivalents include cash on hand, demand deposits and short-term highly liquid investments with an original maturity of three months or less.',
              ],
            },
          ],
        },
        {
          id: '16.1.2',
          title: 'Operating cash flow: direct or indirect method',
          blocks: [
            {
              kind: 'p',
              text: 'Cash flows from operating activities can be presented using the direct method, which shows cash receipts and payments, or the indirect method, which starts with profit before tax and adjusts it for non-cash items and working capital movements. The indirect method is more common in the exam.',
            },
            {
              kind: 'list',
              items: [
                'IAS 7 encourages the direct method, but most companies use the indirect method. The reconciliation from profit to operating cash flow is then shown.',
                'Interest paid and dividends paid may be classified as operating or financing, and must be classified consistently from year to year.',
                'Interest and dividends received may be classified as operating or investing.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '16.2',
      title: 'Operating activities: the indirect method',
      subsections: [
        {
          id: '16.2.1',
          title: 'The adjustment sequence',
          blocks: [
            {
              kind: 'p',
              text: 'Start with profit before tax. Add back depreciation, amortisation, impairment losses, losses on disposal of non-current assets and finance costs. Deduct gains on disposal and investment income. Then adjust for changes in inventories, trade and other receivables, trade and other payables and provisions. Finally deduct interest paid and tax paid.',
            },
            {
              kind: 'table',
              headers: ['Adjustment', 'Direction'],
              rows: [
                ['Depreciation, amortisation and impairment', 'Add back: non-cash expenses'],
                ['Profit or loss on disposal of non-current assets', 'Deduct profit; add back loss'],
                ['Increase in inventories or trade receivables', 'Deduct'],
                ['Increase in trade payables', 'Add'],
                ['Decrease in provisions', 'Deduct'],
              ],
            },
            {
              kind: 'list',
              items: [
                'Working capital movements use the carrying amount at the reporting date, adjusted for any non-trading items such as assets acquired in a business combination or exchange differences.',
                'Tax paid is usually the tax charge adjusted for opening and closing tax liabilities and deferred tax. Tax paid may also be shown as a separate line.',
              ],
            },
            {
              kind: 'tip',
              text: 'A revaluation of property does not affect cash. Ignore it in the cash flow statement, except that it changes the depreciation charge for the year.',
            },
          ],
        },
      ],
    },
    {
      id: '16.3',
      title: 'Investing and financing activities',
      subsections: [
        {
          id: '16.3.1',
          title: 'Investing activities',
          blocks: [
            {
              kind: 'p',
              text: 'Investing cash flows include the purchase and sale of property, plant and equipment and intangible assets, and the purchase and sale of shares or debt instruments of other entities. They show the spending on resources intended to generate future income and cash flows.',
            },
            {
              kind: 'list',
              items: [
                'Cash paid for property, plant and equipment is found from the note on the asset: opening carrying amount + additions − depreciation − disposals + revaluations = closing carrying amount.',
                'Proceeds from the sale of an asset are found from the gain or loss on disposal and the carrying amount of the asset sold: proceeds = carrying amount + gain (or − loss).',
                'If assets are acquired under a lease, the right-of-use asset is non-cash and is disclosed separately, not in investing activities.',
              ],
            },
            {
              kind: 'example',
              text: 'PPE had a carrying amount of $500,000 at the start and $620,000 at the end. Depreciation for the year was $80,000 and the company sold an asset with a carrying amount of $20,000 for $30,000 (a profit of $10,000). Additions = $620,000 − $500,000 + $80,000 + $20,000 = $220,000. Cash received from the sale is $30,000.',
            },
          ],
        },
        {
          id: '16.3.2',
          title: 'Financing activities',
          blocks: [
            {
              kind: 'p',
              text: 'Financing cash flows include proceeds from issuing shares or borrowings, repayments of borrowings, and payments for shares bought back. Dividends paid and interest paid may be shown here depending on the company\'s policy.',
            },
            {
              kind: 'list',
              items: [
                'Proceeds from a share issue are the increase in share capital and share premium, adjusted for shares issued as consideration for an acquisition (a non-cash transaction).',
                'Debt repayments and new borrowings are found by reconciling the opening and closing carrying amount of borrowings, including changes from new leases and interest.',
                'Non-cash investing and financing transactions, such as buying an asset by issuing shares, are excluded from the statement and disclosed in the notes.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '16.4',
      title: 'Reconciliation and exam approach',
      subsections: [
        {
          id: '16.4.1',
          title: 'Checking the cash figure',
          blocks: [
            {
              kind: 'p',
              text: 'The net increase or decrease in cash and cash equivalents is added to the opening balance to arrive at the closing balance, which must agree to the statement of financial position and the note on cash and cash equivalents.',
            },
            {
              kind: 'list',
              items: [
                'If the statement does not balance, check the disposal proceeds, the working capital movements and the tax paid figure.',
                'Use a reconciliation of liabilities to separate cash movements from non-cash movements such as new leases, exchange differences and fair value changes.',
                'A bank overdraft that is repayable on demand and forms part of the company\'s cash management is included in cash and cash equivalents.',
              ],
            },
            {
              kind: 'tip',
              text: 'Bank overdrafts included in cash and cash equivalents are shown as a component of cash, not as a borrowing, for the reconciliation of financing activities.',
            },
          ],
        },
      ],
    },
  ],
};
