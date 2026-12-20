import type { StudyChapter } from '../types';

export const frChapter06: StudyChapter = {
  number: 6,
  title: 'A conceptual and regulatory framework',
  practiceTopicId: 'conceptual-framework',
  sections: [
    {
      id: '6.1',
      title: 'Objective of financial reporting',
      subsections: [
        {
          id: '6.1.1',
          title: 'Who uses financial statements and why',
          blocks: [
            {
              kind: 'p',
              text: 'The Conceptual Framework states that the objective of general purpose financial reporting is to provide financial information about the reporting entity that is useful to existing and potential investors, lenders and other creditors in making decisions about providing resources to the entity.',
            },
            {
              kind: 'list',
              items: [
                'These users need information to decide whether to buy, sell or hold equity, whether to lend money, and how management has used the resources entrusted to it.',
                'Financial reporting is not designed to show the value of the entity; it supports economic decisions by many users who cannot ask for information themselves.',
                'General purpose financial reports are based on estimates and judgements, so they show an expected outcome rather than an exact figure.',
              ],
            },
          ],
        },
        {
          id: '6.1.2',
          title: 'Stewardship',
          blocks: [
            {
              kind: 'p',
              text: 'Stewardship is part of the objective. Users need information to assess how efficiently and effectively management has used the entity\'s resources. Information about the financial position, performance and cash flows helps users hold management to account.',
            },
            {
              kind: 'tip',
              text: 'If an exam question asks why financial information should be useful, remember the two user groups: investors and lenders. Both need information for decisions and to assess management.',
            },
          ],
        },
      ],
    },
    {
      id: '6.2',
      title: 'Qualitative characteristics',
      subsections: [
        {
          id: '6.2.1',
          title: 'Fundamental characteristics',
          blocks: [
            {
              kind: 'p',
              text: 'Relevance and faithful representation are the two fundamental qualitative characteristics that make information useful.',
            },
            {
              kind: 'list',
              items: [
                'Relevant information can make a difference in the decision. It has predictive value, confirmatory value, or both.',
                'Faithful representation means the information is complete, neutral and free from error. Neutrality means there is no bias in the selection or presentation of information.',
                'Materiality is entity-specific: information is material if leaving it out or misstating it could influence users\' decisions.',
              ],
            },
          ],
        },
        {
          id: '6.2.2',
          title: 'Enhancing characteristics',
          blocks: [
            {
              kind: 'p',
              text: 'Four enhancing characteristics increase the usefulness of information that is already relevant and faithfully represented. They are applied with judgement and in combination.',
            },
            {
              kind: 'table',
              headers: ['Characteristic', 'What it means'],
              rows: [
                ['Comparability', 'Users can compare the entity with other entities and with earlier periods'],
                ['Verifiability', 'Different knowledgeable observers could agree that the information represents the facts'],
                ['Timeliness', 'Information is available in time to influence decisions'],
                ['Understandability', 'Information is clear and concise for users with reasonable knowledge of business and accounting'],
              ],
            },
          ],
        },
        {
          id: '6.2.3',
          title: 'The cost constraint',
          blocks: [
            {
              kind: 'p',
              text: 'Information must be useful, but the benefits of providing it should justify the cost of producing and using it. The cost constraint applies to the reporting entity, not only to the user.',
            },
            {
              kind: 'list',
              items: [
                'The benefits may be harder to measure than the costs, because users rely on information in ways that are not directly observable.',
                'Cost is not a reason to ignore a requirement of an IFRS standard; it is considered when new standards are developed and when judgements are made about how to present information.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '6.3',
      title: 'Elements of financial statements',
      subsections: [
        {
          id: '6.3.1',
          title: 'Assets and liabilities',
          blocks: [
            {
              kind: 'p',
              text: 'An asset is a present economic resource controlled by the entity as a result of past events. An economic resource is a right that has the potential to produce economic benefits. A liability is a present obligation of the entity to transfer an economic resource as a result of past events.',
            },
            {
              kind: 'list',
              items: [
                'The Conceptual Framework does not require a probable inflow of benefits for an asset; existence uncertainty is handled at recognition.',
                'Control means the entity can direct the use of the resource and obtain the economic benefits from it.',
                'A present obligation exists only if the entity has no practical ability to avoid it, for example on the basis of a contract, law or a constructive obligation.',
              ],
            },
          ],
        },
        {
          id: '6.3.2',
          title: 'Equity, income and expenses',
          blocks: [
            {
              kind: 'p',
              text: 'Equity is the residual interest in the assets of the entity after deducting all its liabilities. Income is increases in assets, or decreases in liabilities, that increase equity other than from contributions from holders of equity claims. Expenses are decreases in assets, or increases in liabilities, that decrease equity other than distributions to holders of equity claims.',
            },
            {
              kind: 'list',
              items: [
                'Income and expenses can arise from ordinary activities or from other events, such as revaluations or exchange differences.',
                'The definitions do not depend on cash being received or paid. They focus on changes in assets and liabilities.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '6.4',
      title: 'Recognition and derecognition',
      subsections: [
        {
          id: '6.4.1',
          title: 'When an element is recognised',
          blocks: [
            {
              kind: 'p',
              text: 'Recognition means capturing an item in the financial statements. An asset or liability is recognised when it meets the definition of an element and recognising it provides relevant information that is a faithful representation of the item. The cost constraint may also affect whether an item is recognised in a particular way.',
            },
            {
              kind: 'list',
              items: [
                'Existence uncertainty and low probability of an inflow or outflow affect whether recognition provides useful information; they are not a simple automatic block.',
                'A high level of measurement uncertainty can prevent recognition if the estimate is too uncertain to be faithful.',
                'Where an item meets the definition but is not recognised, the company may still give useful information in the notes.',
              ],
            },
          ],
        },
        {
          id: '6.4.2',
          title: 'Derecognition',
          blocks: [
            {
              kind: 'p',
              text: 'Derecognition is the removal of all or part of a recognised asset or liability from the statement of financial position. It happens when the entity no longer controls the right, or no longer has the obligation, or when the rights and obligations expire.',
            },
            {
              kind: 'list',
              items: [
                'On derecognition the entity recognises any retained part, any consideration received or paid, and any resulting gain or loss.',
                'A change in measurement after derecognition may be needed if a gain or loss arises on the retained component.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '6.5',
      title: 'The regulatory framework and standard setting',
      subsections: [
        {
          id: '6.5.1',
          title: 'Who sets IFRS standards',
          blocks: [
            {
              kind: 'p',
              text: 'Financial reporting is regulated because users rely on information that they cannot obtain themselves. Regulation improves comparability, protects users from misleading reporting and gives a level playing field for companies.',
            },
            {
              kind: 'list',
              items: [
                'The IFRS Foundation oversees the standard-setting process and funds the IASB.',
                'The International Accounting Standards Board (IASB) issues IFRS Accounting Standards after a due process of consultation.',
                'The IFRS Interpretations Committee helps the IASB by giving guidance on how standards apply to specific issues.',
                'National regulators, stock exchanges and local laws also impose requirements on listed companies.',
              ],
            },
          ],
        },
        {
          id: '6.5.2',
          title: 'Principles-based standards and exam approach',
          blocks: [
            {
              kind: 'p',
              text: 'IFRS standards are principles-based. They set out objectives and principles rather than detailed rules for every situation. This allows professional judgement, but it also requires accountants to apply the substance of transactions and to explain their judgements.',
            },
            {
              kind: 'list',
              items: [
                'Rules-based standards give a clear answer for specific cases but can encourage technical compliance that ignores the underlying substance.',
                'Principles-based standards need strong professional ethics and a consistent approach to applying the Conceptual Framework.',
                'In a discussion question, link the characteristic or element to the specific transaction in the scenario. Do not just list the definitions.',
              ],
            },
            {
              kind: 'tip',
              text: 'When a question asks whether an item should be recognised, work through the definition first, then recognition, then measurement. That order keeps your answer clear and gains marks.',
            },
          ],
        },
      ],
    },
  ],
};
