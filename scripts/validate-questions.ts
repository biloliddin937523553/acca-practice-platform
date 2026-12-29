import { papers } from '../src/data/papers';
import {
  formatCorrectAnswer,
  formatUserAnswer,
  isCorrectAnswer,
  parseNumericInput,
} from '../src/lib/questions';
import type { Paper, Question, WrittenQuestion } from '../src/types';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const errors: string[] = [];
const warnings: string[] = [];

/** Per-paper question ranges requested for each paper. */
const PAPER_RANGES: Record<string, { min: number; max: number }> = {
  FR: { min: 60, max: 100 },
  'TX-UK': { min: 90, max: 110 },
};

function checkQuestion(question: Question, paper: Paper, topicIds: Set<string>) {
  const paperId = paper.id;
  const where = `${paperId} / ${question.id || '(missing id)'}`;
  const topic = paper.topics.find((item) => item.id === question.topicId);
  const hasChapters = paper.topics.some((item) => item.chapters && item.chapters.length > 0);

  if (!question.id || !/^[A-Z0-9-]+$/.test(question.id)) {
    errors.push(`${where}: id must use capital letters, numbers and hyphens.`);
  } else if (allIds.has(question.id)) {
    errors.push(`${where}: duplicate question id.`);
  } else {
    allIds.add(question.id);
  }

  if (question.paperId !== paperId) {
    errors.push(`${where}: paperId is "${question.paperId}", expected "${paperId}".`);
  }
  if (!topicIds.has(question.topicId)) {
    errors.push(`${where}: unknown topicId "${question.topicId}".`);
  }
  if (!question.prompt || question.prompt.trim().length < 20) {
    errors.push(`${where}: prompt is missing or too short.`);
  }
  if (!question.explanation || question.explanation.trim().length < 40) {
    errors.push(`${where}: explanation is missing or too short.`);
  }
  if (!question.standard || question.standard.trim().length === 0) {
    warnings.push(`${where}: no standard tag.`);
  }

  if (hasChapters) {
    if (!question.chapterId) {
      errors.push(`${where}: chapterId is required for this paper.`);
    } else if (topic?.chapters && !topic.chapters.some((chapter) => chapter.id === question.chapterId)) {
      errors.push(`${where}: chapterId "${question.chapterId}" is not a chapter of topic "${question.topicId}".`);
    }
    if (question.section !== 'A' && question.section !== 'B' && question.section !== 'C') {
      errors.push(`${where}: section must be A, B or C.`);
    }
    if (typeof question.marks !== 'number' || !Number.isInteger(question.marks) || question.marks <= 0) {
      errors.push(`${where}: marks must be a positive whole number.`);
    }
    if (question.section === 'B') {
      if (!question.caseId) errors.push(`${where}: Section B item needs a caseId.`);
      if (!question.caseTitle) errors.push(`${where}: Section B item needs a caseTitle.`);
      if (!question.caseScenario || question.caseScenario.trim().length < 40) {
        errors.push(`${where}: Section B item needs a shared caseScenario.`);
      }
    }
    if (!question.taxYear) {
      errors.push(`${where}: taxYear is required for this paper.`);
    }
  }

  if (question.type === 'mcq') {
    if (!Array.isArray(question.options) || question.options.length !== 4) {
      errors.push(`${where}: MCQ must have exactly four options.`);
      return;
    }
    const options = question.options;
    if (options.some((option) => !option || option.trim().length < 2)) {
      errors.push(`${where}: every option must contain text.`);
    }
    const normalised = options.map((option) => option.trim().toLowerCase());
    if (new Set(normalised).size !== normalised.length) {
      errors.push(`${where}: options must be unique.`);
    }
    if (
      !Number.isInteger(question.correctOption) ||
      (question.correctOption as number) < 0 ||
      (question.correctOption as number) > 3
    ) {
      errors.push(`${where}: correctOption must be an index from 0 to 3.`);
      return;
    }
    if (question.numeric) {
      errors.push(`${where}: MCQ must not have numeric data.`);
    }
    const correctIndex = question.correctOption as number;
    const correctOptionText = options[correctIndex];
    const correct = String(correctIndex);
    if (!isCorrectAnswer(question, correct)) {
      errors.push(`${where}: answer checker rejects the marked correct option.`);
    }
    options.forEach((_, index) => {
      if (index !== correctIndex && isCorrectAnswer(question, String(index))) {
        errors.push(`${where}: option ${index} is also accepted as correct.`);
      }
    });
    if (!correctOptionText || !formatCorrectAnswer(question).includes(correctOptionText)) {
      errors.push(`${where}: formatted correct answer does not match the option text.`);
    }
  } else if (question.type === 'numeric') {
    if (question.options?.length) {
      errors.push(`${where}: numeric questions must not have options.`);
    }
    const spec = question.numeric;
    if (!spec) {
      errors.push(`${where}: numeric question is missing its numeric spec.`);
      return;
    }
    if (!Number.isFinite(spec.answer)) {
      errors.push(`${where}: numeric answer must be a finite number.`);
      return;
    }
    if (!Number.isFinite(spec.tolerance) || spec.tolerance < 0) {
      errors.push(`${where}: tolerance must be zero or more.`);
      return;
    }
    if (spec.decimals != null && (!Number.isInteger(spec.decimals) || spec.decimals < 0 || spec.decimals > 4)) {
      errors.push(`${where}: decimals must be an integer from 0 to 4.`);
    }
    const exact = String(spec.answer);
    if (!isCorrectAnswer(question, exact)) {
      errors.push(`${where}: answer checker rejects the exact answer ${exact}.`);
    }
    const pretty = formatCorrectAnswer(question);
    if (!isCorrectAnswer(question, pretty)) {
      errors.push(`${where}: answer checker rejects the formatted answer "${pretty}".`);
    }
    const outside = spec.answer + spec.tolerance + 0.05;
    if (isCorrectAnswer(question, String(outside))) {
      errors.push(`${where}: tolerance is too loose (accepts ${outside}).`);
    }
    const written = `${spec.prefix ?? ''}${spec.answer.toLocaleString('en-GB')}${spec.suffix ?? ''}`;
    if (parseNumericInput(written) == null) {
      errors.push(`${where}: parser could not read a number from "${written}".`);
    }
    const sampleUser = formatUserAnswer(question, exact);
    if (!sampleUser || sampleUser === 'Not answered') {
      errors.push(`${where}: user answer formatter failed.`);
    }
  } else {
    errors.push(`${where}: unknown question type "${String(question.type)}".`);
  }
}

