import type { StudyChapter } from '../types';

export const frChapter25: StudyChapter = {
  number: 25,
  title: 'Appendix 2: Objective case questions',
  practiceTopicId: null,
  sections: [
    {
      id: '25.1',
      title: 'What case studies test',
      subsections: [
        {
          id: '25.1.1',
          title: 'How Section B cases work',
          blocks: [
            {
              kind: 'p',
              text: 'In Section B of the FR exam, each case study has a short scenario followed by five objective-test items of two marks each. The items test the same topic area but different aspects of it, so you need to apply the rules to the facts rather than recall a definition.',
            },
            {
              kind: 'list',
              items: [
                'Read the scenario once for the overall story: what the company does, what has happened and what the question asks.',
                'Each item is independent. A mistake in one item does not change the others unless the scenario explicitly links them.',
                'Write out the relevant numbers or journal before you look at the options. This reduces the pull of a plausible wrong answer.',
              ],
            },
          ],
        },
        {
          id: '25.1.2',
          title: 'Working through the scenario',
          blocks: [
            {
              kind: 'p',
              text: 'Underline the dates, ownership percentages, fair values, useful lives and tax rates. Most wrong answers come from using the wrong period or the wrong percentage, not from missing the accounting rule.',
            },
            {
              kind: 'list',
              items: [
                'Decide whether the item relates to acquisition, post-acquisition trading or disposal.',
                'If the item asks for an amount, calculate your own answer first, then compare it with the options.',
                'If two options look similar, check the wording: cost or fair value, parent share or group share, gross or net.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: '25.2',
      title: 'Exam technique for objective cases',
      subsections: [
        {
          id: '25.2.1',
          title: 'Time and answer strategy',
          blocks: [
            {
              kind: 'p',
              text: 'The whole FR exam is three hours. Section A has 15 objective-test questions, Section B has three case studies of five items each, and Section C has two constructed-response questions. Plan your time so that every section gets attention.',
            },
            {
              kind: 'list',
              items: [
                'Answer objective-test items in about 90 seconds each. Flag any item that needs a long calculation and come back to it later.',
                'Do not leave blank answers: there is no negative marking for a wrong answer.',
                'For numeric entry items, check the units and decimal places asked for in the question.',
              ],
            },
          ],
        },
        {
          id: '25.2.2',
          title: 'Common traps',
          blocks: [
            {
              kind: 'p',
              text: 'Objective-test items often include a distractor that comes from one wrong step in the calculation. Knowing the common traps helps you avoid them.',
            },
            {
              kind: 'list',
              items: [
                'Using the year-end number of shares without weighting for the issue date.',
                'Forgetting to deduct preference dividends before calculating EPS.',
                'Using the lower of fair value less costs of disposal and value in use for impairment instead of the higher.',
                'Recognising a provision when the outflow is only possible, not probable.',
                'Time-apportioning the wrong period or forgetting that a bonus issue is applied to the whole year.',
              ],
            },
            {
              kind: 'tip',
              text: 'Write a one-line reason for your answer. If the reason is clear and follows the standard, you are likely to have chosen the right option.',
            },
          ],
        },
      ],
    },
  ],
};
