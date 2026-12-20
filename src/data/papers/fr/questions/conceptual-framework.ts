import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'conceptual-framework';

export const conceptualFrameworkQuestions: Question[] = [
  {
    id: 'FR-CF-001',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'What is the main objective of general purpose financial reporting under the Conceptual Framework?',
    options: [
      'To provide useful financial information about the reporting entity to existing and potential investors, lenders and other creditors for decisions about providing resources.',
      'To report the current market value of every asset and liability at the reporting date, so users can judge the net worth of the entity.',
      'To help management prepare the tax return and dividend policy, and show the profit available for distribution to shareholders.',
      'To guarantee that the entity will continue in operation for at least the next twelve months, even if trading conditions get worse.',
    ],
    correctOption: 0,
    explanation:
      'The Conceptual Framework states that the objective of general purpose financial reporting is to provide financial information about the reporting entity that is useful to existing and potential investors, lenders and other creditors in making decisions relating to providing resources to the entity. It is not a market-value statement, a tax or dividend tool, or a guarantee of future survival.',
  },
  {
    id: 'FR-CF-002',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which pair correctly identifies the two fundamental qualitative characteristics of useful financial information?',
    options: [
      'Relevance and faithful representation',
      'Comparability and consistency',
      'Prudence and accruals',
      'Timeliness and understandability',
    ],
    correctOption: 0,
    explanation:
      'The two fundamental qualitative characteristics are relevance and faithful representation. Comparability, verifiability, timeliness and understandability are enhancing characteristics. Prudence and accruals are concepts that support faithful representation and the accrual basis of accounting, not fundamental characteristics.',
  },
  {
    id: 'FR-CF-003',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which of the following is NOT an enhancing qualitative characteristic?',
    options: ['Comparability', 'Verifiability', 'Timeliness', 'Neutrality'],
    correctOption: 3,
    explanation:
      'Neutrality is part of faithful representation, which is a fundamental characteristic. The enhancing characteristics are comparability, verifiability, timeliness and understandability. They increase the usefulness of information that is already relevant and faithfully represented.',
  },
  {
    id: 'FR-CF-004',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which statement best describes materiality under the Conceptual Framework?',
    options: [
      'Information is material only when its value is more than 5% of reported profit or total assets.',
      'Information is material if omitting, misstating or obscuring it could reasonably be expected to influence the decisions of primary users.',
      'Materiality uses the same percentage threshold for every reporting entity and every accounting period.',
      'Information is material only if it changes the amount or timing of the current year\'s cash flows.',
    ],
    correctOption: 1,
    explanation:
      'Materiality is an entity-specific aspect of relevance. Information is material if omitting, misstating or obscuring it could reasonably be expected to influence decisions that the primary users of general purpose financial reports make on the basis of that information. There is no universal numerical threshold, and the assessment depends on the nature or magnitude of the item, or both.',
  },
  {
    id: 'FR-CF-005',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which statement best describes prudence under the Conceptual Framework?',
    options: [
      'The exercise of caution when making judgements under conditions of uncertainty, which supports neutrality.',
      'Always reporting the lowest possible amount for assets and the highest possible amount for liabilities.',
      'Recognising all expected losses immediately but never recognising expected gains.',
      'Deliberately understating net assets to protect creditors.',
    ],
    correctOption: 0,
    explanation:
      'Prudence is the exercise of caution when making judgements under conditions of uncertainty. It supports neutrality and does not allow deliberate understatement of assets or overstatement of liabilities, because that would make the information biased and reduce faithful representation.',
  },
  {
    id: 'FR-CF-006',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which statement describes the going concern assumption?',
    options: [
      'The entity will continue in operation for the foreseeable future, without the intention or need to liquidate or cease trading.',
      'The entity has enough cash and liquid funds to pay every liability that falls due in the next twelve months.',
      'The entity expects to report a profit in each future reporting period and to increase its dividend each year.',
      'The entity\'s assets will be sold for at least their carrying amount when the business is eventually wound up.',
    ],
    correctOption: 0,
    explanation:
      'Financial statements are normally prepared on the going concern basis. This assumes that the entity will continue in operation for the foreseeable future, with neither the intention nor the need to liquidate or cease trading. If that assumption is not appropriate, different bases may be needed and the basis must be disclosed.',
  },
  {
    id: 'FR-CF-007',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which definition correctly describes an asset under the Conceptual Framework?',
    options: [
      'A present economic resource controlled by the entity as a result of past events.',
      'A resource owned legally by the entity and recorded at its original cost.',
      'Any amount that will increase the entity\'s cash balance within one year.',
      'A present obligation of the entity to transfer an economic resource.',
    ],
    correctOption: 0,
    explanation:
      'An asset is a present economic resource controlled by the entity as a result of past events. An economic resource is a right that has the potential to produce economic benefits. Legal ownership is not essential, and measurement at original cost is a measurement choice, not part of the definition.',
  },
  {
    id: 'FR-CF-008',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which definition correctly describes a liability under the Conceptual Framework?',
    options: [
      'A present obligation of the entity to transfer an economic resource as a result of past events.',
      'A future payment that management expects to make but has no obligation to make.',
      'An amount owed to owners that will be settled by issuing shares.',
      'Any expense that has been recognised in the current period.',
    ],
    correctOption: 0,
    explanation:
      'A liability is a present obligation of the entity to transfer an economic resource as a result of past events. The obligation can be a legal or a constructive obligation, and the past event is the event that creates the obligation. An expectation of future payments alone is not enough.',
  },
  {
    id: 'FR-CF-009',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which statement best defines an expense under the Conceptual Framework?',
    options: [
      'Decreases in economic benefits in the form of outflows or depletions of assets or incurrences of liabilities that reduce equity, other than distributions to owners.',
      'Any payment of cash made during the accounting period, including the repayment of a bank loan and the purchase of inventory.',
      'A decrease in an asset that is always presented in other comprehensive income instead of in profit or loss for the period.',
      'The cost of inventory purchased during the period, regardless of whether it has been sold or remains in closing inventory.',
    ],
    correctOption: 0,
    explanation:
      'Expenses are decreases in economic benefits during the accounting period in the form of outflows or depletions of assets or incurrences of liabilities that result in decreases in equity, other than those relating to distributions to equity participants. Repaying a loan reduces cash and a liability by the same amount and does not reduce equity. Expenses include losses as well as expenses arising in the ordinary course of business.',
  },
  {
    id: 'FR-CF-010',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Under the Conceptual Framework, when should an asset or liability be recognised in the financial statements?',
    options: [
      'When recognition gives users useful information: the item is relevant and its recognition is a faithful representation of the asset or liability.',
      'Only when the item is both probable and can be measured with complete certainty at the reporting date.',
      'Only when the entity has legal ownership of the item and has already paid for it in cash or cash equivalents.',
      'Only when the item can be measured prudently at the lowest possible amount, so that profits are not overstated.',
    ],
    correctOption: 0,
    explanation:
      'The recognition criteria link directly to the qualitative characteristics. An asset or liability is recognised when recognition provides users with useful information: the information is relevant, and recognising the item faithfully represents the asset or liability and any related income, expenses or equity changes. Probability and measurement uncertainty are considered as part of relevance and faithful representation, and the cost constraint also applies.',
  },
  {
    id: 'FR-CF-011',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which of the following is a current value measurement basis for a liability under the Conceptual Framework?',
    options: ['Historical cost', 'Fulfilment value', 'Gross carrying amount', 'Residual value'],
    correctOption: 1,
    explanation:
      'The current value measurement bases in the Conceptual Framework are fair value, value in use (for assets), fulfilment value (for liabilities) and current cost. Historical cost is not a current value basis. Fulfilment value is the present value of the cash, or other economic resources, that an entity expects to be obliged to transfer to fulfil a liability.',
  },
  {
    id: 'FR-CF-012',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Regulatory framework',
    prompt: 'Which body is responsible for developing and issuing IFRS Accounting Standards?',
    options: [
      'The IFRS Foundation Trustees',
      'The International Accounting Standards Board (IASB)',
      'The IFRS Interpretations Committee',
      'The International Sustainability Standards Board (ISSB)',
    ],
    correctOption: 1,
    explanation:
      'The IASB develops and issues IFRS Accounting Standards. The IFRS Foundation Trustees provide governance and oversight and appoint the board members. The IFRS Interpretations Committee develops interpretations and agenda decisions on applying IFRS Standards. The ISSB develops sustainability-related financial reporting standards.',
  },
  {
    id: 'FR-CF-013',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which item is a constraint on the information included in general purpose financial reports?',
    options: ['Timeliness', 'Materiality', 'Cost', 'Verifiability'],
    correctOption: 2,
    explanation:
      'Cost is the constraint on useful financial reporting. Reporting information imposes costs, including collection, processing and verification, and those costs must be justified by the benefits of reporting the information. Materiality is an entity-specific aspect of relevance, while timeliness and verifiability are enhancing characteristics.',
  },
  {
    id: 'FR-CF-014',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'Which statement about income is correct under the Conceptual Framework?',
    options: [
      'Income includes only revenue from contracts with customers and excludes all gains and other increases in equity.',
      'Increases in economic benefits during the period that increase equity, other than contributions from equity holders, including both revenue and gains.',
      'Gains are never recognised in profit or loss and are always taken directly to other comprehensive income.',
      'Income is recognised only when cash has been received from the customer or other counterparty.',
    ],
    correctOption: 1,
    explanation:
      'Income is increases in economic benefits during the accounting period in the form of inflows or enhancements of assets or decreases of liabilities that result in increases in equity, other than those relating to contributions from equity holders. Income includes both revenue and gains. Gains may be presented net of related expenses, and may be recognised in profit or loss or in other comprehensive income depending on the applicable standard.',
  },
  {
    id: 'FR-CF-015',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Conceptual Framework',
    prompt: 'When an entity loses control of a recognised asset, what does the Conceptual Framework say the entity should do?',
    options: [
      'Derecognise the asset and recognise any resulting income or expense in profit or loss, unless a Standard requires otherwise.',
      'Keep the asset on the statement of financial position at cost until it is physically sold or scrapped.',
      'Transfer the carrying amount of the asset directly to other comprehensive income without any effect on profit.',
      'Derecognise the asset, but do not recognise any gain or loss on the disposal or loss of control.',
    ],
    correctOption: 0,
    explanation:
      'Derecognition is the removal of all or part of a recognised asset or liability from the statement of financial position. When an entity no longer controls a recognised asset, it derecognises the asset and recognises any resulting income or expense in profit or loss, unless a Standard requires otherwise. If the transaction also creates a new asset or liability, those are recognised at the same time.',
  },
];
