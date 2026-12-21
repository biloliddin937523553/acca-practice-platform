import type { StudyChapter } from '../../types';
import { kaplanTxAreaA } from './areaA';
import { kaplanTxAreaB } from './areaB';
import { kaplanTxAreaC } from './areaC';
import { kaplanTxAreaD } from './areaD';
import { kaplanTxAreaE } from './areaE';
import { kaplanTxAreaF } from './areaF';

/** Kaplan TX-UK Study Hub chapters, in syllabus order (areas A to F). All notes are original revision notes based on the ACCA TX-UK syllabus. */
export const kaplanTxStudyContent: StudyChapter[] = [
  ...kaplanTxAreaA,
  ...kaplanTxAreaB,
  ...kaplanTxAreaC,
  ...kaplanTxAreaD,
  ...kaplanTxAreaE,
  ...kaplanTxAreaF,
];
