import type { StudyChapter } from '../../types';
import { bppTxAreaA } from './areaA';
import { bppTxAreaB } from './areaB';
import { bppTxAreaC } from './areaC';
import { bppTxAreaD } from './areaD';
import { bppTxAreaE } from './areaE';
import { bppTxAreaF } from './areaF';

/** BPP TX-UK Study Hub chapters, in syllabus order (areas A to F). All notes are original revision notes based on the ACCA TX-UK syllabus. */
export const bppTxStudyContent: StudyChapter[] = [
  ...bppTxAreaA,
  ...bppTxAreaB,
  ...bppTxAreaC,
  ...bppTxAreaD,
  ...bppTxAreaE,
  ...bppTxAreaF,
];
