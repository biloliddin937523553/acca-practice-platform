import type { WrittenQuestion } from '@/types';

const paperId = 'TX-UK';
const taxYear = '2026/27';

/** Section C constructed-response questions for the TX-UK real exam mock. */
export const txUkWrittenQuestions: WrittenQuestion[] = [
  {
    id: 'TX-W-001',
    paperId,
    topicId: 'tx-c-cgt',
    chapterId: 'C5',
    section: 'C',
    marks: 10,
    taxYear,
    title: 'Section C (10 marks): Capital gains tax',
    prompt:
      'Nadia is a UK resident individual. Her taxable income (after the personal allowance) for 2026/27 is £25,000. During 2026/27 she made these disposals:\n\n' +
      '1. On 12 May 2026 she sold 2,000 shares in Hudson plc, a quoted trading company, for £36,000. She paid selling costs of £600. She had bought 3,000 shares in Hudson plc in 2018 for £33,000 and made no other acquisitions or disposals of Hudson plc shares.\n\n' +
      '2. On 20 September 2026 she sold an oil painting for £15,000 and paid selling costs of £1,000. She had bought the painting in 2019 for £4,000.\n\n' +
      'Nadia has no capital losses and no other disposals in 2026/27.\n\n' +
      'Requirements:\n' +
      '(a) Compute Nadia\'s chargeable gains after the annual exempt amount and her capital gains tax liability for 2026/27. (8 marks)\n' +
      '(b) Explain one tax planning action Nadia could take to reduce her capital gains tax liability on these disposals. (2 marks)',
    modelAnswer:
      '(a) Chargeable gains and CGT (8 marks)\n\n' +
      'Shares in Hudson plc\n' +
      'All 3,000 shares are in the Section 104 pool. Pool cost per share = £33,000 ÷ 3,000 = £11.\n' +
      'Allowable cost of 2,000 shares = 2,000 × £11 = £22,000. (1)\n' +
      'Gain = £36,000 − £600 − £22,000 = £13,400. (2)\n\n' +
      'Oil painting (chattel)\n' +
      'Normal gain = £15,000 − £4,000 − £1,000 = £10,000. (1)\n' +
      'Chattel restriction = 5/3 × (£15,000 − £6,000) = £15,000. (1)\n' +
      'The chargeable gain is the lower of the normal gain and the restricted gain: £10,000. (1)\n\n' +
      'Total gains = £13,400 + £10,000 = £23,400.\n' +
      'Less annual exempt amount £3,000 = taxable gains £20,400. (1)\n\n' +
      'Capital gains tax\n' +
      'Taxable income of £25,000 leaves £37,700 − £25,000 = £12,700 of the basic rate band. (1)\n' +
      'CGT = 18% × £12,700 = £2,286, plus 24% × £7,700 = £1,848.\n' +
      'Total CGT = £4,134. (1)\n\n' +
      '(b) Tax planning (2 marks)\n' +
      'Any one well-explained action, for example:\n' +
      '• Transfer some or all of the shares to her spouse or civil partner before the sale. A transfer between spouses is no gain/no loss, so the spouse can use their own annual exempt amount and basic rate band when the shares are sold. (2)\n' +
      '• Delay part of the disposal until 2027/28 so that part of the gain uses next year\'s £3,000 annual exempt amount (and possibly a lower rate). (2)\n' +
      '• Make a gift of qualifying business assets if the conditions for gift holdover relief are met (not relevant to the quoted shares or painting here, so not a valid answer for these assets). (0)',
  },
  {
    id: 'TX-W-002',
    paperId,
    topicId: 'tx-b-income-tax',
    chapterId: 'B5',
    section: 'C',
    marks: 15,
    taxYear,
    title: 'Section C (15 marks): Income tax',
    prompt:
      'Marcus is a UK resident individual. He has the following income for 2026/27:\n\n' +
      '• Salary of £58,000. He is not provided with any employment benefits and his employer does not pay into a pension scheme for him.\n' +
      '• Rental income of £15,000. Allowable property expenses are £3,000 and mortgage interest paid on the rental property is £2,000.\n' +
      '• Dividends received of £6,500.\n\n' +
      'Marcus paid a gross personal pension contribution of £3,000. He has no other income and makes no gift aid donations.\n\n' +
      'Requirements:\n' +
      '(a) Compute Marcus\'s income tax liability for 2026/27. (12 marks)\n' +
      '(b) Explain how the personal pension contribution reduces Marcus\'s income tax. (3 marks)',
    modelAnswer:
      '(a) Income tax computation for 2026/27 (12 marks)\n\n' +
      'Property business profit = £15,000 − £3,000 = £12,000. (1)\n' +
      'Total income: salary £58,000 + property profit £12,000 + dividends £6,500 = £76,500. (1)\n' +
      'Adjusted net income = £76,500 − gross pension contribution £3,000 = £73,500. (1)\n' +
      'The adjusted net income is below £100,000, so the personal allowance is £12,570 and is not tapered. (1)\n' +
      'Taxable income = £76,500 − £12,570 = £63,930.\n\n' +
      'Basic rate band = £37,700 + gross personal pension contribution £3,000 = £40,700. (1)\n' +
      'Non-savings income: salary £58,000 + property profit £12,000 = £70,000. Taxable non-savings income = £70,000 − £12,570 = £57,430. (1)\n' +
      'Non-savings income tax: 20% × £40,700 = £8,140; 40% × £16,730 = £6,692. Total = £14,832. (2)\n\n' +
      'Dividends are taxed after non-savings income. The basic rate band is fully used by non-savings income.\n' +
      'Dividend nil rate band: £500 at 0%. (1)\n' +
      'Remaining dividends £6,000 × 33.75% = £2,025. (2)\n' +
      'Income tax before reducers = £14,832 + £2,025 = £16,857. (1)\n\n' +
      'Property finance cost tax reducer: 20% × mortgage interest £2,000 = £400. (1)\n' +
      'Income tax liability = £16,857 − £400 = £16,457. (1)\n\n' +
      '(b) Relief for the personal pension contribution (3 marks)\n' +
      'The £3,000 contribution is a gross contribution. The pension provider claims basic rate relief of 20% (£600), so Marcus pays £2,400 net into the scheme. (1)\n' +
      'The gross contribution extends the basic rate band and the higher rate band by £3,000. This means an extra £3,000 of Marcus\'s income is taxed at 20% instead of 40%, saving a further £600 (20% × £3,000). (1)\n' +
      'The gross contribution also reduces adjusted net income by £3,000, which helps to keep his income below the £100,000 personal allowance taper threshold and the £60,000 child benefit charge threshold. (1)\n' +
      'Total tax relief on the contribution is £1,200 (40% × £3,000).',
  },
  {
    id: 'TX-W-003',
    paperId,
    topicId: 'tx-e-corporation-tax',
    chapterId: 'E4',
    section: 'C',
    marks: 15,
    taxYear,
    title: 'Section C (15 marks): Corporation tax',
    prompt:
      'Ravenswood Ltd is a UK-resident company. It has one accounting period: the year ended 31 March 2026. It has one associated company throughout the year and received no exempt dividends.\n\n' +
      'Its draft statement of profit or loss shows a trading profit before tax of £120,000 after charging:\n' +
      '• depreciation of £18,000;\n' +
      '• client entertaining of £4,000.\n\n' +
      'Capital allowances for the year are £40,000. The company also made a chargeable gain of £8,000, which is not included in the draft trading profit.\n\n' +
      'Requirements:\n' +
      '(a) Compute Ravenswood Ltd\'s corporation tax liability for the year ended 31 March 2026. Use the corporation tax rates and limits for financial year 2025, which apply to this accounting period for the 2026/27 syllabus. (12 marks)\n' +
      '(b) State when the corporation tax is due and explain whether the company must pay its corporation tax by quarterly instalments. (3 marks)',
    modelAnswer:
      '(a) Corporation tax liability (12 marks)\n\n' +
      'Tax-adjusted trading profit:\n' +
      'Draft trading profit before tax = £120,000. (1)\n' +
      'Add back depreciation £18,000. (1)\n' +
      'Add back client entertaining £4,000. (1)\n' +
      'Deduct capital allowances £40,000. (1)\n' +
      'Tax-adjusted trading profit = £120,000 + £18,000 + £4,000 − £40,000 = £102,000. (1)\n\n' +
      'Taxable total profits = £102,000 + chargeable gain £8,000 = £110,000. (1)\n' +
      'Augmented profits = £110,000 + £0 exempt dividends = £110,000. (1)\n\n' +
      'Limits with one associated company: the limits are divided by 2 (the company and its one associated company).\n' +
      'Lower limit = £50,000 ÷ 2 = £25,000; upper limit = £250,000 ÷ 2 = £125,000. (2)\n' +
      'Augmented profits of £110,000 are between the limits, so the main rate applies with marginal relief. (1)\n\n' +
      'Corporation tax at 25% × £110,000 = £27,500. (1)\n' +
      'Marginal relief = (upper limit − augmented profits) ÷ augmented profits × 3/200 × taxable total profits\n' +
      '= (£125,000 − £110,000) ÷ £110,000 × 3/200 × £110,000 = £15,000 × 0.015 = £225. (1)\n' +
      'Corporation tax liability = £27,500 − £225 = £27,275. (1)\n\n' +
      '(b) Due date and quarterly instalments (3 marks)\n' +
      'Corporation tax is due nine months and one day after the end of the accounting period, so it is due on 1 January 2027. (1)\n' +
      'Ravenswood Ltd does not have to pay by quarterly instalments. (1)\n' +
      'Only large companies with augmented profits above the quarterly instalments threshold of £1,500,000 (reduced for associated companies) must pay by instalments. Augmented profits of £110,000 are far below the threshold. (1)',
  },
];
