import type { StudyChapter } from '../../types';

export const kaplanFrChapter01: StudyChapter = {
  number: 1,
  title: 'The regulatory framework',
  practiceTopicId: null,
  sections: [
    {
      id: '1.1',
      title: 'The need for a regulatory framework',
      subsections: [
        {
          id: '1.1.1',
          title: 'Why regulation is needed',
          blocks: [
            {
              kind: 'p',
              text: 'Financial reporting regulation exists to ensure that financial statements are prepared consistently, comparably, and transparently. Without regulation, companies could present information in ways that mislead users.',
            },
            {
              kind: 'list',
              items: [
                'Users of financial statements include investors, lenders, employees, customers, suppliers, governments and the public.',
                'Information asymmetry exists between management and external users; regulation reduces this gap.',
                'Regulation promotes accountability and helps capital markets function efficiently.',
              ],
            },
          ],
        },
        {
          id: '1.1.2',
          title: 'The conceptual framework',
          blocks: [
            {
              kind: 'p',
              text: "The IASB Conceptual Framework underpins IFRS Accounting Standards. It sets out the objective of financial reporting, the qualitative characteristics of useful financial information, and the elements of financial statements.",
            },
            {
              kind: 'list',
              items: [
                'Objective: provide financial information about the reporting entity that is useful to existing and potential investors, lenders and other creditors.',
                'Qualitative characteristics: relevance, faithful representation, comparability, verifiability, timeliness and understandability.',
                'Elements: assets, liabilities, equity, income and expenses.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '1.2',
      title: 'IFRS and national standards',
      subsections: [
        {
          id: '1.2.1',
          title: 'IFRS Accounting Standards',
          blocks: [
            {
              kind: 'p',
              text: "IFRS Accounting Standards are issued by the International Accounting Standards Board (IASB). They are required for listed companies in many jurisdictions, including the UK for groups whose securities trade on a regulated market.",
            },
            {
              kind: 'list',
              items: [
                'IFRS Standards include IFRSs, IASs, IFRIC interpretations and SIC interpretations.',
                'The IASB is funded through the IFRS Foundation and is independent of national standard setters.',
                'IFRS for SMEs is a separate standard for small and medium-sized entities.',
              ],
            },
          ],
        },
        {
          id: '1.2.2',
          title: 'UK GAAP and FRS 102',
          blocks: [
            {
              kind: 'p',
              text: 'UK companies not required to use IFRS may apply UK GAAP, principally FRS 102 The Financial Reporting Standard applicable in the UK and Republic of Ireland.',
            },
            {
              kind: 'tip',
              text: 'In the exam, always check whether the question requires IFRS or UK GAAP treatment, as recognition and measurement rules can differ.',
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter02: StudyChapter = {
  number: 2,
  title: 'Presentation of financial statements',
  practiceTopicId: null,
  sections: [
    {
      id: '2.1',
      title: 'IAS 1 presentation requirements',
      subsections: [
        {
          id: '2.1.1',
          title: 'Objective of financial statements',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 1 Presentation of Financial Statements sets out the overall requirements for the presentation of financial statements, guidance on their structure and minimum requirements for their content.',
            },
            {
              kind: 'list',
              items: [
                'A complete set of financial statements comprises a statement of financial position, a statement of profit or loss and other comprehensive income, a statement of changes in equity, a statement of cash flows and notes.',
                'Comparative information must be presented for the previous period.',
                'Financial statements must be presented at least annually.',
              ],
            },
          ],
        },
        {
          id: '2.1.2',
          title: 'Going concern',
          blocks: [
            {
              kind: 'p',
              text: 'Management must assess the entity\'s ability to continue as a going concern when preparing financial statements. If material uncertainty exists, it must be disclosed.',
            },
            {
              kind: 'list',
              items: [
                'Going concern assessment covers at least twelve months from the reporting date.',
                'If management determines liquidation is necessary or no realistic alternative exists, the going concern basis is not appropriate.',
                'Disclosure of material uncertainties must be made in the notes.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '2.2',
      title: 'Statement of financial position and profit or loss',
      subsections: [
        {
          id: '2.2.1',
          title: 'Current versus non-current',
          blocks: [
            {
              kind: 'p',
              text: 'An entity shall present current and non-current assets, and current and non-current liabilities, as separate classifications in its statement of financial position except when a liquidity presentation provides more relevant information.',
            },
            {
              kind: 'table',
              headers: ['Current', 'Non-current'],
              rows: [
                ['Cash and cash equivalents', 'Property, plant and equipment'],
                ['Trade receivables due within one year', 'Intangible assets'],
                ['Short-term provisions', 'Long-term borrowings'],
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const kaplanFrChapter03: StudyChapter = {
  number: 3,
  title: 'Revenue recognition',
  practiceTopicId: null,
  sections: [
    {
      id: '3.1',
      title: 'IFRS 15 revenue from contracts',
      subsections: [
        {
          id: '3.1.1',
          title: 'The five-step model',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 15 Revenue from Contracts with Customers establishes a five-step model for recognising revenue: identify the contract, identify performance obligations, determine the transaction price, allocate the price to performance obligations, and recognise revenue as obligations are satisfied.',
            },
            {
              kind: 'list',
              items: [
                'Step 1: Identify the contract with a customer.',
                'Step 2: Identify the performance obligations in the contract.',
                'Step 3: Determine the transaction price.',
                'Step 4: Allocate the transaction price to performance obligations.',
                'Step 5: Recognise revenue when (or as) the entity satisfies a performance obligation.',
              ],
            },
          ],
        },
        {
          id: '3.1.2',
          title: 'Over time versus point in time',
          blocks: [
            {
              kind: 'p',
              text: 'Revenue is recognised over time when the customer simultaneously receives and consumes the benefits, the entity\'s performance creates or enhances an asset controlled by the customer, or the performance does not create an asset with an alternative use and the entity has an enforceable right to payment.',
            },
            {
              kind: 'tip',
              text: 'When none of the over-time criteria are met, revenue is recognised at a point in time, typically when control transfers to the customer.',
            },
          ],
        },
      ],
    },
  ],
};