function checkWrittenQuestion(question: WrittenQuestion, paper: Paper, topicIds: Set<string>) {
  const where = `${paper.id} / ${question.id || '(missing id)'}`;
  if (!question.id || !/^[A-Z0-9-]+$/.test(question.id)) {
    errors.push(`${where}: id must use capital letters, numbers and hyphens.`);
  } else if (allIds.has(question.id)) {
    errors.push(`${where}: duplicate id.`);
  } else {
    allIds.add(question.id);
  }
  if (question.paperId !== paper.id) {
    errors.push(`${where}: paperId is "${question.paperId}", expected "${paper.id}".`);
  }
  if (!topicIds.has(question.topicId)) {
    errors.push(`${where}: unknown topicId "${question.topicId}".`);
  }
  if (question.section !== 'C') {
    errors.push(`${where}: written question section must be C.`);
  }
  if (typeof question.marks !== 'number' || !Number.isInteger(question.marks) || question.marks <= 0) {
    errors.push(`${where}: marks must be a positive whole number.`);
  }
  if (!question.prompt || question.prompt.trim().length < 60) {
    errors.push(`${where}: prompt is missing or too short.`);
  }
  if (!question.modelAnswer || question.modelAnswer.trim().length < 120) {
    errors.push(`${where}: modelAnswer is missing or too short.`);
  }
  if (!question.taxYear) {
    errors.push(`${where}: taxYear is required for this paper.`);
  }
}

