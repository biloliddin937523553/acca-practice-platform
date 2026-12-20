import type { StudyChapter } from '../types';
import { txAreaA } from './areaA';
import { txAreaB } from './areaB';
import { txAreaC } from './areaC';
import { txAreaD } from './areaD';
import { txAreaE } from './areaE';
import { txAreaF } from './areaF';

/** TX-UK Study Hub chapters, in syllabus order (areas A to F). All notes are original revision notes. */
export const txStudyContent: StudyChapter[] = [
  ...txAreaA,
  ...txAreaB,
  ...txAreaC,
  ...txAreaD,
  ...txAreaE,
  ...txAreaF,
];
