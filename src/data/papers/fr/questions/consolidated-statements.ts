import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'consolidated-statements';

export const consolidatedStatementsQuestions: Question[] = [
  {
    id: 'FR-GRP-001',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 3',
    prompt:
      'On 1 January 20X5, Parent Co acquired 80% of the equity shares of Subsidiary Co for $800,000. At that date, the fair value of Subsidiary\'s identifiable net assets was $900,000 and the fair value of the non-controlling interest was $180,000. What is goodwill on acquisition?',
    numeric: { answer: 80000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Goodwill = consideration transferred + fair value of non-controlling interest + fair value of any previously held equity interest − fair value of identifiable net assets acquired. Goodwill = $800,000 + $180,000 + $0 − $900,000 = $80,000.',
  },
  {
    id: 'FR-GRP-002',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'On 31 December 20X5, Port Co owns 75% of the equity of Star Co. Star Co\'s share capital is $500,000 and its retained earnings are $650,000. Port measures non-controlling interest at its proportionate share of Star\'s identifiable net assets. There are no fair value adjustments or intra-group adjustments. What is the non-controlling interest at 31 December 20X5?',
    numeric: { answer: 287500, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Non-controlling interest owns 100% − 75% = 25% of Star Co. Star\'s identifiable net assets are $500,000 + $650,000 = $1,150,000. NCI = 25% × $1,150,000 = $287,500.',
  },
  {
    id: 'FR-GRP-003',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'On 31 December 20X5, Pine Co\'s retained earnings are $1,200,000. Pine owns 80% of Spruce Co. Spruce\'s retained earnings were $400,000 at acquisition and are $700,000 at the reporting date. During 20X5, Pine sold goods to Spruce at a profit of $50,000; all of these goods are still in Spruce\'s inventory at the year end. Goodwill impairment of $20,000 is to be recognised. Non-controlling interest is measured at its proportionate share of net assets. What is consolidated retained earnings at 31 December 20X5?',
    numeric: { answer: 1370000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Spruce\'s post-acquisition retained earnings = $700,000 − $400,000 = $300,000. Pine\'s share = 80% × $300,000 = $240,000. The unrealised profit on the parent-to-subsidiary sale is $50,000 and is deducted in full from the parent\'s retained earnings, because the seller is the parent. Goodwill impairment is also charged in full to the parent because NCI is measured at its proportionate share, so no goodwill is attributed to NCI. Consolidated retained earnings = $1,200,000 + $240,000 − $50,000 − $20,000 = $1,370,000.',
  },
  {
    id: 'FR-GRP-004',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 10',
    prompt:
      'During 20X5, a subsidiary sold goods to its parent for $100,000, making a profit of $20,000. At the year end, 25% of these goods are still held by the parent. Non-controlling interest is measured at its proportionate share of net assets. Which statement is correct?',
    options: [
      'The unrealised profit is $20,000 and it is deducted from the parent\'s retained earnings, with no effect on NCI.',
      'The unrealised profit is $5,000 and it is deducted from the subsidiary\'s post-acquisition profits, so both the parent\'s share and NCI are reduced.',
      'The unrealised profit is $5,000 and it is added back to consolidated retained earnings as an intra-group adjustment.',
      'No adjustment is needed because the transaction is between companies in the same group and is at arm\'s length.',
    ],
    correctOption: 1,
    explanation:
      'Unrealised profit = 25% × $20,000 = $5,000. The sale is from the subsidiary to the parent (an upstream sale). The unrealised profit is eliminated against the subsidiary\'s post-acquisition profits, so the reduction is shared between the parent (80% if the parent owns 80%) and the non-controlling interest in proportion to their holdings. Intra-group profits cannot be recognised until the goods are sold outside the group.',
  },
  {
    id: 'FR-GRP-005',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 3 / IFRS 10',
    prompt:
      'At acquisition, a subsidiary\'s plant had a carrying amount of $500,000 and a fair value of $600,000. The remaining useful life was 10 years. The group uses straight-line depreciation. Three years after acquisition, what is the net positive fair value adjustment to include in the subsidiary\'s net assets compared with the subsidiary\'s own financial statements?',
    numeric: { answer: 70000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'The fair value uplift at acquisition is $600,000 − $500,000 = $100,000. The group charges additional depreciation on the uplift of $100,000 ÷ 10 years = $10,000 each year. After three years, cumulative additional depreciation is $30,000. The net fair value adjustment is $100,000 − $30,000 = $70,000.',
  },
  {
    id: 'FR-GRP-006',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'On 31 December 20X5, Parent Co\'s property, plant and equipment totals $1,000,000 and Subsidiary Co\'s totals $600,000. At acquisition, Subsidiary\'s PPE had a fair value uplift of $100,000. Since acquisition, additional depreciation on that uplift of $30,000 has been charged. During 20X5, Parent sold an item of equipment to Subsidiary at a profit of $20,000. The item is still held by Subsidiary at the year end, and Subsidiary has not yet charged any depreciation on it. What is consolidated property, plant and equipment at 31 December 20X5?',
    numeric: { answer: 1650000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Add the parent\'s and subsidiary\'s PPE: $1,000,000 + $600,000 = $1,600,000. Add the remaining fair value uplift: $100,000 − $30,000 = $70,000. Deduct the unrealised profit on the parent-to-subsidiary sale of $20,000, because the equipment is still held within the group. Consolidated PPE = $1,600,000 + $70,000 − $20,000 = $1,650,000.',
  },
  {
    id: 'FR-GRP-007',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 28',
    prompt: 'Which statement about accounting for an associate under IAS 28 is correct?',
    options: [
      'The investment is measured at fair value through profit or loss at each reporting date, with gains in profit or loss.',
      'The equity method starts at cost and adjusts for the group\'s share of post-acquisition profits or losses and other comprehensive income.',
      'Dividends received from the associate are recognised as income in the group\'s consolidated profit or loss for the year.',
      'An associate is an entity in which the group holds more than 50% of the equity and therefore controls its financial policies.',
    ],
    correctOption: 1,
    explanation:
      'An associate is an entity over which the investor has significant influence. Under the equity method, the investment is initially recognised at cost and adjusted for the investor\'s share of the associate\'s post-acquisition profit or loss and other comprehensive income, and for distributions received. Dividends received reduce the carrying amount of the investment and are not recognised as income. An associate is not a subsidiary; control, not a simple majority, distinguishes a subsidiary.',
  },
  {
    id: 'FR-GRP-008',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IAS 28',
    prompt:
      'On 1 January 20X5, River Co acquired 30% of the equity shares of Lake Co for $500,000 and exercises significant influence. Lake\'s profit after tax for 20X5 is $400,000 and Lake paid dividends of $60,000 during the year. There are no fair value adjustments or impairments. What is the carrying amount of the investment in Lake at 31 December 20X5 using the equity method?',
    numeric: { answer: 602000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'The investment starts at cost of $500,000. River\'s share of Lake\'s profit = 30% × $400,000 = $120,000, which increases the carrying amount. River\'s share of Lake\'s dividends = 30% × $60,000 = $18,000, which reduces the carrying amount. Carrying amount = $500,000 + $120,000 − $18,000 = $602,000.',
  },
  {
    id: 'FR-GRP-009',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 10',
    prompt: 'Which of the following is NOT one of the three elements of control under IFRS 10?',
    options: [
      'Power over the investee.',
      'Exposure, or rights, to variable returns from involvement with the investee.',
      'The ability to use power over the investee to affect the amount of the investor\'s returns.',
      'Ownership of more than 50% of the investee\'s voting shares.',
    ],
    correctOption: 3,
    explanation:
      'IFRS 10 defines control through three elements: power over the investee, exposure or rights to variable returns, and the ability to use that power to affect the returns. Holding more than 50% of voting shares is a common indicator of control, but it is not one of the three elements and is not necessary. An investor can have control with less than 50% through other rights or agreements, and can lack control even with a majority if those rights do not give power over the relevant activities.',
  },
  {
    id: 'FR-GRP-010',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'During 20X5, Parent Co owned 75% of Subsidiary Co throughout the year. Subsidiary\'s profit after tax for the year was $300,000. At acquisition, Subsidiary had equipment with a fair value uplift of $80,000 and a remaining useful life of eight years. There have been no other adjustments. What is the non-controlling interest\'s share of Subsidiary\'s profit for 20X5?',
    numeric: { answer: 72500, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Subsidiary\'s profit must be adjusted for the additional depreciation on the fair value uplift at acquisition: $80,000 ÷ 8 years = $10,000. Adjusted profit = $300,000 − $10,000 = $290,000. NCI share = 25% × $290,000 = $72,500.',
  },
  {
    id: 'FR-GRP-011',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 10',
    prompt: 'How should dividends paid by a subsidiary to its non-controlling shareholders be treated in the consolidated financial statements?',
    options: [
      'As an operating expense in consolidated profit or loss, within administrative expenses for the year.',
      'As a finance cost in consolidated profit or loss, alongside interest payable to other lenders.',
      'As a distribution to owners, recorded in the statement of changes in equity and reducing the non-controlling interest.',
      'As a direct reduction of the goodwill recognised on the acquisition of the subsidiary.',
    ],
    correctOption: 2,
    explanation:
      'Dividends paid to non-controlling shareholders are distributions to owners of the group. They are not an expense and do not pass through consolidated profit or loss. They are recorded in the statement of changes in equity and reduce the non-controlling interest. Dividends paid by the subsidiary to the parent are intra-group and are eliminated on consolidation.',
  },
  {
    id: 'FR-GRP-012',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'At 31 December 20X5, Parent Co\'s retained earnings are $1,500,000. Parent owns 75% of Sub Co. Sub\'s retained earnings were $400,000 at acquisition and $700,000 at the reporting date. At acquisition, Sub had equipment with a fair value uplift of $80,000 and a remaining useful life of eight years. Goodwill impairment of $30,000 is to be recognised for the year. During 20X5, Sub sold goods to Parent at a profit of $16,000; none of these goods had been sold outside the group by the year end. Non-controlling interest is measured at its proportionate share of net assets. What is consolidated retained earnings at 31 December 20X5?',
    numeric: { answer: 1675500, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Sub\'s post-acquisition retained earnings = $700,000 − $400,000 = $300,000. Deduct additional depreciation on the fair value uplift: $80,000 ÷ 8 = $10,000. Deduct the unrealised profit on the upstream sale (subsidiary to parent): $16,000. Adjusted post-acquisition profit = $300,000 − $10,000 − $16,000 = $274,000. Parent\'s share = 75% × $274,000 = $205,500. Goodwill impairment is charged in full to the parent because NCI is at proportionate share. Consolidated retained earnings = $1,500,000 + $205,500 − $30,000 = $1,675,500.',
  },
  {
    id: 'FR-GRP-013',
    paperId,
    topicId,
    type: 'numeric',
    standard: 'IFRS 10',
    prompt:
      'Parent Co owns 80% of Sub Co. Sub\'s share capital is $500,000. Retained earnings were $200,000 at acquisition and $300,000 at the reporting date. At acquisition, Sub had land with a fair value uplift of $60,000. The land has not been sold. Non-controlling interest is measured at its proportionate share of Sub\'s identifiable net assets. What is the non-controlling interest at the reporting date?',
    numeric: { answer: 172000, tolerance: 1, prefix: '$', decimals: 0 },
    explanation:
      'Sub\'s identifiable net assets at the reporting date = share capital $500,000 + retained earnings $300,000 + remaining fair value uplift on land $60,000 = $860,000. Land is not depreciated, so the uplift remains $60,000. NCI = 20% × $860,000 = $172,000.',
  },
  {
    id: 'FR-GRP-014',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 3',
    prompt: 'Which statement about a business combination achieved in stages (a step acquisition) is correct under IFRS 3?',
    options: [
      'The previously held equity interest is left at its original cost in the consolidated financial statements and is not remeasured.',
      'The previously held interest is remeasured to fair value when control is obtained, and any resulting gain or loss is recognised in profit or loss.',
      'Any gain or loss on remeasuring the previously held interest is recognised in other comprehensive income, not in profit or loss.',
      'Goodwill is calculated using only the consideration paid for the additional shares acquired on the date control is obtained.',
    ],
    correctOption: 1,
    explanation:
      'When control is obtained in stages, the acquirer remeasures its previously held equity interest in the acquiree at fair value at the acquisition date. The difference between that fair value and the previous carrying amount is recognised in profit or loss. Goodwill is calculated using the acquisition-date fair value of the previously held interest, the consideration transferred for the additional shares, any NCI and the fair value of identifiable net assets acquired.',
  },
  {
    id: 'FR-GRP-015',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IAS 36',
    prompt: 'When must goodwill acquired in a business combination be tested for impairment under IAS 36?',
    options: [
      'Only when there is an indication that the cash-generating unit may be impaired.',
      'Annually, and also whenever there is an indication that the cash-generating unit may be impaired.',
      'Every five years, unless the cash-generating unit is sold earlier.',
      'Only at the date of acquisition.',
    ],
    correctOption: 1,
    explanation:
      'Goodwill is not amortised. It is allocated to each of the acquirer\'s cash-generating units, or groups of units, expected to benefit from the synergies of the combination. Each unit to which goodwill is allocated must be tested for impairment annually, and also whenever there is an indication that the unit may be impaired. An impairment loss on goodwill is not reversed in later periods.',
  },
  {
    id: 'FR-GRP-016',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'IFRS 10 / IAS 36',
    prompt: 'When non-controlling interest is measured at fair value at acquisition, how is a goodwill impairment loss allocated between the parent and non-controlling interest?',
    options: [
      'Entirely to the parent, because the parent controls the subsidiary and consolidates its results.',
      'Entirely to the non-controlling interest, because it bears the risk of the subsidiary\'s net assets.',
      'Between the parent and NCI on the same basis as profit or loss, so NCI bears its share of the goodwill impairment.',
      'It is not recognised in the consolidated financial statements because goodwill is not tested for impairment.',
    ],
    correctOption: 2,
    explanation:
      'When NCI is measured at fair value, goodwill includes the goodwill attributable to NCI. An impairment of that goodwill is allocated between the parent and NCI on the same basis as profit or loss, so NCI bears its share. When NCI is measured at its proportionate share of net assets, no goodwill is attributed to NCI, so the whole goodwill impairment is charged to the parent.',
  },
];