function checkPaperStructure(paper: Paper, topicIds: Set<string>) {
  if (!paper.writtenQuestions && !paper.realMock) return;

  if (!paper.taxYear) errors.push(`${paper.id}: taxYear is required for a paper with a real exam mock.`);
  if (!paper.ratesNote) errors.push(`${paper.id}: ratesNote is required for a paper with a real exam mock.`);

  const spec = paper.realMock;
  const written = paper.writtenQuestions ?? [];
  if (!spec) {
    errors.push(`${paper.id}: writtenQuestions exist but realMock is missing.`);
    return;
  }

  // Written Section C structure: one 10-mark and two 15-mark questions.
  const writtenMarks = written.map((question) => question.marks).sort((a, b) => a - b);
  if (written.length !== 3 || writtenMarks.join(',') !== '10,15,15') {
    errors.push(`${paper.id}: Section C must have three written questions with marks 10, 15 and 15.`);
  }
  const fifteenMarkTopics = written
    .filter((question) => question.marks === 15)
    .map((question) => question.topicId);
  if (fifteenMarkTopics.length === 2) {
    if (!fifteenMarkTopics.includes('tx-b-income-tax')) {
      errors.push(`${paper.id}: one 15-mark Section C question must focus on income tax (area B).`);
    }
    if (!fifteenMarkTopics.includes('tx-e-corporation-tax')) {
      errors.push(`${paper.id}: one 15-mark Section C question must focus on corporation tax (area E).`);
    }
  }

  // Section A pool and Section B cases.
  const sectionA = paper.questions.filter((question) => question.section === 'A');
  const sectionB = paper.questions.filter((question) => question.section === 'B');
  if (sectionA.length < spec.sectionAQuestions) {
    errors.push(`${paper.id}: Section A needs at least ${spec.sectionAQuestions} questions, found ${sectionA.length}.`);
  }
  const cases = new Map<string, Question[]>();
  for (const question of sectionB) {
    if (!question.caseId) continue;
    const items = cases.get(question.caseId) ?? [];
    items.push(question);
    cases.set(question.caseId, items);
  }
  if (cases.size !== spec.sectionACaseCount) {
    errors.push(`${paper.id}: Section B needs ${spec.sectionACaseCount} cases, found ${cases.size}.`);
  }
  for (const [caseId, items] of cases) {
    if (items.length !== spec.sectionACaseItems) {
      errors.push(`${paper.id}: case "${caseId}" has ${items.length} items, expected ${spec.sectionACaseItems}.`);
    }
    const scenarios = new Set(items.map((item) => item.caseScenario));
    if (scenarios.size !== 1) {
      errors.push(`${paper.id}: case "${caseId}" items do not share the same caseScenario.`);
    }
    const titles = new Set(items.map((item) => item.caseTitle));
    if (titles.size !== 1) {
      errors.push(`${paper.id}: case "${caseId}" items do not share the same caseTitle.`);
    }
  }

  // Marks in the real structure: 15×2 + 3×5×2 + 10 + 15 + 15 = 100.
  const sectionAMarks = sectionA.slice(0, spec.sectionAQuestions).reduce((sum, item) => sum + (item.marks ?? 0), 0);
  const sectionBMarks = sectionB.reduce((sum, item) => sum + (item.marks ?? 0), 0);
  const sectionCMarks = written.reduce((sum, item) => sum + item.marks, 0);
  const totalMarks = sectionAMarks + sectionBMarks + sectionCMarks;
  if (sectionAMarks !== 30) {
    errors.push(`${paper.id}: Section A marks must total 30 (15 × 2), found ${sectionAMarks}.`);
  }
  if (sectionBMarks !== 30) {
    errors.push(`${paper.id}: Section B marks must total 30 (3 × 5 × 2), found ${sectionBMarks}.`);
  }
  if (totalMarks !== spec.totalMarks) {
    errors.push(`${paper.id}: real mock total marks is ${totalMarks}, expected ${spec.totalMarks}.`);
  }

  // Topic ids referenced by written questions were checked above.
  void topicIds;
}

const allIds = new Set<string>();

