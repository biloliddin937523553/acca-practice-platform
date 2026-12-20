import type { StudyChapter } from '../types';

export const frChapter01: StudyChapter = {
  number: 1,
  title: 'Published financial statements',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '1.1',
      title: 'Scope and the complete set of statements',
      subsections: [
        {
          id: '1.1.1',
          title: 'What IAS 1 requires',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 1 sets out how general purpose financial statements are presented. Its aim is to make sure that financial statements are comparable between companies and between periods. It does not tell a company which items to recognise or how to measure them; the other IFRS standards do that.',
            },
            {
              kind: 'list',
              items: [
                'A complete set of financial statements includes a statement of financial position, a statement of profit or loss and other comprehensive income, a statement of changes in equity, a statement of cash flows and the notes.',
                'A statement of financial position is required at the start of the earliest comparative period when the company has applied an accounting policy retrospectively, restated items or reclassified items.',
                'Comparative information must be given for the previous period for all amounts reported, unless a standard allows or requires otherwise.',
              ],
            },
          ],
        },
        {
          id: '1.1.2',
          title: 'Fair presentation and going concern',
          blocks: [
            {
              kind: 'p',
              text: 'Fair presentation means that the financial statements faithfully represent the effects of transactions and other events. Reporting under IFRS, with the additional disclosures where needed, is presumed to give a fair presentation. Departure is allowed in rare cases, but the company must disclose the reason, the effect and the treatment it chose.',
            },
            {
              kind: 'list',
              items: [
                'Financial statements are normally prepared on the going concern basis. If the company is not a going concern, the basis must be changed and the reason disclosed.',
                'The accrual basis of accounting is used: items are recognised when they occur, not when cash moves.',
                'Materiality matters: each material class of similar items is presented separately, and immaterial items are combined.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '1.2',
      title: 'General features and structure',
      subsections: [
        {
          id: '1.2.1',
          title: 'Offsetting, frequency and consistency',
          blocks: [
            {
              kind: 'p',
              text: 'Items must not be offset unless a standard requires or permits it. Measuring the net effect of a group of similar transactions is not the same as offsetting. Reporting frequency must be at least once a year, and each material class is presented separately.',
            },
            {
              kind: 'list',
              items: [
                'Assets and liabilities, income and expenses are not offset unless the net amount reflects the substance of the transaction, such as expected credit losses against gross trade receivables.',
                'The presentation and classification of items must be kept from one period to the next unless a change is allowed by a standard or gives more reliable and relevant information.',
              ],
            },
          ],
        },
        {
          id: '1.2.2',
          title: 'Identification and reporting period',
          blocks: [
            {
              kind: 'p',
              text: 'The financial statements must be clearly identified and separated from other information in the same annual report. The reporting entity name, whether the statements are of a single company or a group, the reporting date or period, the presentation currency and the level of rounding must all be shown.',
            },
            {
              kind: 'tip',
              text: 'In the exam, check the level of rounding and the currency given in the question before you start. A correct number in the wrong units still loses marks.',
            },
          ],
        },
      ],
    },
    {
      id: '1.3',
      title: 'Statement of financial position',
      subsections: [
        {
          id: '1.3.1',
          title: 'Current and non-current distinction',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 1 requires the statement of financial position to show current and non-current assets and liabilities separately, unless a liquidity presentation is more relevant. An asset is current when the company expects to realise it, or intends to sell or consume it, within the normal operating cycle, or it is held mainly for trading, or it is expected to be realised within twelve months after the reporting date, or it is cash or a cash equivalent.',
            },
            {
              kind: 'list',
              items: [
                'A liability is current when the company expects to settle it in the normal operating cycle, or holds it mainly for trading, or it is due within twelve months after the reporting date, or the company cannot defer settlement for at least twelve months.',
                'Trade receivables and inventories are normally current even if they are not collected or sold within twelve months, because they sit inside the operating cycle.',
                'A loan is non-current when the company has the right at the reporting date to defer payment for at least twelve months, for example under a refinancing agreement completed before the reporting date.',
              ],
            },
          ],
        },
        {
          id: '1.3.2',
          title: 'Minimum line items',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 1 lists the minimum line items that must appear on the face of the statement of financial position. Further sub-classifications are given in the statement or in the notes.',
            },
            {
              kind: 'table',
              headers: ['Class', 'Minimum items'],
              rows: [
                ['Assets', 'Property, plant and equipment; right-of-use assets; investment property; intangible assets; financial assets; investments in associates; inventories; trade receivables; cash and cash equivalents'],
                ['Equity', 'Issued capital; share premium and other reserves; retained earnings; non-controlling interests'],
                ['Liabilities', 'Trade payables; provisions; financial liabilities; current and deferred tax liabilities'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: '1.4',
      title: 'Statement of profit or loss and other comprehensive income',
      subsections: [
        {
          id: '1.4.1',
          title: 'Two ways to present expenses',
          blocks: [
            {
              kind: 'p',
              text: 'The statement of profit or loss shows income and expenses. Expenses may be analysed by nature, such as raw materials and employee costs, or by function, such as cost of sales and distribution costs. The function format must then disclose depreciation, amortisation and employee benefit expense in the notes.',
            },
            {
              kind: 'list',
              items: [
                'The statement must include revenue, finance costs, tax expense, profit or loss from continuing operations, and the share of profit of associates and joint ventures using the equity method.',
                'A company may show additional items, headings and subtotals when they are relevant to understanding performance.',
                'Items of income and expense are not offset unless a standard requires it.',
              ],
            },
          ],
        },
        {
          id: '1.4.2',
          title: 'Items of other comprehensive income',
          blocks: [
            {
              kind: 'p',
              text: 'Other comprehensive income (OCI) contains items of income and expense that are not recognised in profit or loss, as required or allowed by other standards. IAS 1 requires items to be grouped into those that may later be reclassified to profit or loss and those that will not be reclassified.',
            },
            {
              kind: 'list',
              items: [
                'Items that will not be reclassified to profit or loss include revaluation gains on property, plant and equipment and remeasurements of defined benefit pension schemes.',
                'Items that may be reclassified later include exchange differences on translating a foreign operation and gains or losses on debt investments measured at fair value through other comprehensive income.',
                'Income tax related to each OCI item is shown with the item or in the notes.',
              ],
            },
            {
              kind: 'tip',
              text: 'Remember that OCI is part of total comprehensive income, so it affects equity. It does not affect profit or loss and therefore not basic EPS.',
            },
          ],
        },
      ],
    },
    {
      id: '1.5',
      title: 'Statement of changes in equity and the notes',
      subsections: [
        {
          id: '1.5.1',
          title: 'Statement of changes in equity',
          blocks: [
            {
              kind: 'p',
              text: 'The statement of changes in equity reconciles the carrying amount at the start of the period to the carrying amount at the end for each component of equity. It shows total comprehensive income, owner transactions such as dividends and share issues, and any changes in accounting policy or corrections of errors.',
            },
            {
              kind: 'list',
              items: [
                'Profit or loss for the period is shown separately from the other comprehensive income for the period.',
                'For each component of equity, the effects of retrospective changes and restatements are shown.',
                'Dividends to owners are shown as distributions, with the dividend per share disclosed either on the face or in the notes.',
              ],
            },
          ],
        },
        {
          id: '1.5.2',
          title: 'Notes and accounting policies',
          blocks: [
            {
              kind: 'p',
              text: 'The notes give information about the basis of preparation, the accounting policies used, supporting detail for the amounts on the face of the statements, and other disclosures required by IFRS. The order usually follows the statements, but a company may change the order if the information is clearer.',
            },
            {
              kind: 'list',
              items: [
                'The statement of compliance with IFRS must be disclosed, together with a summary of significant accounting policies.',
                'Sources of estimation uncertainty and judgements that have a significant effect on the amounts must be disclosed.',
                'The notes must show the amount of dividends proposed but not recognised as a liability at the reporting date, and the related amount per share.',
              ],
            },
          ],
        },
      ],
    },
  ],
};
