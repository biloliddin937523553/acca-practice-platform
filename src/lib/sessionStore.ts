import type { AttemptAnswer, AttemptMode } from '@/types';

/**
 * Live session state saved in this browser after every answer.
 * It lets the learner leave in the middle of a topic and continue later.
 */
export interface LiveSession {
  paperId: string;
  mode: AttemptMode;
  topicId: string | null;
  questionIds: string[];
  index: number;
  answers: AttemptAnswer[];
  startedAt: string;
  updatedAt: string;
}

const KEY_PREFIX = 'reconcile-fr-live-session-v1';

function storageKey(paperId: string, mode: AttemptMode, topicId: string | null): string {
  return `${KEY_PREFIX}:${paperId}:${mode}:${topicId ?? 'all'}`;
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadLiveSession(
  paperId: string,
  mode: AttemptMode,
  topicId: string | null,
): LiveSession | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(storageKey(paperId, mode, topicId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LiveSession>;
    if (
      !parsed ||
      !Array.isArray(parsed.questionIds) ||
      parsed.questionIds.length === 0 ||
      !Array.isArray(parsed.answers) ||
      typeof parsed.index !== 'number' ||
      typeof parsed.startedAt !== 'string'
    ) {
      return null;
    }
    return {
      paperId,
      mode,
      topicId,
      questionIds: parsed.questionIds.filter((id): id is string => typeof id === 'string'),
      index: Math.max(0, Math.min(parsed.questionIds.length - 1, parsed.index)),
      answers: parsed.answers.filter(
        (answer): answer is AttemptAnswer =>
          Boolean(answer) && typeof answer.questionId === 'string',
      ),
      startedAt: parsed.startedAt,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : parsed.startedAt,
    };
  } catch {
    return null;
  }
}

export function saveLiveSession(session: LiveSession): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(
      storageKey(session.paperId, session.mode, session.topicId),
      JSON.stringify({ ...session, updatedAt: new Date().toISOString() }),
    );
  } catch {
    // Storage can be full or blocked (for example in private mode).
  }
}

export function clearLiveSession(paperId: string, mode: AttemptMode, topicId: string | null): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(storageKey(paperId, mode, topicId));
  } catch {
    // Ignore storage errors.
  }
}