function checkRowLevelSecurity() {
  const scriptDir = fileURLToPath(new URL('.', import.meta.url));
  const schemaPath = join(scriptDir, '..', 'supabase', 'schema.sql');
  let schema: string;
  try {
    schema = readFileSync(schemaPath, 'utf8');
  } catch {
    errors.push('supabase/schema.sql could not be read.');
    return;
  }

  const createdTables = new Set<string>();
  const createTableRegex = /create table if not exists public\.([a-z_][a-z0-9_]*)/g;
  let match: RegExpExecArray | null;
  while ((match = createTableRegex.exec(schema)) !== null) {
    createdTables.add(match[1]);
  }

  const rlsTables = new Set<string>();
  const rlsRegex = /alter table public\.([a-z_][a-z0-9_]*) enable row level security;/g;
  while ((match = rlsRegex.exec(schema)) !== null) {
    rlsTables.add(match[1]);
  }

  for (const table of createdTables) {
    if (table === 'buckets' || table === 'objects') continue;
    if (!rlsTables.has(table)) {
      errors.push(`supabase/schema.sql: table "public.${table}" is created but Row Level Security is not enabled.`);
    }
  }
}

checkRowLevelSecurity();

for (const paper of papers) {
  if (!paper.id || !paper.code || !paper.name) {
    errors.push('A paper is missing id, code or name.');
  }
  if (paper.topics.length === 0) {
    errors.push(`${paper.id}: no topics.`);
  }
  if (paper.questions.length === 0) {
    errors.push(`${paper.id}: no questions.`);
  }

  const topicIds = new Set<string>();
  for (const topic of paper.topics) {
    if (topicIds.has(topic.id)) errors.push(`${paper.id}: duplicate topic id "${topic.id}".`);
    topicIds.add(topic.id);
    if (topic.paperId !== paper.id) {
      errors.push(`${paper.id}: topic "${topic.id}" has paperId "${topic.paperId}".`);
    }
    if (topic.chapters) {
      const chapterIds = new Set<string>();
      for (const chapter of topic.chapters) {
        if (chapterIds.has(chapter.id)) {
          errors.push(`${paper.id}: duplicate chapter id "${chapter.id}" in topic "${topic.id}".`);
        }
        chapterIds.add(chapter.id);
        if (!chapter.title || chapter.title.trim().length < 3) {
          errors.push(`${paper.id}: chapter "${chapter.id}" has no title.`);
        }
      }
    }
  }

  for (const question of paper.questions) {
    checkQuestion(question, paper, topicIds);
  }
  for (const question of paper.writtenQuestions ?? []) {
    checkWrittenQuestion(question, paper, topicIds);
  }
  checkPaperStructure(paper, topicIds);

  const mcq = paper.questions.filter((question) => question.type === 'mcq').length;
  const numeric = paper.questions.filter((question) => question.type === 'numeric').length;
  const written = paper.writtenQuestions?.length ?? 0;

  console.log(
    `\n${paper.code} · ${paper.name}: ${paper.questions.length} objective-test questions (${mcq} MCQ, ${numeric} numeric)${written ? ` + ${written} written Section C questions` : ''}`,
  );
  for (const topic of paper.topics) {
    const count = paper.questions.filter((question) => question.topicId === topic.id).length;
    console.log(`  - ${topic.title}: ${count}`);
    if (topic.chapters) {
      for (const chapter of topic.chapters) {
        const chapterCount = paper.questions.filter(
          (question) => question.topicId === topic.id && question.chapterId === chapter.id,
        ).length;
        console.log(`      ${chapter.id} ${chapter.title}: ${chapterCount}`);
        if (chapterCount === 0) {
          errors.push(`${paper.id}: chapter ${chapter.id} (${chapter.title}) has no questions.`);
        }
      }
    }
  }

  const range = PAPER_RANGES[paper.id];
  if (range) {
    if (paper.questions.length < range.min || paper.questions.length > range.max) {
      errors.push(
        `${paper.id}: question count ${paper.questions.length} is outside the requested range of ${range.min} to ${range.max}.`,
      );
    }
  } else {
    warnings.push(`${paper.id}: no question range configured for this paper.`);
  }
}

const total = papers.reduce((sum, paper) => sum + paper.questions.length, 0);
console.log(`\nTotal objective-test questions: ${total}`);

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const warning of warnings) console.log(`  ! ${warning}`);
}

if (errors.length > 0) {
  console.error(`\n${errors.length} problem(s) found:`);
  for (const error of errors) console.error(`  x ${error}`);
  process.exit(1);
}

console.log('Question bank is valid: every question has a correct answer and an explanation, and TX-UK has the real exam structure.');
