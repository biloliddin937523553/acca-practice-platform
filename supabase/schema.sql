-- Reconcile · ACCA FR practice
-- Supabase schema, Row Level Security and helper functions.
--
-- How to use:
--   1. Open your Supabase project.
--   2. Go to SQL Editor > New query.
--   3. Paste this whole file and press Run.
--
-- This script is safe to run more than once. It does not delete data.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.class_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 60),
  join_code text not null unique,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  group_id uuid not null references public.class_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- One row for each finished practice session, mock exam or review session.
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null,
  mode text not null check (mode in ('practice', 'mock', 'review')),
  topic_id text,
  started_at timestamptz not null,
  completed_at timestamptz not null default now(),
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now(),
  check (score <= total)
);

create index if not exists attempts_user_completed_idx
  on public.attempts (user_id, completed_at desc);
create index if not exists attempts_paper_idx on public.attempts (paper_id);

-- One row for each question inside an attempt.
create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null,
  selected_answer text,
  is_correct boolean not null default false,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create index if not exists attempt_answers_user_idx on public.attempt_answers (user_id);

-- Optional columns for self-marked Section C written answers (TX-UK real exam mock).
-- Safe to run on an existing project: the app still saves objective-test attempts if these are missing.
alter table public.attempt_answers add column if not exists awarded_marks integer;
alter table public.attempt_answers add column if not exists max_marks integer;
alter table public.attempt_answers add column if not exists is_written boolean not null default false;

-- Class chat: one row for each message posted in a class group.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.class_groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists messages_group_created_idx
  on public.messages (group_id, created_at);

-- Missed questions. A correct answer in a review session deletes the row.
create table if not exists public.review_queue (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null,
  question_id text not null,
  wrong_count integer not null default 1 check (wrong_count > 0),
  last_wrong_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, paper_id, question_id)
);

-- ---------------------------------------------------------------------------
-- Profile creation when a user signs up
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      split_part(coalesce(new.email, 'student@example.com'), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Create profiles for users who signed up before this script was run.
insert into public.profiles (id, display_name)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(u.email, 'student@example.com'), '@', 1)
  )
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Security helper functions
-- ---------------------------------------------------------------------------

-- True when the signed-in user is a member of the given class group.
create or replace function public.is_class_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.class_members
    where group_id = p_group_id
      and user_id = (select auth.uid())
  );
$$;

-- True when the signed-in user shares at least one class group with p_user_id.
create or replace function public.shares_class_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.class_members me
    join public.class_members them on them.group_id = me.group_id
    where me.user_id = (select auth.uid())
      and them.user_id = p_user_id
  );
$$;

-- ---------------------------------------------------------------------------
-- Class group actions (run with security definer so writes are controlled)
-- ---------------------------------------------------------------------------

create or replace function public.create_class(p_name text)
returns public.class_groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := trim(coalesce(p_name, ''));
  v_code text;
  v_group public.class_groups;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in.';
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 60 then
    raise exception 'Class name is required (maximum 60 characters).';
  end if;

  loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.class_groups where join_code = v_code);
  end loop;

  insert into public.class_groups (name, join_code, created_by)
  values (v_name, v_code, auth.uid())
  returning * into v_group;

  insert into public.class_members (group_id, user_id)
  values (v_group.id, auth.uid())
  on conflict do nothing;

  return v_group;
end;
$$;

create or replace function public.join_class(p_code text)
returns public.class_groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_group public.class_groups;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in.';
  end if;

  select * into v_group
  from public.class_groups
  where join_code = v_code;

  if not found then
    raise exception 'Class code not found';
  end if;

  insert into public.class_members (group_id, user_id)
  values (v_group.id, auth.uid())
  on conflict do nothing;

  return v_group;
end;
$$;

