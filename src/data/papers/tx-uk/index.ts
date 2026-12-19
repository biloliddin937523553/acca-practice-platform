import type { Paper } from '@/types';
import { txUkTopics } from './topics';
import { txUkWrittenQuestions } from './written';
import { areaAQuestions } from './questions/area-a';
import { areaBQuestions } from './questions/area-b';
import { areaCQuestions } from './questions/area-c';
import { areaDQuestions } from './questions/area-d';
import { areaEQuestions } from './questions/area-e';
import { areaFQuestions } from './questions/area-f';

export const txUkPaper: Paper = {
  id: 'TX-UK',
  code: 'TX-UK',
  name: 'Taxation – United Kingdom',
  shortName: 'Taxation UK',
  description:
    'Original objective-test and written questions for ACCA Taxation – United Kingdom (TX-UK), mapped to syllabus areas A to F and their numbered chapters. Rates and allowances use the ACCA June 2026 to June 2027 examinable documents (Finance Act 2025).',
  examNote:
    'The real TX-UK exam is three hours and 100 marks, all compulsory. Section A has 15 objective-test questions of 2 marks each. Section B has three case-style questions, each with five objective-test items of 2 marks each. Section C has one 10-mark and two 15-mark constructed-response questions; the two 15-mark questions focus on income tax (area B) and corporation tax (area E).',
  taxYear: '2026/27',
  ratesNote:
    'Tax year 2026/27 rates and allowances: ACCA TX-UK examinable documents for exams in June 2026 to March 2027 and June 2027 (Finance Act 2025). Corporation tax uses financial year 2025 rates for accounting periods ending in financial year 2025, as given in the same document.',
  realMock: {
    route: 'tx-uk-real',
    label: 'TX-UK real exam mock',
    description:
      'A full 3-hour, 100-mark mock that follows the real exam: Section A (15 × 2-mark OT questions), Section B (3 cases × 5 × 2-mark OT items) and Section C (one 10-mark and two 15-mark written questions with model answers for self-marking).',
    timeMinutes: 180,
    totalMarks: 100,
    sectionAQuestions: 15,
    sectionACaseCount: 3,
    sectionACaseItems: 5,
  },
  topics: txUkTopics,
  questions: [
    ...areaAQuestions,
    ...areaBQuestions,
    ...areaCQuestions,
    ...areaDQuestions,
    ...areaEQuestions,
    ...areaFQuestions,
  ],
  writtenQuestions: txUkWrittenQuestions,
};
