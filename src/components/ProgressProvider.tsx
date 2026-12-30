'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type {
  Attempt,
  AttemptInput,
  AttemptMode,
  QuestionProgressEntry,
  ReviewItem,
} from '@/types';

const LOCAL_KEY = 'reconcile-fr-progress-v1';
const LOCAL_NAME_KEY = 'reconcile-fr-name-v1';
const DEFAULT_LOCAL_NAME = 'Guest learner';

interface LocalState {
  attempts: Attempt[];
  reviewQueue: ReviewItem[];
  questionProgress: QuestionProgressEntry[];
}

export interface RecordAnswerInput {
  paperId: string;
  topicId: string | null;
  questionId: string;
  selectedAnswer: string | null;
  isCorrect: boolean;
  guessed?: boolean;
  mode: AttemptMode;
}

type DataSource = 'local' | 'cloud';

interface ProgressContextValue {
  ready: boolean;
  supabaseEnabled: boolean;
  user: User | null;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
  dataSource: DataSource;
  syncError: string | null;
  isAdmin: boolean;
  isBanned: boolean;
  banReason: string | null;
  attempts: Attempt[];
  reviewQueue: ReviewItem[];
  questionProgress: QuestionProgressEntry[];
  saveAttempt: (input: AttemptInput) => Promise<Attempt>;
  recordAnswer: (input: RecordAnswerInput) => Promise<void>;
  removeReviewItem: (paperId: string, questionId: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  updateAvatarUrl: (url: string) => Promise<void>;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readLocalState(): LocalState {
  if (typeof window === 'undefined') return { attempts: [], reviewQueue: [], questionProgress: [] };
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return { attempts: [], reviewQueue: [], questionProgress: [] };
    const parsed = JSON.parse(raw) as Partial<LocalState>;
    const attempts = Array.isArray(parsed.attempts)
      ? parsed.attempts.filter(
          (attempt): attempt is Attempt =>
            Boolean(attempt) &&
            typeof attempt.id === 'string' &&
            Array.isArray(attempt.answers),
        )
      : [];
    const reviewQueue = Array.isArray(parsed.reviewQueue)
      ? parsed.reviewQueue.filter(
          (item): item is ReviewItem =>
            Boolean(item) &&
            typeof item.questionId === 'string' &&
            typeof item.paperId === 'string',
        )
      : [];
    const questionProgress = Array.isArray(parsed.questionProgress)
      ? parsed.questionProgress.filter(
          (item): item is QuestionProgressEntry =>
            Boolean(item) &&
            typeof item.questionId === 'string' &&
            typeof item.paperId === 'string',
        )
      : [];
    return { attempts, reviewQueue, questionProgress };
  } catch {
    return { attempts: [], reviewQueue: [], questionProgress: [] };
  }
}

function writeLocalState(state: LocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (for example in private mode).
  }
}

function readLocalName(): string {
  if (typeof window === 'undefined') return DEFAULT_LOCAL_NAME;
  return window.localStorage.getItem(LOCAL_NAME_KEY)?.trim() || DEFAULT_LOCAL_NAME;
}

const queueKey = (paperId: string, questionId: string) => `${paperId}::${questionId}`;

/**
 * Review-list rules for one answer:
 * - a wrong answer is added to the list, or its miss count goes up;
 * - an answer marked "Guessed / not sure" is added (or kept) even when it is correct;
 * - review session: a correct answer that was not guessed clears the question.
 */
