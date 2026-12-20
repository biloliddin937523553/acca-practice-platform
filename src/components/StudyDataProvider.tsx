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
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { StudyPaperId } from '@/data/study/types';

export type Confidence = 'high' | 'medium' | 'low';

export interface SectionProgress {
  confidence: Confidence | null;
  readAt: string | null;
  updatedAt: string | null;
}

export interface SectionNote {
  body: string;
  updatedAt: string;
}

export interface StudyBookmark {
  paper: StudyPaperId;
  sectionId: string;
  createdAt: string;
}

export interface StudyHighlight {
  id: string;
  paper: StudyPaperId;
  sectionId: string;
  quote: string;
  createdAt: string;
}

interface StudyLocalState {
  progress: Record<string, SectionProgress>;
  notes: Record<string, SectionNote>;
  bookmarks: StudyBookmark[];
  highlights: StudyHighlight[];
}

interface StudyDataContextValue {
  ready: boolean;
  /** "cloud" when the signed-in user's rows are loaded from Supabase. */
  dataSource: 'local' | 'cloud';
  supabaseEnabled: boolean;
  signedIn: boolean;
  syncError: string | null;
  progress: Record<string, SectionProgress>;
  notes: Record<string, SectionNote>;
  bookmarks: StudyBookmark[];
  highlights: StudyHighlight[];
  progressKey: (paper: StudyPaperId, sectionId: string) => string;
  setConfidence: (paper: StudyPaperId, sectionId: string, confidence: Confidence) => Promise<void>;
  markRead: (paper: StudyPaperId, sectionId: string) => Promise<void>;
  saveNote: (paper: StudyPaperId, sectionId: string, body: string) => Promise<void>;
  toggleBookmark: (paper: StudyPaperId, sectionId: string) => Promise<void>;
  addHighlight: (paper: StudyPaperId, sectionId: string, quote: string) => Promise<void>;
  removeHighlight: (id: string) => Promise<void>;
}

const LOCAL_KEY = 'reconcile-study-hub-v1';

const EMPTY_STATE: StudyLocalState = { progress: {}, notes: {}, bookmarks: [], highlights: [] };

const StudyDataContext = createContext<StudyDataContextValue | null>(null);

const keyOf = (paper: StudyPaperId, sectionId: string) => `${paper}:${sectionId}`;

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readLocalState(): StudyLocalState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyLocalState>;
    return {
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

function writeLocalState(state: StudyLocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (for example in private mode).
  }
}

function studyErrorMessage(error: unknown): string {
  let raw = 'Something went wrong. Please try again.';
  if (error instanceof Error) raw = error.message;
  else if (error && typeof error === 'object' && 'message' in error) {
    raw = String((error as { message: unknown }).message);
  }
  if (
    /relation .* does not exist|could not find the table|schema cache|does not exist/i.test(raw)
  ) {
    return 'The study tables were not found. Run the latest supabase/schema.sql in Supabase. Until then, your study data is saved in this browser only.';
  }
  if (/Failed to fetch|NetworkError|fetch failed/i.test(raw)) {
    return 'Could not reach Supabase. Your study data is saved in this browser only for now.';
  }
  return raw;
}

interface ProgressRow {
  paper_id: StudyPaperId;
  section_id: string;
  confidence: Confidence | null;
  read_at: string | null;
  updated_at: string | null;
}

interface NoteRow {
  paper_id: StudyPaperId;
  section_id: string;
  body: string;
  updated_at: string | null;
}

interface BookmarkRow {
  paper_id: StudyPaperId;
  section_id: string;
  created_at: string;
}

interface HighlightRow {
  id: string;
  paper_id: StudyPaperId;
  section_id: string;
  quote: string;
  created_at: string;
}

/**
 * Per-user Study Hub data: confidence ratings, read marks, private notes,
 * bookmarks and highlights. Rows live in Supabase (RLS: own rows only) when
 * the user is signed in. Otherwise the same data is kept in this browser.
 */
