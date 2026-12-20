import type { StudyChapter } from '../types';

export const frChapter10: StudyChapter = {
  number: 10,
  title: 'Revenue',
  practiceTopicId: 'ifrs-standards',
  sections: [
    {
      id: '10.1',
      title: 'The five-step model',
      subsections: [
        {
          id: '10.1.1',
          title: 'IFRS 15 overview',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 15 requires revenue to be recognised when control of a good or service passes to the customer, in an amount that reflects the consideration the company expects to receive. The core principle is applied through five steps.',
            },
            {
              kind: 'list',
              items: [
                'Step 1: identify the contract with the customer.',
                'Step 2: identify the separate performance obligations in the contract.',
                'Step 3: determine the transaction price.',
                'Step 4: allocate the transaction price to the performance obligations.',
                'Step 5: recognise revenue when each performance obligation is satisfied.',
              ],
            },
            {
              kind: 'tip',
              text: 'In the exam, name the step you are applying. This makes a written answer easier to follow and helps you pick up method marks.',
            },
          ],
        },
      ],
    },
    {
      id: '10.2',
      title: 'Step 1 and Step 2: Contracts and performance obligations',
      subsections: [
        {
          id: '10.2.1',
          title: 'Identifying a contract',
          blocks: [
            {
              kind: 'p',
              text: 'A contract is an agreement between two or more parties that creates enforceable rights and obligations. It can be written, oral or implied by the company\'s usual business practices. A contract with a customer is accounted for under IFRS 15 when it has commercial substance, the parties have approved it, the rights and payment terms can be identified, and collection of consideration is probable.',
            },
            {
              kind: 'list',
              items: [
                'If a contract does not meet these conditions, no revenue is recognised until the consideration is received or the contract meets the conditions.',
                'Consideration received before revenue is recognised is a contract liability, presented as deferred income or a liability to the customer.',
                'A contract combination may be needed if contracts are negotiated as a package with a single commercial objective.',
              ],
            },
          ],
        },
        {
          id: '10.2.2',
          title: 'Performance obligations',
          blocks: [
            {
              kind: 'p',
              text: 'A performance obligation is a promise to transfer a distinct good or service, or a series of distinct goods or services that are substantially the same. A good or service is distinct if the customer can benefit from it on its own or with other resources, and the promise is separately identifiable from other promises in the contract.',
            },
            {
              kind: 'list',
              items: [
                'If two promises are highly interdependent, they form a single performance obligation.',
                'A warranty that gives the customer extra assurance beyond that the product works as intended is a separate service and a separate performance obligation.',
                'Free or discounted options to buy extra goods are separate performance obligations when they give the customer a material right.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '10.3',
      title: 'Step 3: The transaction price',
      subsections: [
        {
          id: '10.3.1',
          title: 'Variable consideration',
          blocks: [
            {
              kind: 'p',
              text: 'The transaction price is the amount of consideration the company expects to receive in exchange for the goods or services, excluding amounts collected on behalf of third parties such as sales tax. Variable consideration includes discounts, rebates, refunds, credits, incentives and performance bonuses.',
            },
            {
              kind: 'list',
              items: [
                'Variable consideration is estimated using the expected value method when there are many similar outcomes, or the most likely amount when there are only two possible outcomes.',
                'The estimate is limited so that revenue is not overstated: variable consideration is included only to the extent that a significant reversal is not highly likely when the uncertainty is later resolved.',
                'At each reporting date the estimate is updated.',
              ],
            },
            {
              kind: 'example',
              text: 'A company sells goods for $100,000 and expects to pay a rebate of 5% if the customer buys more than 1,000 units. If the expected value of the rebate is $3,000, the transaction price is $97,000. The rebate is a contract liability or a reduction of the receivable until it is settled.',
            },
          ],
        },
        {
          id: '10.3.2',
          title: 'Financing, non-cash consideration and consideration payable',
          blocks: [
            {
              kind: 'p',
              text: 'If the timing of payment gave the customer or the company a significant financing benefit, the transaction price is adjusted for the time value of money using the rate at which the customer could borrow from a bank. Non-cash consideration is measured at fair value. Consideration payable to a customer reduces the transaction price unless it is for a distinct good or service.',
            },
            {
              kind: 'list',
              items: [
                'The financing adjustment uses a discount rate that reflects the credit risk of the customer or the company as appropriate.',
                'Interest revenue or expense is recognised separately from revenue from the sale.',
                'A payment to a customer that is a rebate or coupon is treated as a reduction of the transaction price; a payment for a separate good or service, such as a marketing service, is treated as an expense.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '10.4',
      title: 'Step 4: Allocating the transaction price',
      subsections: [
        {
          id: '10.4.1',
          title: 'Relative standalone selling prices',
          blocks: [
            {
              kind: 'p',
              text: 'The transaction price is allocated to each performance obligation in proportion to its standalone selling price. The standalone selling price is the price at which the company would sell the promised good or service separately. If it is not directly observable, the company estimates it using an adjusted market assessment, an expected cost plus margin, or a residual approach in limited cases.',
            },
            {
              kind: 'list',
              items: [
                'A discount is allocated to all performance obligations in proportion to their standalone selling prices, unless the contract shows that the discount relates only to one or more obligations.',
                'Variable consideration may be allocated to a specific performance obligation if the terms relate specifically to it and the allocation is consistent with the allocation objective.',
                'Changes in the transaction price are allocated on the same basis as at the start of the contract, unless the change relates to a specific obligation.',
              ],
            },
            {
              kind: 'example',
              text: 'A company sells a machine for $120,000 including one year of maintenance. The machine sells alone for $110,000 and the maintenance for $20,000. Total standalone price is $130,000. Revenue for the machine is $120,000 × 110/130 = $101,538, and $18,462 is allocated to maintenance and recognised over the year.',
            },
          ],
        },
      ],
    },
    {
      id: '10.5',
      title: 'Step 5: Recognising revenue',
      subsections: [
        {
          id: '10.5.1',
          title: 'Over time or at a point in time',
          blocks: [
            {
              kind: 'p',
              text: 'Revenue is recognised over time if the customer receives the benefits as the company performs, if the company\'s performance creates or enhances an asset the customer controls, or if the performance does not create an asset with an alternative use and the company has a right to payment for work done to date. All other performance obligations are satisfied at a point in time.',
            },
            {
              kind: 'list',
              items: [
                'For performance over time, revenue is measured using an output method or an input method that faithfully shows progress.',
                'For a point in time, look at indicators of control: the company has a present right to payment, has transferred legal title, has transferred physical possession, has transferred the significant risks and rewards of ownership, and the customer has accepted the asset.',
                'Costs that are directly related to a satisfied contract are expensed when the revenue is recognised.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '10.6',
      title: 'Contract costs, contract balances and disclosure',
      subsections: [
        {
          id: '10.6.1',
          title: 'Contract assets, liabilities and costs',
          blocks: [
            {
              kind: 'p',
              text: 'When the company has recognised revenue before it has an unconditional right to receive cash, the amount is a contract asset. When the customer has paid before the company has performed, the amount is a contract liability. A receivable is recognised only when the right to consideration is unconditional.',
            },
            {
              kind: 'list',
              items: [
                'Incremental costs of obtaining a contract are capitalised if expected to be recovered, unless the amortisation period would be one year or less.',
                'Costs to fulfil a contract are capitalised if they relate directly to the contract, generate resources used to satisfy it and are expected to be recovered.',
                'Capitalised contract costs are amortised on a systematic basis consistent with the transfer of the goods or services to the customer. Impairment is tested when the carrying amount exceeds the consideration expected to be received.',
              ],
            },
          ],
        },
        {
          id: '10.6.2',
          title: 'Key disclosures and exam tips',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS 15 requires disclosure of revenue recognised from contracts with customers, the breakdown between categories such as product and service revenue, contract balances, the amount of the transaction price allocated to remaining performance obligations, and the significant judgements made.',
            },
            {
              kind: 'list',
              items: [
                'For each significant judgement, explain both the judgement and the effect on revenue.',
                'In a written question, apply the five steps in order and show your calculations for the allocation of the transaction price.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '10.7',
      title: 'Special arrangements',
      subsections: [
        {
          id: '10.7.1',
          title: 'Principal or agent, warranties and licences',
          blocks: [
            {
              kind: 'p',
              text: 'When another party is involved in providing goods or services, the company recognises revenue gross as a principal if it controls the promised good or service before it is transferred to the customer. If it does not control the good or service, it recognises revenue net as an agent, equal to the fee or commission earned.',
            },
            {
              kind: 'list',
              items: [
                'A warranty that only assures the customer that the product meets agreed specifications is an assurance warranty and is accounted for under IAS 37. A service warranty is a separate performance obligation and the related revenue is deferred.',
                'A licence of functional intellectual property, such as software, is usually recognised at a point in time. A licence of symbolic intellectual property, such as a brand or film right, is usually recognised over the licence period.',
                'A right of return creates a refund liability and an asset for the expected returned goods, with revenue limited to the amount expected to be retained.',
              ],
            },
            {
              kind: 'tip',
              text: 'For agent questions, look for who sets the price, who is responsible for delivery or quality, and who carries inventory risk. These point to control and therefore to principal treatment.',
            },
          ],
        },
      ],
    },
  ],
};