function applySingleAnswer(
  current: ReviewItem[],
  paperId: string,
  questionId: string,
  isCorrect: boolean,
  guessed: boolean,
  mode: AttemptMode,
  at: string,
): ReviewItem[] {
  let next = current.map((item) => ({ ...item }));
  const index = next.findIndex(
    (item) => item.paperId === paperId && item.questionId === questionId,
  );

  if (isCorrect) {
    if (guessed) {
      if (index >= 0) {
        next[index] = { ...next[index], guessed: true, lastWrongAt: at };
      } else {
        next.push({ paperId, questionId, wrongCount: 1, lastWrongAt: at, guessed: true });
      }
      return next;
    }
    if (mode === 'review' && index >= 0) {
      next = next.filter((_, i) => i !== index);
    }
    return next;
  }

  if (index >= 0) {
    next[index] = {
      ...next[index],
      wrongCount: next[index].wrongCount + 1,
      lastWrongAt: at,
      guessed: false,
    };
  } else {
    next.push({ paperId, questionId, wrongCount: 1, lastWrongAt: at });
  }
  return next;
}

/**
 * Applies the review-list rules for one completed session:
 * - practice and mock: every wrong answer is added to the list, or its count goes up;
 * - review: a correct answer clears the question, a wrong answer keeps it and raises the count.
 */
function applyReviewChanges(current: ReviewItem[], input: AttemptInput): ReviewItem[] {
  let next = current;
  for (const answer of input.answers) {
    // Written Section C answers are self-marked and are not part of the review list.
    if (answer.isWritten) continue;
    next = applySingleAnswer(
      next,
      input.paperId,
      answer.questionId,
      answer.isCorrect,
      Boolean(answer.guessed),
      input.mode,
      input.completedAt,
    );
  }
  return next;
}

function friendlyError(error: unknown): string {
  const fallback = 'Something went wrong. Please try again.';
  let raw = fallback;
  if (error instanceof Error) raw = error.message;
  else if (error && typeof error === 'object' && 'message' in error) {
    raw = String((error as { message: unknown }).message);
  }
  if (
    /relation .* does not exist|could not find the table|schema cache|does not exist/i.test(raw)
  ) {
    return 'The cloud tables were not found. Run supabase/schema.sql in your Supabase project, then try again.';
  }
  if (/Invalid login credentials/i.test(raw)) return 'The email or password is not correct.';
  if (/Email not confirmed/i.test(raw)) {
    return 'Check your email and confirm your address before signing in.';
  }
  if (/User already registered/i.test(raw)) {
    return 'An account already exists for this email. Sign in instead.';
  }
  if (/Password should be at least/i.test(raw)) {
    return 'Use a password with at least 6 characters.';
  }
  if (/Failed to fetch|NetworkError|fetch failed/i.test(raw)) {
    return 'Could not reach Supabase. Check your internet connection and try again.';
  }
  return raw || fallback;
}

function nameFromUser(user: User): string {
  const metaName = user.user_metadata?.display_name;
  if (typeof metaName === 'string' && metaName.trim()) return metaName.trim();
  return user.email?.split('@')[0] || 'Student';
}

interface AttemptRow {
  id: string;
  paper_id: string;
  mode: Attempt['mode'];
  topic_id: string | null;
  started_at: string;
  completed_at: string;
  score: number;
  total: number;
  duration_seconds: number | null;
}

interface AnswerRow {
  attempt_id: string;
  question_id: string;
  selected_answer: string | null;
  is_correct: boolean;
  awarded_marks?: number | null;
  max_marks?: number | null;
  is_written?: boolean | null;
  guessed?: boolean | null;
}

interface QueueRow {
  paper_id: string;
  question_id: string;
  wrong_count: number;
  last_wrong_at: string;
  guessed?: boolean | null;
}

interface ProgressRow {
  paper_id: string;
  question_id: string;
  topic_id: string | null;
  selected_answer: string | null;
  is_correct: boolean;
  guessed?: boolean | null;
  answered_at: string;
}

interface ProfileRow {
  display_name?: string | null;
  avatar_url?: string | null;
  role?: string | null;
  banned?: boolean | null;
  ban_reason?: string | null;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState(DEFAULT_LOCAL_NAME);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [banReason, setBanReason] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [reviewQueue, setReviewQueue] = useState<ReviewItem[]>([]);
  const [questionProgress, setQuestionProgress] = useState<QuestionProgressEntry[]>([]);

