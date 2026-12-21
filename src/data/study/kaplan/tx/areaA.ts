import type { StudyChapter } from '../../types';

export const kaplanTxAreaA: StudyChapter[] = [
  {
    number: 1,
    code: 'A1',
    title: 'The UK tax system and its administration',
    practiceTopicId: null,
    sections: [
      {
        id: 'A1.1',
        title: 'Overall function and purpose of taxation',
        subsections: [
          {
            id: 'A1.1.1',
            title: 'Functions of tax in an economy',
            blocks: [
              {
                kind: 'p',
                text: 'Taxation is the means by which governments raise revenue to finance public expenditure. Taxes may also be used to manage the economy, redistribute income and wealth, and influence behaviour.',
              },
              {
                kind: 'list',
                items: [
                  'Fiscal function: raising revenue for public spending on health, education, defence and infrastructure.',
                  'Economic function: managing aggregate demand, inflation and economic growth.',
                  'Social function: redistributing income and wealth through progressive taxes and welfare spending.',
                ],
              },
            ],
          },
          {
            id: 'A1.1.2',
            title: 'Direct and indirect taxes',
            blocks: [
              {
                kind: 'p',
                text: 'Direct taxes are levied on income, profits and gains and are borne by the person on whom they are imposed. Indirect taxes are levied on expenditure and may be passed on in prices.',
              },
              {
                kind: 'table',
              headers: ['Direct taxes', 'Indirect taxes'],
              rows: [
                ['Income tax', 'Value Added Tax (VAT)'],
                ['Corporation tax', 'Excise duties'],
                ['Capital gains tax', 'Customs duties'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'A1.2',
        title: 'The UK tax system',
        subsections: [
          {
            id: 'A1.2.1',
            title: 'Main features of the UK tax system',
            blocks: [
              {
                kind: 'p',
                text: "The UK tax system is administered by HM Revenue and Customs (HMRC). Taxes are set by Parliament through Finance Acts and are collected by HMRC under self-assessment, PAYE and other collection systems.",
              },
              {
                kind: 'list',
                items: [
                  'The tax year runs from 6 April to 5 April for income tax and capital gains tax.',
                  'The financial year runs from 1 April to 31 March for corporation tax.',
                  'Self-assessment requires taxpayers to file returns and pay tax without a formal assessment by HMRC.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 2,
    code: 'A2',
    title: 'The UK tax system: administration',
    practiceTopicId: null,
    sections: [
      {
        id: 'A2.1',
        title: 'Self-assessment and PAYE',
        subsections: [
          {
            id: 'A2.1.1',
            title: 'Self-assessment system',
            blocks: [
              {
                kind: 'p',
                text: 'Under self-assessment, taxpayers are responsible for calculating their own tax liability, filing tax returns and paying tax by the due dates. HMRC may open an enquiry into a return.',
              },
              {
                kind: 'list',
                items: [
                  'Tax returns must be filed online by 31 January following the end of the tax year.',
                  'Balancing payments are due by 31 January, with payments on account due on 31 January and 31 July.',
                  'Interest and penalties apply for late filing and late payment.',
                ],
              },
            ],
          },
          {
            id: 'A2.1.2',
            title: 'PAYE and NIC',
            blocks: [
              {
                kind: 'p',
                text: 'Pay As You Earn (PAYE) is the system by which income tax and employee National Insurance contributions are deducted from employment earnings by the employer.',
              },
              {
                kind: 'tip',
                text: 'Employers operate PAYE and report earnings and deductions to HMRC in real time through Real Time Information (RTI).',
              },
            ],
          },
        ],
      },
    ],
  },
];
