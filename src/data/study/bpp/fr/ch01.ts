import type { StudyChapter } from '../../types';

export const bppFrChapter01: StudyChapter = {
  number: 1,
  title: 'The regulatory and conceptual framework',
  practiceTopicId: null,
  sections: [
    {
      id: '1.1',
      title: 'Regulatory framework of financial reporting',
      subsections: [
        {
          id: '1.1.1',
          title: 'Purpose of financial reporting',
          blocks: [
            {
              kind: 'p',
              text: 'Financial reporting provides information about the financial position, performance and changes in financial position of an entity that is useful to a wide range of users in making economic decisions.',
            },
            {
              kind: 'list',
              items: [
                'Investors need information to decide whether to buy, hold or sell investments.',
                'Lenders need information to determine whether loans will be repaid.',
                'Other users include employees, customers, suppliers, governments and the public.',
              ],
            },
          ],
        },
        {
          id: '1.1.2',
          title: 'International accounting standards',
          blocks: [
            {
              kind: 'p',
              text: 'The International Accounting Standards Board (IASB) develops and issues IFRS Accounting Standards. The IFRS Foundation oversees the IASB and the IFRS Interpretations Committee.',
            },
            {
              kind: 'list',
              items: [
                'IFRS Standards are developed in the public interest and bring transparency, accountability and efficiency to financial markets.',
                'The due process includes public consultation and exposure drafts before a standard is issued.',
                'More than 140 jurisdictions require or permit the use of IFRS Standards.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '1.2',
      title: 'The Conceptual Framework',
      subsections: [
        {
          id: '1.2.1',
          title: 'Objective and qualitative characteristics',
          blocks: [
            {
              kind: 'p',
              text: 'The Conceptual Framework for Financial Reporting sets out the concepts that underlie the preparation and presentation of financial statements for external users.',
            },
            {
              kind: 'list',
              items: [
                                'Fundamental qualitative characteristics: relevance and faithful representation.',
                                'Enhancing qualitative characteristics: comparability, verifiability, timeliness and understandability.',
                                'Constraints: materiality and cost.',
                              ],
            },
          ],
        },
        {
          id: '1.2.2',
          title: 'Elements of financial statements',
          blocks: [
            {
              kind: 'p',
              text: 'The five elements of financial statements are assets, liabilities, equity, income and expenses. Each element is defined by its essential characteristics.',
            },
            {
              kind: 'table',
              headers: ['Element', 'Definition'],
              rows: [
                ['Asset', 'A present economic resource controlled by the entity as a result of past events.'],
                ['Liability', 'A present obligation of the entity to transfer an economic resource as a result of past events.'],
                ['Equity', 'The residual interest in the assets of the entity after deducting all its liabilities.'],
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter02: StudyChapter = {
  number: 2,
  title: 'Double-entry bookkeeping and trial balance',
  practiceTopicId: null,
  sections: [
    {
      id: '2.1',
      title: 'Books of prime entry and ledgers',
      subsections: [
        {
          id: '2.1.1',
          title: 'Double-entry system',
          blocks: [
            {
              kind: 'p',
              text: 'Every financial transaction affects at least two accounts, with equal debit and credit entries. The accounting equation Assets = Liabilities + Equity must always remain in balance.',
            },
            {
              kind: 'list',
              items: [
                'Debits increase assets and expenses; credits increase liabilities, equity and income.',
                'The general ledger contains all accounts used by the business.',
                'Books of prime entry record transactions before they are posted to the ledger.',
              ],
            },
          ],
        },
        {
          id: '2.1.2',
          title: 'Trial balance',
          blocks: [
            {
              kind: 'p',
              text: 'A trial balance lists all ledger account balances at a point in time, with debit balances in one column and credit balances in another. The totals must agree.',
            },
            {
              kind: 'tip',
              text: 'A trial balance that agrees does not guarantee the accounts are free from errors. Errors such as omission, commission, principle and compensating errors may not be revealed.',
            },
          ],
        },
      ],
    },
  ],
};

export const bppFrChapter03: StudyChapter = {
  number: 3,
  title: 'Financial statements preparation',
  practiceTopicId: null,
  sections: [
    {
      id: '3.1',
      title: 'Statement of profit or loss',
      subsections: [
        {
          id: '3.1.1',
          title: 'Structure and format',
          blocks: [
            {
              kind: 'p',
              text: 'The statement of profit or loss shows the financial performance of an entity over a period. It may be presented as a single statement or as two statements: profit or loss, and other comprehensive income.',
            },
            {
              kind: 'list',
              items: [
                'Revenue less cost of sales gives gross profit.',
                'Gross profit less operating expenses gives operating profit.',
                'Profit or loss for the period is shown after tax.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '3.2',
      title: 'Statement of financial position',
      subsections: [
        {
          id: '3.2.1',
          title: 'Assets and liabilities classification',
          blocks: [
            {
              kind: 'p',
              text: 'The statement of financial position shows the financial position of an entity at the end of a reporting period. Assets and liabilities are classified as current or non-current.',
            },
            {
              kind: 'table',
              headers: ['Current assets', 'Non-current assets'],
              rows: [
                ['Inventories, trade receivables, cash', 'Property, plant and equipment, intangible assets'],
                ['Short-term investments', 'Investments in subsidiaries and associates'],
              ],
            },
          ],
        },
      ],
    },
  ],
};
