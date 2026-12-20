import type { StudyChapter } from '../types';

export const frChapter13: StudyChapter = {
  number: 13,
  title: 'Taxation',
  practiceTopicId: 'financial-statements',
  sections: [
    {
      id: '13.1',
      title: 'Current tax',
      subsections: [
        {
          id: '13.1.1',
          title: 'Recognising and measuring current tax',
          blocks: [
            {
              kind: 'p',
              text: 'Current tax is the amount of income tax payable or recoverable in respect of the taxable profit or tax loss for the current and prior periods. It is measured using tax rates and laws that have been enacted or substantively enacted by the reporting date.',
            },
            {
              kind: 'list',
              items: [
                'Current tax is recognised as income or expense in profit or loss, except where the tax arises on a transaction recognised in OCI or directly in equity, or from a business combination.',
                'An unpaid amount is a current tax liability; an overpayment is a current tax asset.',
                'Current tax assets and liabilities are presented separately from deferred tax, but may be offset when the company has a legally enforceable right to offset and intends to settle net.',
              ],
            },
          ],
        },
        {
          id: '13.1.2',
          title: 'Under and over provisions',
          blocks: [
            {
              kind: 'p',
              text: 'At the reporting date the company may not know the final tax charge for the year, so it makes an estimate. When the tax return is agreed in a later period, the difference between the estimate and the final liability adjusts the current tax charge in that later period.',
            },
            {
              kind: 'example',
              text: 'In 20X5 the company estimates a current tax liability of $40,000. In 20X6 the tax authority agrees the liability at $43,700. In the 20X6 tax charge, the under-provision of $3,700 is added to that year\'s current tax expense.',
            },
          ],
        },
      ],
    },
    {
      id: '13.2',
      title: 'Deferred tax: temporary differences',
      subsections: [
        {
          id: '13.2.1',
          title: 'Carrying amount and tax base',
          blocks: [
            {
              kind: 'p',
              text: 'Deferred tax is accounting for the future tax consequences of temporary differences. A temporary difference is the difference between the carrying amount of an asset or liability in the statement of financial position and its tax base. The tax base is the amount attributed to the asset or liability for tax purposes.',
            },
            {
              kind: 'list',
              items: [
                'A taxable temporary difference arises when the carrying amount of an asset is greater than its tax base, or the carrying amount of a liability is less than its tax base. It creates a deferred tax liability.',
                'A deductible temporary difference arises when the carrying amount of an asset is less than its tax base, or the carrying amount of a liability is greater than its tax base. It creates a deferred tax asset.',
                'Unused tax losses and unused tax credits carried forward are also deductible temporary differences.',
              ],
            },
          ],
        },
        {
          id: '13.2.2',
          title: 'Common examples of temporary differences',
          blocks: [
            {
              kind: 'table',
              headers: ['Item', 'Carrying amount vs tax base', 'Result'],
              rows: [
                ['Property, plant and equipment', 'Carrying amount above tax written-down value', 'Taxable temporary difference: deferred tax liability'],
                ['Development costs capitalised', 'Carrying amount above tax base of nil', 'Taxable temporary difference: deferred tax liability'],
                ['Warranty provision', 'Liability recognised, deductible when paid: tax base nil', 'Deductible temporary difference: deferred tax asset'],
                ['Interest receivable accrued', 'Asset recognised now, taxed when received', 'Taxable temporary difference: deferred tax liability'],
                ['Tax losses carried forward', 'No carrying amount, available against future profits', 'Deductible temporary difference: deferred tax asset'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: '13.3',
      title: 'Recognition and measurement of deferred tax',
      subsections: [
        {
          id: '13.3.1',
          title: 'Recognition criteria and exceptions',
          blocks: [
            {
              kind: 'p',
              text: 'A deferred tax liability is recognised for all taxable temporary differences, with limited exceptions. A deferred tax asset is recognised for deductible temporary differences and unused tax losses only to the extent that it is probable that taxable profits will be available against which the temporary difference can be used.',
            },
            {
              kind: 'list',
              items: [
                'No deferred tax is recognised on the initial recognition of goodwill.',
                'No deferred tax is recognised on the initial recognition of an asset or liability in a transaction that is not a business combination and affects neither accounting profit nor taxable profit.',
                'Deferred tax is recognised on temporary differences relating to investments in subsidiaries, branches, associates and joint ventures, except where the company controls the timing of reversal and reversal is not probable in the foreseeable future.',
              ],
            },
          ],
        },
        {
          id: '13.3.2',
          title: 'Measurement and the tax rate',
          blocks: [
            {
              kind: 'p',
              text: 'Deferred tax is measured at the tax rates expected to apply when the asset is realised or the liability is settled, using rates enacted or substantively enacted by the reporting date. Deferred tax assets and liabilities are not discounted.',
            },
            {
              kind: 'list',
              items: [
                'Deferred tax is measured using the tax rate in the country where the taxable profit arises.',
                'Changes in deferred tax are recognised in profit or loss unless they relate to an item recognised in OCI or equity or to a business combination.',
                'At each reporting date the carrying amount of a deferred tax asset is reviewed and reduced if it is no longer probable that sufficient taxable profit will be available.',
              ],
            },
            {
              kind: 'example',
              text: 'A company has a machine carried at $200,000 with a tax written-down value of $150,000. The tax rate is 25%. The taxable temporary difference is $50,000, so a deferred tax liability of $12,500 is recognised (or the opening liability is adjusted by the movement). If the tax rate is due to rise to 30% before the difference reverses, use 30%.',
            },
          ],
        },
      ],
    },
    {
      id: '13.4',
      title: 'Presentation and disclosure',
      subsections: [
        {
          id: '13.4.1',
          title: 'Offsetting and the tax expense',
          blocks: [
            {
              kind: 'p',
              text: 'Deferred tax assets and liabilities are offset if the company has a legally enforceable right to offset current tax assets and liabilities and they relate to income taxes levied by the same tax authority on the same taxable entity. The total tax charge in profit or loss includes current tax and deferred tax.',
            },
            {
              kind: 'list',
              items: [
                'Current tax and deferred tax are recognised as income or expense in profit or loss, except for tax on revaluation gains and OCI items, which is recognised in OCI, and tax on items taken directly to equity.',
                'The tax expense is usually shown as one line in the statement of profit or loss, with a note giving the current and deferred tax components.',
                'Tax relating to discontinued operations is shown with the discontinued operation.',
              ],
            },
          ],
        },
        {
          id: '13.4.2',
          title: 'Tax reconciliation and exam tips',
          blocks: [
            {
              kind: 'p',
              text: 'IAS 12 requires a reconciliation between the accounting profit multiplied by the applicable tax rate and the tax expense. The reconciliation explains the effect of non-taxable income, non-deductible expenses, tax incentives, changes in tax rates and other items.',
            },
            {
              kind: 'list',
              items: [
                'Show the reconciliation using percentages or amounts, clearly labelling the starting profit and the tax rate.',
                'Remember that depreciation is not deductible for tax; tax allowances replace it. The temporary difference builds in the deferred tax calculation.',
                'A revaluation gain is in OCI, so its deferred tax is also in OCI, not in the profit or loss tax charge.',
              ],
            },
            {
              kind: 'tip',
              text: 'If the question changes the tax rate, apply the new rate to the whole closing temporary difference. Do not adjust only new differences.',
            },
          ],
        },
      ],
    },
  ],
};