create or replace function public.leave_class(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'You must be signed in.';
  end if;

  delete from public.class_members
  where group_id = p_group_id
    and user_id = auth.uid();

  -- Remove an empty group if its creator has left.
  delete from public.class_groups g
  where g.id = p_group_id
    and g.created_by = auth.uid()
    and not exists (
      select 1 from public.class_members m where m.group_id = g.id
    );
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.class_groups enable row level security;
alter table public.class_members enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.review_queue enable row level security;
alter table public.messages enable row level security;

-- Table privileges (Supabase grants broad defaults, so reset and grant only what is needed).
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.class_groups from anon, authenticated;
revoke all on table public.class_members from anon, authenticated;
revoke all on table public.attempts from anon, authenticated;
revoke all on table public.attempt_answers from anon, authenticated;
revoke all on table public.review_queue from anon, authenticated;
revoke all on table public.messages from anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select on table public.class_groups to authenticated;
grant select on table public.class_members to authenticated;
grant select, insert, update, delete on table public.attempts to authenticated;
grant select, insert on table public.attempt_answers to authenticated;
grant select, insert, update, delete on table public.review_queue to authenticated;
grant select, insert on table public.messages to authenticated;

-- Profiles: read your own row and the rows of people in your class groups.
drop policy if exists "profiles_select_self_or_classmates" on public.profiles;
create policy "profiles_select_self_or_classmates"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or public.shares_class_with(id));

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Class groups: members can read their groups. Writes happen only through the functions above.
drop policy if exists "class_groups_select_members" on public.class_groups;
create policy "class_groups_select_members"
  on public.class_groups for select
  to authenticated
  using (public.is_class_member(id));

-- Class members: members can see who is in their groups. Writes happen through the functions above.
drop policy if exists "class_members_select_group" on public.class_members;
create policy "class_members_select_group"
  on public.class_members for select
  to authenticated
  using (public.is_class_member(group_id));

-- Attempts: you can read and change your own. Classmates can read your attempt summaries.
drop policy if exists "attempts_select_own_or_class" on public.attempts;
create policy "attempts_select_own_or_class"
  on public.attempts for select
  to authenticated
  using ((select auth.uid()) = user_id or public.shares_class_with(user_id));

drop policy if exists "attempts_insert_own" on public.attempts;
create policy "attempts_insert_own"
  on public.attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "attempts_update_own" on public.attempts;
create policy "attempts_update_own"
  on public.attempts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "attempts_delete_own" on public.attempts;
create policy "attempts_delete_own"
  on public.attempts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Attempt answers: private to the owner, including from classmates.
drop policy if exists "attempt_answers_select_own" on public.attempt_answers;
create policy "attempt_answers_select_own"
  on public.attempt_answers for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "attempt_answers_insert_own" on public.attempt_answers;
create policy "attempt_answers_insert_own"
  on public.attempt_answers for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.attempts a
      where a.id = attempt_id
        and a.user_id = (select auth.uid())
    )
  );

-- Review list: private to the owner.
drop policy if exists "review_queue_own" on public.review_queue;
create policy "review_queue_own"
  on public.review_queue for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Class chat: members can read the messages of their own groups and post as themselves.
drop policy if exists "messages_select_class_members" on public.messages;
create policy "messages_select_class_members"
  on public.messages for select
  to authenticated
  using (public.is_class_member(group_id));

drop policy if exists "messages_insert_class_members" on public.messages;
create policy "messages_insert_class_members"
  on public.messages for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and public.is_class_member(group_id)
  );

-- ---------------------------------------------------------------------------
-- Function execute privileges
-- ---------------------------------------------------------------------------

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_class_member(uuid) from public, anon, authenticated;
revoke all on function public.shares_class_with(uuid) from public, anon, authenticated;
revoke all on function public.create_class(text) from public, anon, authenticated;
revoke all on function public.join_class(text) from public, anon, authenticated;
revoke all on function public.leave_class(uuid) from public, anon, authenticated;

grant execute on function public.is_class_member(uuid) to authenticated;
grant execute on function public.shares_class_with(uuid) to authenticated;
grant execute on function public.create_class(text) to authenticated;
grant execute on function public.join_class(text) to authenticated;
grant execute on function public.leave_class(uuid) to authenticated;
