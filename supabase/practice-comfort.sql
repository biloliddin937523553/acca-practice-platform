-- Reconcile · practice app comfort fixes
-- Run this once in Supabase SQL Editor if you already ran supabase/schema.sql.
-- It is safe to run more than once and does not delete data.
--
-- Adds:
--   1. review_queue.guessed and attempt_answers.guessed, for the "Guessed / not sure" button;
--   2. the private question_progress table, which saves each answer straight away
--      (seen count, correctness, review list) even if the learner exits mid-session.

alter table public.review_queue add column if not exists guessed boolean not null default false;
alter table public.attempt_answers add column if not exists guessed boolean not null default false;

create table if not exists public.question_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null,
  question_id text not null,
  topic_id text,
  selected_answer text,
  is_correct boolean not null default false,
  guessed boolean not null default false,
  answered_at timestamptz not null default now(),
  primary key (user_id, paper_id, question_id)
);

alter table public.question_progress enable row level security;

revoke all on table public.question_progress from anon, authenticated;
grant select, insert, update, delete on table public.question_progress to authenticated;

drop policy if exists "question_progress_own" on public.question_progress;
create policy "question_progress_own"
  on public.question_progress for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
