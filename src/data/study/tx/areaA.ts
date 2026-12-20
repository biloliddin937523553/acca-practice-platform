import type { StudyChapter } from '../types';

/** TX-UK Area A: The UK tax system and its administration. */
export const txAreaA: StudyChapter[] = [
  {
    number: 1,
    code: 'A1',
    title: 'The function and purpose of taxation',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A1.1',
        title: 'Why governments tax',
        subsections: [
          {
            id: 'A1.1.1',
            title: 'Functions of taxation',
            blocks: [
              {
                kind: 'p',
                text: 'Taxes raise money for public spending such as health, education, defence and roads. They are also used to change behaviour, for example by taxing tobacco and sugar, and to redistribute income through the welfare system.',
              },
              {
                kind: 'list',
                items: [
                  'Direct taxes are paid on income, profits and gains, for example income tax, corporation tax and capital gains tax. The burden falls on the person who earns the income or makes the gain.',
                  'Indirect taxes are charged on spending, for example VAT and excise duties. The seller collects the tax and passes it to HMRC.',
                  'Tax is also used to encourage saving and investment, through reliefs such as pensions relief and capital allowances.',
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
            title: 'Main UK taxes covered in TX-UK',
            blocks: [
              {
                kind: 'p',
                text: 'TX-UK covers income tax, national insurance contributions, capital gains tax for individuals, inheritance tax, corporation tax and VAT. Each tax has its own rules on who pays, how the amount is calculated and when it must be paid.',
              },
              {
                kind: 'list',
                items: [
                  'Income tax and capital gains tax are annual taxes set by the Finance Act for the tax year, which runs from 6 April to 5 April.',
                  'Corporation tax is set for financial years running from 1 April to 31 March.',
                  'Inheritance tax is charged on transfers of value made during life and on death.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'A1.3',
        title: 'Tax principles in the exam',
        subsections: [
          {
            id: 'A1.3.1',
            title: 'Certainty, efficiency and fairness',
            blocks: [
              {
                kind: 'p',
                text: 'Tax policy is judged on principles such as certainty (taxpayers can plan ahead), efficiency (the tax causes little distortion and is cheap to collect), equity (people in similar positions pay similar tax) and flexibility (the system can respond to economic change).',
              },
              {
                kind: 'list',
                items: [
                  'In a written question, link the principle to the specific tax and the effect on the taxpayer or the economy.',
                  'The examinable documents for the exam sitting give the rates and allowances you must use. They are not always the same as the current tax year.',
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
    title: 'Sources of revenue law and practice',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A2.1',
        title: 'Sources of revenue law',
        subsections: [
          {
            id: 'A2.1.1',
            title: 'Statute, case law and practice',
            blocks: [
              {
                kind: 'p',
                text: 'Revenue law comes from Acts of Parliament, mainly the annual Finance Acts, and from court decisions that interpret the law. HMRC also publishes guidance and statements of practice, which show how it applies the law but do not have the force of statute.',
              },
              {
                kind: 'list',
                items: [
                  'When a statute is unclear, a court decision becomes part of the law. The doctrine of precedent means lower courts follow higher courts.',
                  'HMRC manuals and helpsheets explain HMRC\'s view. They are useful guidance but are not law.',
                  'Taxpayers can apply to HMRC for advance clearance in some situations, for example on share buy-backs.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'A2.2',
        title: 'HMRC, evasion and avoidance',
        subsections: [
          {
            id: 'A2.2.1',
            title: 'Avoidance and evasion',
            blocks: [
              {
                kind: 'p',
                text: 'Tax evasion is illegal: it involves deliberately hiding income, inflating expenses or giving false information. Tax avoidance uses the tax rules in a legal way to reduce tax, but aggressive avoidance may be challenged by HMRC under the general anti-abuse rule.',
              },
              {
                kind: 'list',
                items: [
                  'Tax planning is arranging affairs within the law to reduce tax. It is acceptable when it follows the intention of the legislation.',
                  'The disclosure of tax avoidance schemes rules require promoters and users to tell HMRC about certain arrangements.',
                  'Penalties for evasion are much higher than for honest mistakes, and deliberate behaviour can lead to prosecution.',
                ],
              },
            ],
          },
          {
            id: 'A2.2.2',
          title: 'Ethics and the tax adviser',
          blocks: [
            {
              kind: 'p',
              text: 'A tax adviser must be honest, objective, competent and confidential. The adviser should not help a client to evade tax, and should explain the risks of an aggressive planning scheme before the client uses it.',
            },
            {
              kind: 'list',
              items: [
                'If a client insists on a false tax return, the adviser should withdraw from the engagement.',
                'Advice should be based on the law and HMRC practice, not only on what the client wants to hear.',
                'Confidentiality does not prevent the adviser from refusing to act where the client is dishonest.',
              ],
            },
          ],
          },
        ],
      },
      {
        id: 'A2.3',
        title: 'Double taxation agreements',
        subsections: [
          {
            id: 'A2.3.1',
            title: 'How double tax relief works',
            blocks: [
              {
                kind: 'p',
                text: 'A double taxation agreement between two countries allocates the right to tax income and gains and gives relief where both countries tax the same amount. The UK has a wide network of agreements. Where no agreement exists, unilateral relief may be available.',
              },
              {
                kind: 'list',
                items: [
                  'Relief is usually given as a credit for foreign tax against UK tax on the same income, limited to the UK tax on that income.',
                  'For income tax, double tax relief reduces the tax liability; for corporation tax it reduces the corporation tax on the income.',
                  'Treaty provisions also cover permanent establishments, withholding taxes on interest and royalties, and exchange of information.',
                ],
              },
              {
                kind: 'tip',
                text: 'Double tax relief cannot reduce UK tax below zero. If foreign tax is higher than the UK tax on the income, the excess is not refunded.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 3,
    code: 'A3',
    title: 'Self-assessment and the making of returns',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A3.1',
        title: 'Who must complete a return',
        subsections: [
          {
            id: 'A3.1.1',
            title: 'Self-assessment returns',
            blocks: [
              {
                kind: 'p',
                text: 'Self-assessment means the taxpayer calculates the tax due and reports it to HMRC on a tax return. An individual must file a return if HMRC has issued a notice to file, for example because the person is self-employed, has untaxed income or has tax to pay through self-assessment.',
              },
              {
                kind: 'list',
                items: [
                  'HMRC may also withdraw a notice to file. Taxpayers who do not receive a notice can file a return to claim a repayment or pay voluntary Class 2 NIC.',
                  'The return covers income, gains, reliefs and payments on account. Supporting records must be kept for the time limits set by HMRC.',
                  'Married couples and civil partners can transfer 10% of the personal allowance under the marriage allowance where one partner is a basic rate taxpayer.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'A3.2',
        title: 'Filing dates and records',
        subsections: [
          {
            id: 'A3.2.1',
            title: 'Return deadlines',
            blocks: [
              {
                kind: 'p',
                text: 'A paper return for the tax year ended 5 April must be filed by 31 October after the end of the tax year. An online return must be filed by 31 January following the end of the tax year.',
              },
              {
                kind: 'list',
                items: [
                  'The taxpayer is responsible for the accuracy of the return, even if an agent prepares it.',
                  'A return can be amended within 12 months of the filing deadline.',
                  'Records generally must be kept for at least five years after the 31 January filing deadline, and longer for capital gains and property income.',
                ],
              },
              {
                kind: 'tip',
                text: 'The filing date and the payment date are different. The final balancing payment is due on 31 January after the end of the tax year, the same day as the online filing deadline.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 4,
    code: 'A4',
    title: 'Time limits for submission, claims and payment, including payments on account',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A4.1',
        title: 'Payments on account',
        subsections: [
          {
            id: 'A4.1.1',
            title: 'When payments on account are due',
            blocks: [
              {
                kind: 'p',
                text: 'Payments on account are advance payments of income tax and Class 4 NIC for the next tax year. They are required when the tax liability for the previous year is more than £1,000 and less than 80% of the tax was deducted at source.',
              },
              {
                kind: 'list',
                items: [
                  'Each payment is half of the previous year\'s tax liability (after deducting tax at source), ignoring capital gains tax.',
                  'The first payment on account is due on 31 January during the tax year, and the second on 31 July after the end of the tax year.',
                  'A taxpayer can claim to reduce payments on account if the income is expected to fall. A claim can be made at any time up to 31 January following the end of the tax year.',
                ],
              },
              {
                kind: 'example',
                text: 'For 2025/26 a taxpayer had income tax of £6,000 and Class 4 NIC of £1,400, with no tax deducted at source. Payments on account for 2026/27 are (£7,400 ÷ 2) = £3,700 on 31 January 2027 and £3,700 on 31 July 2027.',
              },
            ],
          },
        ],
      },
      {
        id: 'A4.2',
        title: 'Payment dates and claims',
        subsections: [
          {
            id: 'A4.2.1',
            title: 'Balancing payment and repayment claims',
            blocks: [
              {
                kind: 'p',
                text: 'The final balancing payment for a tax year is due on 31 January after the end of the tax year. Capital gains tax is included in the balancing payment and is not paid through payments on account.',
              },
              {
                kind: 'list',
                items: [
                  'A repayment claim for a tax year can be made within four years after the end of the tax year.',
                  'A claim to carry back a trading loss is subject to shorter time limits, generally 12 months after the 31 January filing deadline for the loss year.',
                  'Late payment interest is charged from the due date until the tax is paid.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 5,
    code: 'A5',
    title: 'Compliance checks, appeals and disputes',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A5.1',
        title: 'Compliance checks',
        subsections: [
          {
            id: 'A5.1.1',
            title: 'How HMRC checks a return',
            blocks: [
              {
                kind: 'p',
                text: 'HMRC carries out compliance checks to make sure that tax returns are correct and that tax is paid. A check can be a simple request for information or a full enquiry into a return.',
              },
              {
                kind: 'list',
                items: [
                  'HMRC normally gives written notice before opening a check and states what it will cover.',
                  'Some checks can be made without notice, for example where the information is needed quickly or there is a risk of records being lost.',
                  'The taxpayer can ask for a review of the check, and HMRC must give the taxpayer a copy of the information used to reach a decision.',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'A5.2',
        title: 'Appeals and dispute resolution',
        subsections: [
          {
            id: 'A5.2.1',
            title: 'Reviews and tribunal appeals',
            blocks: [
              {
                kind: 'p',
                text: 'A taxpayer who disagrees with an HMRC decision can ask for an internal review or appeal directly to the First-tier Tribunal (Tax Chamber). A review is carried out by an HMRC officer who was not involved in the original decision.',
              },
              {
                kind: 'list',
                items: [
                  'An appeal must be made in writing within 30 days of the date of the HMRC decision, stating the grounds.',
                  'If the taxpayer requests a review, HMRC must send the review conclusion within 45 days, after which the taxpayer can appeal to the tribunal within 30 days.',
                  'The tribunal can confirm, vary or cancel the decision. Appeals can also be made to the Upper Tribunal on a point of law.',
                ],
              },
              {
                kind: 'tip',
                text: 'If an appeal is about a penalty, HMRC must give the taxpayer a review unless the taxpayer prefers to go straight to the tribunal.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    number: 6,
    code: 'A6',
    title: 'Penalties for non-compliance',
    practiceTopicId: 'tx-a-system',
    sections: [
      {
        id: 'A6.1',
        title: 'Late filing and late payment penalties',
        subsections: [
          {
            id: 'A6.1.1',
            title: 'Late filing penalties',
            blocks: [
              {
                kind: 'p',
                text: 'A penalty is charged if a tax return is filed late. The amount depends on how late the return is and, for longer delays, the tax due.',
              },
              {
                kind: 'list',
                items: [
                  'For an income tax return: £100 for the first day of lateness, a further £10 per day after three months (up to £900), the greater of £300 or 5% of the tax for filing over six months late, and the greater of £300 or 5% for filing over twelve months late.',
                  'A further penalty of up to 100% of the tax can be charged for delayed returns in certain cases.',
                  'For VAT, the late submission penalty is points-based: one point for each late return, with a £200 penalty once the points threshold is reached.',
                ],
              },
            ],
          },
          {
            id: 'A6.1.2',
          title: 'Late payment penalties and interest',
          blocks: [
            {
              kind: 'p',
              text: 'Late payment penalties for income tax are 5% of the tax unpaid after 30 days, a further 5% after six months and a further 5% after twelve months. Interest is also charged from the due date until payment.',
            },
            {
              kind: 'list',
              items: [
                'For VAT, late payment penalties depend on how long the payment is overdue: no penalty if the tax is paid within 15 days, 3% for days 16 to 30, 3% plus 10% per day after 30 days and a further 10% at day 31.',
                'A taxpayer can apply to HMRC to have a penalty cancelled if there is a reasonable excuse.',
              ],
            },
          ],
        },
        ],
      },
      {
        id: 'A6.2',
        title: 'Penalties for errors',
        subsections: [
          {
            id: 'A6.2.1',
            title: 'Inaccurate returns',
            blocks: [
              {
                kind: 'p',
                text: 'Where a return contains an inaccuracy, the penalty depends on the taxpayer\'s behaviour: reasonable care, careless, deliberate or deliberate and concealed. Penalties for offshore matters can be higher.',
              },
              {
                kind: 'table',
                headers: ['Behaviour', 'Maximum penalty', 'Reduced with disclosure'],
                rows: [
                  ['Reasonable care', 'No penalty', 'Not applicable'],
                  ['Careless', '30% of the potential lost revenue', 'Down to 0% for unprompted disclosure'],
                  ['Deliberate', '70%', 'Down to 20% for prompted disclosure'],
                  ['Deliberate and concealed', '100%', 'Down to 30% for unprompted disclosure'],
                ],
              },
              {
                kind: 'list',
                items: [
                  'Unprompted disclosure gives a larger reduction than prompted disclosure, because the taxpayer told HMRC first.',
                  'HMRC can assess a penalty for the inaccuracy and also charge interest on the tax paid late.',
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