  const attemptsRef = useRef<Attempt[]>([]);
  const reviewQueueRef = useRef<ReviewItem[]>([]);
  const progressRef = useRef<QuestionProgressEntry[]>([]);
  const mountedRef = useRef(false);
  const loadedUserIdRef = useRef<string | null | undefined>(undefined);

  const commitLocal = useCallback((changes: Partial<LocalState>) => {
    const state: LocalState = {
      attempts: changes.attempts ?? attemptsRef.current,
      reviewQueue: changes.reviewQueue ?? reviewQueueRef.current,
      questionProgress: changes.questionProgress ?? progressRef.current,
    };
    attemptsRef.current = state.attempts;
    reviewQueueRef.current = state.reviewQueue;
    progressRef.current = state.questionProgress;
    setAttempts(state.attempts);
    setReviewQueue(state.reviewQueue);
    setQuestionProgress(state.questionProgress);
    writeLocalState(state);
  }, []);

  const loadCloudData = useCallback(async (nextUser: User) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSyncError(null);
    const [attemptsResult, answersResult, queueInitial] = await Promise.all([
      supabase
        .from('attempts')
        .select('id, paper_id, mode, topic_id, started_at, completed_at, score, total, duration_seconds')
        .eq('user_id', nextUser.id)
        .order('completed_at', { ascending: false }),
      supabase
        .from('attempt_answers')
        .select('*')
        .eq('user_id', nextUser.id),
      supabase
        .from('review_queue')
        .select('paper_id, question_id, wrong_count, last_wrong_at, guessed')
        .eq('user_id', nextUser.id)
        .order('last_wrong_at', { ascending: false }),
    ]);
    // Keep working if the optional "guessed" column has not been added yet.
    let queueData = (queueInitial.data as QueueRow[] | null) ?? null;
    let queueError = queueInitial.error;
    if (queueError) {
      const retry = await supabase
        .from('review_queue')
        .select('paper_id, question_id, wrong_count, last_wrong_at')
        .eq('user_id', nextUser.id)
        .order('last_wrong_at', { ascending: false });
      queueData = (retry.data as QueueRow[] | null) ?? null;
      queueError = retry.error;
    }
    // Live per-question progress is optional: ignore the error if the table does not exist yet.
    const progressResult = await supabase
      .from('question_progress')
      .select('paper_id, question_id, topic_id, selected_answer, is_correct, guessed, answered_at')
      .eq('user_id', nextUser.id);

    // Ask for the admin columns first. Fall back to the basic profile if the schema has not been re-run yet.
    const fullProfile = await supabase
      .from('profiles')
      .select('display_name, avatar_url, role, banned, ban_reason')
      .eq('id', nextUser.id)
      .maybeSingle();
    let profileData = (fullProfile.data as ProfileRow | null) ?? null;
    let profileError = fullProfile.error;
    if (profileError) {
      const basicProfile = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', nextUser.id)
        .maybeSingle();
      profileData = (basicProfile.data as ProfileRow | null) ?? null;
      profileError = basicProfile.error;
    }

    if (!mountedRef.current) return;

    const firstError =
      attemptsResult.error ?? answersResult.error ?? queueError ?? profileError;

    if (firstError) {
      const local = readLocalState();
      attemptsRef.current = local.attempts;
      reviewQueueRef.current = local.reviewQueue;
      progressRef.current = [];
      setAttempts(local.attempts);
      setReviewQueue(local.reviewQueue);
      setQuestionProgress([]);
      setSyncError(friendlyError(firstError));
      setDisplayName(profileData?.display_name || nameFromUser(nextUser));
      setIsAdmin(false);
      setIsBanned(false);
      setBanReason(null);
      return;
    }

    const answersByAttempt = new Map<string, Attempt['answers']>();
    for (const row of (answersResult.data ?? []) as AnswerRow[]) {
      const list = answersByAttempt.get(row.attempt_id) ?? [];
      list.push({
        questionId: row.question_id,
        selectedAnswer: row.selected_answer,
        isCorrect: row.is_correct,
        ...(row.awarded_marks != null ? { awardedMarks: row.awarded_marks } : {}),
        ...(row.max_marks != null ? { maxMarks: row.max_marks } : {}),
        ...(row.is_written ? { isWritten: true } : {}),
        ...(row.guessed ? { guessed: true } : {}),
      });
      answersByAttempt.set(row.attempt_id, list);
    }

    const loadedAttempts: Attempt[] = ((attemptsResult.data ?? []) as AttemptRow[]).map((row) => ({
      id: row.id,
      paperId: row.paper_id,
      mode: row.mode,
      topicId: row.topic_id,
      startedAt: row.started_at,
      completedAt: row.completed_at,
      score: row.score,
      total: row.total,
      durationSeconds: row.duration_seconds ?? 0,
      answers: answersByAttempt.get(row.id) ?? [],
    }));

    const loadedQueue: ReviewItem[] = (queueData ?? []).map((row) => ({
      paperId: row.paper_id,
      questionId: row.question_id,
      wrongCount: row.wrong_count,
      lastWrongAt: row.last_wrong_at,
      ...(row.guessed ? { guessed: true } : {}),
    }));

    const loadedProgress: QuestionProgressEntry[] = progressResult.error
      ? []
      : ((progressResult.data ?? []) as ProgressRow[]).map((row) => ({
          paperId: row.paper_id,
          questionId: row.question_id,
          topicId: row.topic_id,
          selectedAnswer: row.selected_answer,
          isCorrect: row.is_correct,
          ...(row.guessed ? { guessed: true } : {}),
          answeredAt: row.answered_at,
        }));

    attemptsRef.current = loadedAttempts;
    reviewQueueRef.current = loadedQueue;
    progressRef.current = loadedProgress;
    setAttempts(loadedAttempts);
    setReviewQueue(loadedQueue);
    setQuestionProgress(loadedProgress);
    const profileName = profileData?.display_name?.trim();
    setDisplayName(profileName || nameFromUser(nextUser));
    setAvatarUrl(profileData?.avatar_url ?? null);
    setIsAdmin(profileData?.role === 'admin');
    setIsBanned(Boolean(profileData?.banned));
    setBanReason(profileData?.ban_reason?.trim() || null);
  }, []);

  const applyUser = useCallback(
    async (nextUser: User | null) => {
      const nextId = nextUser?.id ?? null;
      if (loadedUserIdRef.current === nextId) return;
      loadedUserIdRef.current = nextId;
      setUser(nextUser);

      if (nextUser) {
        setDataSource('cloud');
        setReady(false);
        setDisplayName(nameFromUser(nextUser));
        setIsAdmin(false);
        setIsBanned(false);
        setBanReason(null);
        await loadCloudData(nextUser);
        if (mountedRef.current) setReady(true);
        return;
      }

      const local = readLocalState();
      if (!mountedRef.current) return;
      setDataSource('local');
      setSyncError(null);
      setIsAdmin(false);
      setIsBanned(false);
      setBanReason(null);
      setDisplayName(readLocalName());
      commitLocal(local);
      setReady(true);
    },
    [commitLocal, loadCloudData],
  );

  useEffect(() => {
    mountedRef.current = true;
    const supabase = getSupabaseClient();
    let cancelled = false;

    if (!supabase) {
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        setDataSource('local');
        setIsAdmin(false);
        setIsBanned(false);
        setBanReason(null);
        setDisplayName(readLocalName());
        commitLocal(readLocalState());
        setReady(true);
      }, 0);
      return () => {
        cancelled = true;
        mountedRef.current = false;
        window.clearTimeout(timer);
      };
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!cancelled) void applyUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (!cancelled) void applyUser(null);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer calls that use the Supabase client; the auth callback must stay synchronous.
      setTimeout(() => {
        if (!cancelled) void applyUser(session?.user ?? null);
      }, 0);
    });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      listener.subscription.unsubscribe();
    };
  }, [applyUser, commitLocal]);

  const saveAttempt = useCallback(
    async (input: AttemptInput): Promise<Attempt> => {
      const supabase = getSupabaseClient();

      if (dataSource === 'cloud' && user && supabase) {
        const previousQueue = reviewQueueRef.current;
        const nextQueue = input.skipReviewUpdate
          ? previousQueue
          : applyReviewChanges(previousQueue, input);

        const { data: inserted, error: insertError } = await supabase
          .from('attempts')
          .insert({
            user_id: user.id,
            paper_id: input.paperId,
            mode: input.mode,
            topic_id: input.topicId,
            started_at: input.startedAt,
            completed_at: input.completedAt,
            score: input.score,
            total: input.total,
            duration_seconds: input.durationSeconds,
          })
          .select('id')
          .single();

        if (insertError || !inserted) {
          const message = friendlyError(insertError);
          setSyncError(message);
          throw new Error(message);
        }

        const attemptId = inserted.id as string;

        try {
          const baseRows = input.answers.map((answer) => ({
            attempt_id: attemptId,
            user_id: user.id,
            question_id: answer.questionId,
            selected_answer: answer.selectedAnswer,
            is_correct: answer.isCorrect,
          }));
          const hasWritten = input.answers.some((answer) => answer.isWritten);
          const hasGuessed = input.answers.some((answer) => answer.guessed);
          let answersError = null;
          if (hasWritten || hasGuessed) {
            const full = await supabase.from('attempt_answers').insert(
              input.answers.map((answer, index) => ({
                ...baseRows[index],
                awarded_marks: answer.awardedMarks ?? null,
                max_marks: answer.maxMarks ?? null,
                is_written: Boolean(answer.isWritten),
                guessed: Boolean(answer.guessed),
              })),
            );
            answersError = full.error;
            // Keep working if the optional columns have not been added yet.
            if (answersError) {
              const retry = await supabase.from('attempt_answers').insert(baseRows);
              answersError = retry.error;
            }
          } else {
            const result = await supabase.from('attempt_answers').insert(baseRows);
            answersError = result.error;
          }
          if (answersError) throw answersError;

          const previousByKey = new Map(
            previousQueue.map((item) => [queueKey(item.paperId, item.questionId), item]),
          );
          const nextByKey = new Map(
            nextQueue.map((item) => [queueKey(item.paperId, item.questionId), item]),
          );
          for (const answer of input.answers) {
            const key = queueKey(input.paperId, answer.questionId);
            const before = previousByKey.get(key);
            const after = nextByKey.get(key);

            if (!after && before) {
              const { error } = await supabase
                .from('review_queue')
                .delete()
                .eq('user_id', user.id)
                .eq('paper_id', input.paperId)
                .eq('question_id', answer.questionId);
              if (error) throw error;
            } else if (after && (!before || before.wrongCount !== after.wrongCount || Boolean(before.guessed) !== Boolean(after.guessed))) {
              const { error } = await supabase.from('review_queue').upsert(
                {
                  user_id: user.id,
                  paper_id: after.paperId,
                  question_id: after.questionId,
                  wrong_count: after.wrongCount,
                  last_wrong_at: after.lastWrongAt,
                  guessed: Boolean(after.guessed),
                },
                { onConflict: 'user_id,paper_id,question_id' },
              );
              if (error && !/guessed/i.test(error.message)) throw error;
            }
          }

          const attempt: Attempt = { id: attemptId, ...input };
          const nextAttempts = [attempt, ...attemptsRef.current];
          attemptsRef.current = nextAttempts;
          reviewQueueRef.current = nextQueue;
          setAttempts(nextAttempts);
          setReviewQueue(nextQueue);
          setSyncError(null);
          return attempt;
        } catch (error) {
          // Do not leave a half-saved attempt in the account.
          await supabase.from('attempts').delete().eq('id', attemptId);
          const message = friendlyError(error);
          setSyncError(message);
          throw new Error(message);
        }
      }

      const attempt: Attempt = { id: makeId(), ...input };
      const nextQueue = input.skipReviewUpdate
        ? reviewQueueRef.current
        : applyReviewChanges(reviewQueueRef.current, input);
      const nextAttempts = [attempt, ...attemptsRef.current];
      commitLocal({ attempts: nextAttempts, reviewQueue: nextQueue });
      return attempt;
    },
    [commitLocal, dataSource, user],
  );

  /**
   * Saves one answer straight away (progress and review list), even if the
   * learner leaves the session before the last question.
   */
  const recordAnswer = useCallback(
    async (input: RecordAnswerInput): Promise<void> => {
      const answeredAt = new Date().toISOString();
      const entry: QuestionProgressEntry = {
        paperId: input.paperId,
        questionId: input.questionId,
        topicId: input.topicId,
        selectedAnswer: input.selectedAnswer,
        isCorrect: input.isCorrect,
        ...(input.guessed ? { guessed: true } : {}),
        answeredAt,
      };
      const nextProgress = [
        ...progressRef.current.filter(
          (item) => !(item.paperId === input.paperId && item.questionId === input.questionId),
        ),
        entry,
      ];
      const previousQueue = reviewQueueRef.current;
      const nextQueue = applySingleAnswer(
        previousQueue,
        input.paperId,
        input.questionId,
        input.isCorrect,
        Boolean(input.guessed),
        input.mode,
        answeredAt,
      );

      const supabase = getSupabaseClient();
      if (dataSource === 'cloud' && user && supabase) {
        progressRef.current = nextProgress;
        reviewQueueRef.current = nextQueue;
        setQuestionProgress(nextProgress);
        setReviewQueue(nextQueue);
        try {
          const progressSave = await supabase.from('question_progress').upsert(
            {
              user_id: user.id,
              paper_id: input.paperId,
              question_id: input.questionId,
              topic_id: input.topicId,
              selected_answer: input.selectedAnswer,
              is_correct: input.isCorrect,
              guessed: Boolean(input.guessed),
              answered_at: answeredAt,
            },
            { onConflict: 'user_id,paper_id,question_id' },
          );
          if (progressSave.error && !/guessed/i.test(progressSave.error.message)) {
            throw progressSave.error;
          }

          const key = queueKey(input.paperId, input.questionId);
          const before = previousQueue.find(
            (item) => queueKey(item.paperId, item.questionId) === key,
          );
          const after = nextQueue.find((item) => queueKey(item.paperId, item.questionId) === key);
          if (!after && before) {
            const { error } = await supabase
              .from('review_queue')
              .delete()
              .eq('user_id', user.id)
              .eq('paper_id', input.paperId)
              .eq('question_id', input.questionId);
            if (error) throw error;
          } else if (
            after &&
            (!before ||
              before.wrongCount !== after.wrongCount ||
              Boolean(before.guessed) !== Boolean(after.guessed))
          ) {
            const { error } = await supabase.from('review_queue').upsert(
              {
                user_id: user.id,
                paper_id: after.paperId,
                question_id: after.questionId,
                wrong_count: after.wrongCount,
                last_wrong_at: after.lastWrongAt,
                guessed: Boolean(after.guessed),
              },
              { onConflict: 'user_id,paper_id,question_id' },
            );
            if (error && !/guessed/i.test(error.message)) throw error;
          }
          setSyncError(null);
        } catch (error) {
          setSyncError(friendlyError(error));
        }
        return;
      }

      commitLocal({ reviewQueue: nextQueue, questionProgress: nextProgress });
    },
    [commitLocal, dataSource, user],
  );

  const removeReviewItem = useCallback(
    async (paperId: string, questionId: string): Promise<void> => {
      const supabase = getSupabaseClient();
      if (dataSource === 'cloud' && user && supabase) {
        const { error } = await supabase
          .from('review_queue')
          .delete()
          .eq('user_id', user.id)
          .eq('paper_id', paperId)
          .eq('question_id', questionId);
        if (error) {
          const message = friendlyError(error);
          setSyncError(message);
          throw new Error(message);
        }
        const nextQueue = reviewQueueRef.current.filter(
          (item) => !(item.paperId === paperId && item.questionId === questionId),
        );
        reviewQueueRef.current = nextQueue;
        setReviewQueue(nextQueue);
        return;
      }

      const nextQueue = reviewQueueRef.current.filter(
        (item) => !(item.paperId === paperId && item.questionId === questionId),
      );
      commitLocal({ attempts: attemptsRef.current, reviewQueue: nextQueue });
    },
    [commitLocal, dataSource, user],
  );

  const updateDisplayName = useCallback(
    async (name: string): Promise<void> => {
      const clean = name.trim().slice(0, 40);
      if (!clean) throw new Error('Please enter a name.');
      const supabase = getSupabaseClient();
      if (dataSource === 'cloud' && user && supabase) {
        // Users can update only display_name, so do not upsert (it also updates id).
        const { data, error } = await supabase
          .from('profiles')
          .update({ display_name: clean })
          .eq('id', user.id)
          .select('id');
        if (error) {
          const message = friendlyError(error);
          setSyncError(message);
          throw new Error(message);
        }
        if (!data || data.length === 0) {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({ id: user.id, display_name: clean });
          if (insertError) {
            const message = friendlyError(insertError);
            setSyncError(message);
            throw new Error(message);
          }
        }
      } else if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_NAME_KEY, clean);
      }
      setDisplayName(clean);
    },
    [dataSource, user],
  );

  const updateAvatarUrl = useCallback(
    async (url: string): Promise<void> => {
      const supabase = getSupabaseClient();
      if (dataSource === 'cloud' && user && supabase) {
        // Update only avatar_url: the profile insert/update privileges are limited to
        // display_name and avatar_url, so a full upsert is rejected.
        const { error } = await supabase
          .from('profiles')
          .update({ avatar_url: url })
          .eq('id', user.id);
        if (error) {
          const message = friendlyError(error);
          setSyncError(message);
          throw new Error(message);
        }
      }
      setAvatarUrl(url);
    },
    [dataSource, user],
  );

  const refresh = useCallback(async (): Promise<void> => {
    const supabase = getSupabaseClient();
    if (dataSource === 'cloud' && user && supabase) {
      await loadCloudData(user);
      return;
    }
    const local = readLocalState();
    commitLocal(local);
  }, [commitLocal, dataSource, loadCloudData, user]);

  const signOut = useCallback(async (): Promise<void> => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    await applyUser(null);
  }, [applyUser]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      ready,
      supabaseEnabled: isSupabaseConfigured,
      user,
      email: user?.email ?? null,
      displayName,
      avatarUrl,
      dataSource,
      syncError,
      isAdmin,
      isBanned,
      banReason,
      attempts,
      reviewQueue,
      questionProgress,
      saveAttempt,
      recordAnswer,
      removeReviewItem,
      updateDisplayName,
      updateAvatarUrl,
      refresh,
      signOut,
    }),
    [
      ready,
      user,
      displayName,
      avatarUrl,
      dataSource,
      syncError,
      isAdmin,
      isBanned,
      banReason,
      attempts,
      reviewQueue,
      questionProgress,
      saveAttempt,
      recordAnswer,
      removeReviewItem,
      updateDisplayName,
      updateAvatarUrl,
      refresh,
      signOut,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used inside ProgressProvider.');
  }
  return context;
}

export function useAuth() {
  const { user, email, signOut, isAdmin, isBanned, banReason } = useProgress();
  return { user, email, signOut, isAdmin, isBanned, banReason };
}

export function useProfile() {
  const { displayName, avatarUrl, updateDisplayName, updateAvatarUrl } = useProgress();
  return { displayName, avatarUrl, updateDisplayName, updateAvatarUrl };
}
