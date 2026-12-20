import type { StudyChapter } from '../types';

export const frChapter15: StudyChapter = {
  number: 15,
  title: 'IAS 37 and IAS 10',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '15.1',
      title: 'Provisions and contingencies (IAS 37)',
      subsections: [
        {
          id: '15.1.1',
          title: 'When to recognise a provision',
          blocks: [
            {
              kind: 'p',
              text: 'A provision is a liability of uncertain timing or amount. IAS 37 requires a provision to be recognised when the company has a present obligation (legal or constructive) as a result of a past event, it is probable that an outflow of resources will be needed to settle it, and a reliable estimate can be made of the amount.',
            },
            {
              kind: 'list',
              items: [
                'A legal obligation arises from a contract, law or other operation of law. A constructive obligation arises from past practice, published policies or a specific statement that the company will accept certain responsibilities.',
                'An obligating event is an event that creates a legal or constructive obligation and leaves the company with no realistic alternative but to settle it.',
                'A future operating loss is not a liability. The company must have an obligation at the reporting date.',
              ],
            },
          ],
        },
        {
          id: '15.1.2',
          title: 'Provisions, contingent liabilities and a key test',
          blocks: [
            {
              kind: 'p',
              text: 'A contingent liability is a possible obligation whose existence will be confirmed only by uncertain future events, or a present obligation that is not recognised because an outflow is not probable or the amount cannot be measured reliably. Contingent liabilities are not recognised; they are disclosed, unless the possibility of an outflow is remote.',
            },
            {
              kind: 'table',
              headers: ['Likelihood of outflow', 'Treatment'],
              rows: [
                ['Probable (more likely than not)', 'Recognise a provision if the amount can be estimated reliably'],
                ['Possible, but not probable', 'Do not recognise; disclose a contingent liability'],
                ['Remote', 'Do not recognise and do not disclose'],
              ],
            },
            {
              kind: 'tip',
              text: 'For a past event with a possible obligation, remember that a provision needs probability and a reliable estimate. If either is missing, disclose instead.',
            },
          ],
        },
      ],
    },
    {
      id: '15.2',
      title: 'Measuring provisions',
      subsections: [
        {
          id: '15.2.1',
          title: 'Best estimate, risks and the time value of money',
          blocks: [
            {
              kind: 'p',
              text: 'The amount recognised as a provision is the best estimate of the expenditure required to settle the present obligation at the reporting date. It is measured before tax and takes account of risks and uncertainties. Where the effect of the time value of money is material, the provision is discounted at a pretax rate.',
            },
            {
              kind: 'list',
              items: [
                'The unwinding of the discount is recognised as a finance cost in profit or loss.',
                'Expected reimbursements, for example under an insurance contract, are recognised as a separate asset only when recovery is virtually certain.',
                'Gains on the expected disposal of assets are not taken into account when measuring a provision.',
              ],
            },
            {
              kind: 'example',
              text: 'A company expects to pay $1,000,000 in three years to restore a site. At a discount rate of 8%, the present value is about $793,832. The provision is recognised at $793,832, and the unwinding of the discount is charged as a finance cost each year.',
            },
          ],
        },
        {
          id: '15.2.2',
          title: 'Onerous contracts and restructuring',
          blocks: [
            {
              kind: 'p',
              text: 'An onerous contract is a contract in which the unavoidable costs of meeting the obligations exceed the expected economic benefits. The present obligation under an onerous contract is recognised and measured at the lower of the cost of fulfilling the contract and any compensation or penalty from failing to fulfil it.',
            },
            {
              kind: 'list',
              items: [
                'A restructuring provision is recognised only when the company has a detailed formal plan and has raised a valid expectation in those affected that it will carry out the restructuring.',
                'Restructuring provisions include only the direct costs necessarily caused by the restructuring, such as termination payments and onerous lease costs. They exclude costs of retraining or relocating staff, marketing and investment in new systems.',
                'The provision is recognised once the recognition criteria are met, which may be before the end of the reporting period if the plan is announced before that date.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '15.3',
      title: 'Contingent assets and disclosure',
      subsections: [
        {
          id: '15.3.1',
          title: 'Contingent assets',
          blocks: [
            {
              kind: 'p',
              text: 'A contingent asset is a possible asset whose existence will be confirmed only by uncertain future events. It is not recognised because that might cause income to be recognised before it is certain. Where an inflow of economic benefits is probable, the company discloses the contingent asset.',
            },
            {
              kind: 'list',
              items: [
                'Contingent assets are assessed continually. When an inflow becomes virtually certain, the asset and related income are recognised in the period the change occurs.',
                'For each class of provision, disclose the carrying amount, a description of the nature of the obligation, the expected timing and any uncertainties.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '15.4',
      title: 'Events after the reporting period (IAS 10)',
      subsections: [
        {
          id: '15.4.1',
          title: 'Adjusting events',
          blocks: [
            {
              kind: 'p',
              text: 'Events after the reporting period are those that occur between the reporting date and the date when the financial statements are authorised for issue. Adjusting events provide evidence of conditions that existed at the reporting date. The financial statements are adjusted for them.',
            },
            {
              kind: 'list',
              items: [
                'Examples include the settlement of a court case after the year end that confirms a liability existed at the reporting date, and the bankruptcy of a customer whose debt was outstanding at the year end.',
                'The sale of inventory after the year end for less than cost can be evidence of the net realisable value at the reporting date.',
                'A change in tax rate or the discovery of fraud that existed at the reporting date is also an adjusting event.',
              ],
            },
          ],
        },
        {
          id: '15.4.2',
          title: 'Non-adjusting events',
          blocks: [
            {
              kind: 'p',
              text: 'Non-adjusting events are those that indicate conditions that arose after the reporting date. They do not change the amounts recognised in the financial statements, but they are disclosed where material so that users can understand their effect.',
            },
            {
              kind: 'list',
              items: [
                'Examples include a major business combination after the year end, the announcement of a plan to discontinue an operation, a major purchase or disposal of assets, and the destruction of a major production plant by fire.',
                'If management decides after the reporting date that the company is no longer a going concern, the financial statements are not prepared on a going concern basis.',
                'Dividends declared after the reporting date are not recognised as a liability at the reporting date; they are disclosed.',
              ],
            },
            {
              kind: 'tip',
              text: 'Ask whether the event gives new information about something that already existed at the year end. If yes, adjust. If it is about something new after the year end, disclose only.',
            },
          ],
        },
      ],
    },
  ],
};
