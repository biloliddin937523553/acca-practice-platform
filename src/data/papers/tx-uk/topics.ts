import type { Topic } from '@/types';

const paperId = 'TX-UK';

/**
 * ACCA TX-UK syllabus areas A to F.
 * Each main topic is a syllabus area and each chapter is a numbered sub-topic.
 * Area G (employability and technology skills) is exam technique, so it is not a
 * practice topic.
 */
export const txUkTopics: Topic[] = [
  {
    id: 'tx-a-system',
    paperId,
    area: 'A',
    title: 'A. The UK tax system and its administration',
    shortTitle: 'UK tax system',
    description:
      'The purpose of taxation, sources of revenue law, self-assessment, time limits, compliance checks, appeals and penalties.',
    accent: '#0f766e',
    chapters: [
      { id: 'A1', title: 'The function and purpose of taxation' },
      { id: 'A2', title: 'Sources of revenue law and practice (HMRC, avoidance and evasion, ethics, double taxation agreements)' },
      { id: 'A3', title: 'Self-assessment and the making of returns' },
      { id: 'A4', title: 'Time limits for submission, claims and payment, including payments on account' },
      { id: 'A5', title: 'Compliance checks, appeals and disputes' },
      { id: 'A6', title: 'Penalties for non-compliance' },
    ],
  },
  {
    id: 'tx-b-income-tax',
    paperId,
    area: 'B',
    title: 'B. Income tax and NIC liabilities',
    shortTitle: 'Income tax & NIC',
    description:
      'Residence, employment income and benefits, self-employment and capital allowances, property and investment income, the income tax computation, NIC and reliefs.',
    accent: '#b45309',
    chapters: [
      { id: 'B1', title: 'The scope of income tax (residence)' },
      { id: 'B2', title: 'Income from employment' },
      { id: 'B3', title: 'Income from self-employment (basis period rules, capital allowances)' },
      { id: 'B4', title: 'Property and investment income' },
      { id: 'B5', title: 'The comprehensive computation of taxable income and income tax liability' },
      { id: 'B6', title: 'National insurance contributions for employed and self-employed persons (Class 2 NIC excluded)' },
      { id: 'B7', title: 'Exemptions and reliefs to defer or minimise income tax' },
    ],
  },
  {
    id: 'tx-c-cgt',
    paperId,
    area: 'C',
    title: 'C. Chargeable gains for individuals',
    shortTitle: 'Chargeable gains',
    description:
      'Scope and exempt assets, computing gains and losses, chattels, wasting assets, private residences, shares and securities, CGT rates and reliefs.',
    accent: '#1d4ed8',
    chapters: [
      { id: 'C1', title: 'Scope and exempt assets' },
      { id: 'C2', title: 'Basic principles of computing gains and losses' },
      { id: 'C3', title: 'Disposals of movable and immovable property (chattels, wasting assets, private residence)' },
      { id: 'C4', title: 'Disposals of shares and securities' },
      { id: 'C5', title: 'Computation of capital gains tax' },
      { id: 'C6', title: 'Reliefs (rollover, gift holdover) and basic CGT planning' },
    ],
  },
  {
    id: 'tx-d-iht',
    paperId,
    area: 'D',
    title: 'D. Inheritance tax',
    shortTitle: 'Inheritance tax',
    description:
      'Transfers of value, chargeable lifetime transfers and death, exemptions and reliefs, and payment of inheritance tax.',
    accent: '#7c3aed',
    chapters: [
      { id: 'D1', title: 'Basic principles of transfers of value' },
      { id: 'D2', title: 'Liabilities on chargeable lifetime transfers and on death' },
      { id: 'D3', title: 'Exemptions in deferring and minimising IHT' },
      { id: 'D4', title: 'Payment of inheritance tax' },
    ],
  },
  {
    id: 'tx-e-corporation-tax',
    paperId,
    area: 'E',
    title: 'E. Corporation tax liabilities',
    shortTitle: 'Corporation tax',
    description:
      'Scope, taxable total profits and capital allowances, chargeable gains, the corporation tax computation, groups and reliefs.',
    accent: '#be123c',
    chapters: [
      { id: 'E1', title: 'Scope of corporation tax' },
      { id: 'E2', title: 'Taxable total profits (including capital allowances)' },
      { id: 'E3', title: 'Chargeable gains for companies' },
      { id: 'E4', title: 'Comprehensive computation of corporation tax liability' },
      { id: 'E5', title: 'Groups of companies' },
      { id: 'E6', title: 'Exemptions and reliefs in deferring or minimising corporation tax' },
    ],
  },
  {
    id: 'tx-f-vat',
    paperId,
    area: 'F',
    title: 'F. Value added tax',
    shortTitle: 'VAT',
    description:
      'Registration requirements, computation of VAT liabilities and special schemes.',
    accent: '#475569',
    chapters: [
      { id: 'F1', title: 'VAT registration requirements' },
      { id: 'F2', title: 'Computation of VAT liabilities' },
      { id: 'F3', title: 'Special schemes' },
    ],
  },
];