export function StudyDataProvider({ children }: { children: ReactNode }) {
  const { ready: progressReady, user, supabaseEnabled } = useProgress();

  const [ready, setReady] = useState(false);
  const [dataSource, setDataSource] = useState<'local' | 'cloud'>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [state, setState] = useState<StudyLocalState>(EMPTY_STATE);

  const stateRef = useRef<StudyLocalState>(EMPTY_STATE);
  const cloudOkRef = useRef(false);
  const loadedUserRef = useRef<string | null | undefined>(undefined);
  const mountedRef = useRef(true);

  const commit = useCallback((next: StudyLocalState, persistLocal: boolean) => {
    stateRef.current = next;
    setState(next);
    if (persistLocal) writeLocalState(next);
  }, []);

  const update = useCallback(
    (recipe: (current: StudyLocalState) => StudyLocalState) => {
      const next = recipe(stateRef.current);
      commit(next, !cloudOkRef.current);
      return next;
    },
    [commit],
  );

  const loadFor = useCallback(
    async (nextUserId: string | null) => {
      setSyncError(null);

      if (!nextUserId) {
        cloudOkRef.current = false;
        setDataSource('local');
        commit(readLocalState(), false);
        setReady(true);
        return;
      }

      const supabase = getSupabaseClient();
      if (!supabase) {
        cloudOkRef.current = false;
        setDataSource('local');
        commit(readLocalState(), false);
        setReady(true);
        return;
      }

      const [progressResult, notesResult, bookmarksResult, highlightsResult] = await Promise.all([
        supabase
          .from('study_progress')
          .select('paper_id, section_id, confidence, read_at, updated_at')
          .eq('user_id', nextUserId),
        supabase
          .from('study_notes')
          .select('paper_id, section_id, body, updated_at')
          .eq('user_id', nextUserId),
        supabase
          .from('study_bookmarks')
          .select('paper_id, section_id, created_at')
          .eq('user_id', nextUserId),
        supabase
          .from('study_highlights')
          .select('id, paper_id, section_id, quote, created_at')
          .eq('user_id', nextUserId),
      ]);

      if (!mountedRef.current) return;

      const firstError =
        progressResult.error ?? notesResult.error ?? bookmarksResult.error ?? highlightsResult.error;

      if (firstError) {
        // Keep the Study Hub usable: fall back to this browser until the SQL is run.
        cloudOkRef.current = false;
        setDataSource('local');
        setSyncError(studyErrorMessage(firstError));
        commit(readLocalState(), false);
        setReady(true);
        return;
      }

      const loaded: StudyLocalState = { progress: {}, notes: {}, bookmarks: [], highlights: [] };
      for (const row of (progressResult.data ?? []) as ProgressRow[]) {
        loaded.progress[keyOf(row.paper_id, row.section_id)] = {
          confidence: row.confidence,
          readAt: row.read_at,
          updatedAt: row.updated_at,
        };
      }
      for (const row of (notesResult.data ?? []) as NoteRow[]) {
        loaded.notes[keyOf(row.paper_id, row.section_id)] = {
          body: row.body,
          updatedAt: row.updated_at ?? '',
        };
      }
      loaded.bookmarks = ((bookmarksResult.data ?? []) as BookmarkRow[]).map((row) => ({
        paper: row.paper_id,
        sectionId: row.section_id,
        createdAt: row.created_at,
      }));
      loaded.highlights = ((highlightsResult.data ?? []) as HighlightRow[]).map((row) => ({
        id: row.id,
        paper: row.paper_id,
        sectionId: row.section_id,
        quote: row.quote,
        createdAt: row.created_at,
      }));

      cloudOkRef.current = true;
      setDataSource('cloud');
      commit(loaded, false);
      setReady(true);
    },
    [commit],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!progressReady) return;
    const nextUserId = user?.id ?? null;
    if (loadedUserRef.current === nextUserId) return;
    loadedUserRef.current = nextUserId;
    setReady(false);
    const timer = window.setTimeout(() => {
      void loadFor(nextUserId).catch((error: unknown) => {
        if (!mountedRef.current) return;
        cloudOkRef.current = false;
        setDataSource('local');
        setSyncError(studyErrorMessage(error));
        commit(readLocalState(), false);
        setReady(true);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [commit, loadFor, progressReady, user?.id]);

  const setConfidence = useCallback(
    async (paper: StudyPaperId, sectionId: string, confidence: Confidence) => {
      const now = new Date().toISOString();
      const key = keyOf(paper, sectionId);
      const previous = stateRef.current.progress[key];
      const entry: SectionProgress = {
        confidence,
        readAt: previous?.readAt ?? now,
        updatedAt: now,
      };
      update((current) => ({
        ...current,
        progress: { ...current.progress, [key]: entry },
      }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase.from('study_progress').upsert(
        {
          user_id: user.id,
          paper_id: paper,
          section_id: sectionId,
          confidence: entry.confidence,
          read_at: entry.readAt,
          updated_at: entry.updatedAt,
        },
        { onConflict: 'user_id,paper_id,section_id' },
      );
      if (error) setSyncError(studyErrorMessage(error));
    },
    [update, user],
  );

  const markRead = useCallback(
    async (paper: StudyPaperId, sectionId: string) => {
      const key = keyOf(paper, sectionId);
      const previous = stateRef.current.progress[key];
      if (previous?.readAt) return;
      const now = new Date().toISOString();
      const entry: SectionProgress = {
        confidence: previous?.confidence ?? null,
        readAt: now,
        updatedAt: now,
      };
      update((current) => ({
        ...current,
        progress: { ...current.progress, [key]: entry },
      }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase.from('study_progress').upsert(
        {
          user_id: user.id,
          paper_id: paper,
          section_id: sectionId,
          confidence: entry.confidence,
          read_at: entry.readAt,
          updated_at: entry.updatedAt,
        },
        { onConflict: 'user_id,paper_id,section_id' },
      );
      if (error) setSyncError(studyErrorMessage(error));
    },
    [update, user],
  );

  const saveNote = useCallback(
    async (paper: StudyPaperId, sectionId: string, body: string) => {
      const key = keyOf(paper, sectionId);
      const clean = body.trim();
      const now = new Date().toISOString();

      if (!clean) {
        update((current) => {
          const notes = { ...current.notes };
          delete notes[key];
          return { ...current, notes };
        });
        if (!cloudOkRef.current || !user) return;
        const supabase = getSupabaseClient();
        if (!supabase) return;
        const { error } = await supabase
          .from('study_notes')
          .delete()
          .eq('user_id', user.id)
          .eq('paper_id', paper)
          .eq('section_id', sectionId);
        if (error) setSyncError(studyErrorMessage(error));
        return;
      }

      update((current) => ({
        ...current,
        notes: { ...current.notes, [key]: { body: clean, updatedAt: now } },
      }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase.from('study_notes').upsert(
        {
          user_id: user.id,
          paper_id: paper,
          section_id: sectionId,
          body: clean,
          updated_at: now,
        },
        { onConflict: 'user_id,paper_id,section_id' },
      );
      if (error) setSyncError(studyErrorMessage(error));
    },
    [update, user],
  );

  const toggleBookmark = useCallback(
    async (paper: StudyPaperId, sectionId: string) => {
      const existing = stateRef.current.bookmarks.find(
        (item) => item.paper === paper && item.sectionId === sectionId,
      );
      if (existing) {
        update((current) => ({
          ...current,
          bookmarks: current.bookmarks.filter(
            (item) => !(item.paper === paper && item.sectionId === sectionId),
          ),
        }));
        if (!cloudOkRef.current || !user) return;
        const supabase = getSupabaseClient();
        if (!supabase) return;
        const { error } = await supabase
          .from('study_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('paper_id', paper)
          .eq('section_id', sectionId);
        if (error) setSyncError(studyErrorMessage(error));
        return;
      }

      const bookmark: StudyBookmark = {
        paper,
        sectionId,
        createdAt: new Date().toISOString(),
      };
      update((current) => ({ ...current, bookmarks: [bookmark, ...current.bookmarks] }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase.from('study_bookmarks').upsert(
        {
          user_id: user.id,
          paper_id: paper,
          section_id: sectionId,
          created_at: bookmark.createdAt,
        },
        { onConflict: 'user_id,paper_id,section_id' },
      );
      if (error) setSyncError(studyErrorMessage(error));
    },
    [update, user],
  );

  const addHighlight = useCallback(
    async (paper: StudyPaperId, sectionId: string, quote: string) => {
      const clean = quote.replace(/\s+/g, ' ').trim().slice(0, 600);
      if (!clean) return;
      const duplicate = stateRef.current.highlights.find(
        (item) => item.paper === paper && item.sectionId === sectionId && item.quote === clean,
      );
      if (duplicate) return;
      const highlight: StudyHighlight = {
        id: makeId(),
        paper,
        sectionId,
        quote: clean,
        createdAt: new Date().toISOString(),
      };
      update((current) => ({ ...current, highlights: [highlight, ...current.highlights] }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { data, error } = await supabase
        .from('study_highlights')
        .insert({
          id: highlight.id,
          user_id: user.id,
          paper_id: paper,
          section_id: sectionId,
          quote: highlight.quote,
          created_at: highlight.createdAt,
        })
        .select('id')
        .single();
      if (error) {
        // Older schema may not allow a client-supplied id. Retry and keep the server id.
        const retry = await supabase
          .from('study_highlights')
          .insert({
            user_id: user.id,
            paper_id: paper,
            section_id: sectionId,
            quote: highlight.quote,
            created_at: highlight.createdAt,
          })
          .select('id')
          .single();
        if (retry.error) {
          setSyncError(studyErrorMessage(retry.error));
          return;
        }
        const serverId = (retry.data as { id: string } | null)?.id;
        if (serverId && serverId !== highlight.id) {
          update((current) => ({
            ...current,
            highlights: current.highlights.map((item) =>
              item.id === highlight.id ? { ...item, id: serverId } : item,
            ),
          }));
        }
        return;
      }
      void data;
    },
    [update, user],
  );

  const removeHighlight = useCallback(
    async (id: string) => {
      update((current) => ({
        ...current,
        highlights: current.highlights.filter((item) => item.id !== id),
      }));
      if (!cloudOkRef.current || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase
        .from('study_highlights')
        .delete()
        .eq('user_id', user.id)
        .eq('id', id);
      if (error) setSyncError(studyErrorMessage(error));
    },
    [update, user],
  );

  const value = useMemo<StudyDataContextValue>(
    () => ({
      ready,
      dataSource,
      supabaseEnabled,
      signedIn: Boolean(user),
      syncError,
      progress: state.progress,
      notes: state.notes,
      bookmarks: state.bookmarks,
      highlights: state.highlights,
      progressKey: keyOf,
      setConfidence,
      markRead,
      saveNote,
      toggleBookmark,
      addHighlight,
      removeHighlight,
    }),
    [
      ready,
      dataSource,
      supabaseEnabled,
      user,
      syncError,
      state,
      setConfidence,
      markRead,
      saveNote,
      toggleBookmark,
      addHighlight,
      removeHighlight,
    ],
  );

  return <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>;
}

export function useStudyData(): StudyDataContextValue {
  const context = useContext(StudyDataContext);
  if (!context) {
    throw new Error('useStudyData must be used inside StudyDataProvider.');
  }
  return context;
}
