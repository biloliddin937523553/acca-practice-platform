import type { Paper } from '@/types';
import { frTopics } from './topics';
import { conceptualFrameworkQuestions } from './questions/conceptual-framework';
import { ifrsStandardsQuestions } from './questions/ifrs-standards';
import { financialStatementsQuestions } from './questions/financial-statements';
import { consolidatedStatementsQuestions } from './questions/consolidated-statements';
import { analysisInterpretationQuestions } from './questions/analysis-interpretation';
import { ethicsQuestions } from './questions/ethics';

export const frPaper: Paper = {
  id: 'FR',
  code: 'FR',
  name: 'Financial Reporting',
  shortName: 'Financial Reporting',
  description:
    'Original objective-test questions for ACCA Financial Reporting (FR), written in the style of the exam and mapped to the six main syllabus areas.',
  examNote:
    'The real FR exam is three hours: 15 objective-test questions in Section A, three case studies of five questions each in Section B, and two constructed-response questions in Section C.',
  topics: frTopics,
  questions: [
    ...conceptualFrameworkQuestions,
    ...ifrsStandardsQuestions,
    ...financialStatementsQuestions,
    ...consolidatedStatementsQuestions,
    ...analysisInterpretationQuestions,
    ...ethicsQuestions,
  ],
};
