-- Reconcile · ACCA practice (FR and TX-UK)
-- Supabase schema, Row Level Security and helper functions.
--
-- How to use:
--   1. Open your Supabase project.
--   2. Go to SQL Editor > New query.
--   3. Paste this whole file and press Run.
--
-- This script is safe to run more than once. It does not delete data.
-- After running it, make your own account an admin with:
--   update public.profiles set role = 'admin' where email = 'you@example.com';

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Student',
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  banned boolean not null default false,
  ban_reason text,
  banned_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add the admin columns to projects created before this update.
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists role text not null default 'user' check (role in ('user', 'admin'));
alter table public.profiles add column if not exists banned boolean not null default false;
alter table public.profiles add column if not exists ban_reason text;
alter table public.profiles add column if not exists banned_at timestamptz;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists bio text;

-- Class rules: one shared row (id = 1) that an admin can edit.
create table if not exists public.class_rules (
  id integer primary key default 1 check (id = 1),
  body text not null default '1. Ask questions freely and help each other.',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

insert into public.class_rules (id, body)
values (
  1,
  '1. Ask questions freely and help each other.
2. Keep messages about study and the exam.
3. No spam, no advertising and no rude language.
4. Do not share other people''s personal details.
5. A class admin can remove messages or ban accounts that break these rules.'
)
on conflict (id) do nothing;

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

-- Private study books: one row for each uploaded PDF (FR or TX).
-- The PDF file itself is stored in the private storage bucket 'study-books'.
create table if not exists public.study_books (
  paper_id text primary key check (paper_id in ('fr', 'tx')),
  file_path text not null,
  original_name text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- Study Hub: per-user confidence ratings, private notes, bookmarks and highlights.
-- Each user can read and change only their own rows (see the RLS policies below).
create table if not exists public.study_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx')),
  section_id text not null,
  confidence text check (confidence in ('high', 'medium', 'low')),
  read_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_notes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx')),
  section_id text not null,
  body text not null default '' check (char_length(body) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_bookmarks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx')),
  section_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx')),
  section_id text not null,
  quote text not null check (char_length(trim(quote)) between 1 and 600),
  created_at timestamptz not null default now()
);

create index if not exists study_progress_user_idx on public.study_progress (user_id);
create index if not exists study_notes_user_idx on public.study_notes (user_id);
create index if not exists study_bookmarks_user_idx on public.study_bookmarks (user_id);
create index if not exists study_highlights_user_idx on public.study_highlights (user_id, created_at desc);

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
  insert into public.profiles (id, display_name, email, role, banned)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      split_part(coalesce(new.email, 'student@example.com'), '@', 1)
    ),
    new.email,
    'user',
    false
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
insert into public.profiles as p (id, display_name, email)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(u.email, 'student@example.com'), '@', 1)
  ),
  u.email
from auth.users u
on conflict (id) do update
  set email = coalesce(p.email, excluded.email);

-- Keep emails up to date for existing profiles.
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id
  and (p.email is null or p.email is distinct from u.email);

-- ---------------------------------------------------------------------------
-- Security helper functions
-- ---------------------------------------------------------------------------

-- True when the signed-in user is an admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- True when the signed-in user is banned.
create or replace function public.is_banned()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and banned = true
  );
$$;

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

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot create or join class groups.';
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

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot create or join class groups.';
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

-- Admin action: ban or unban an account. Only admins can call this.
create or replace function public.admin_set_ban(
  p_user_id uuid,
  p_banned boolean,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_banned boolean := coalesce(p_banned, false);
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can ban or unban users.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot ban your own admin account.';
  end if;

  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'User not found.';
  end if;

  if v_banned
     and exists (select 1 from public.profiles where id = p_user_id and role = 'admin')
     and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'Cannot ban the last admin account.';
  end if;

  update public.profiles
  set banned = v_banned,
      ban_reason = case when v_banned then coalesce(v_reason, 'Banned by admin') else null end,
      banned_at = case when v_banned then now() else null end,
      updated_at = now()
  where id = p_user_id;
end;
$$;

-- Admin action: list every registered account with activity insights.
-- Only admins can call this. Passwords are never part of this result.
drop function if exists public.admin_list_accounts();
create or replace function public.admin_list_accounts()
returns table (
  id uuid,
  display_name text,
  email text,
  role text,
  banned boolean,
  ban_reason text,
  created_at timestamptz,
  last_activity_at timestamptz,
  attempt_count integer,
  avg_score_pct integer,
  last_attempt_at timestamptz,
  avatar_url text,
  bio text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can list accounts.';
  end if;

  return query
    select
      p.id,
      p.display_name,
      p.email,
      p.role,
      p.banned,
      p.ban_reason,
      p.created_at,
      greatest(
        p.updated_at,
        (select max(a.completed_at) from public.attempts a where a.user_id = p.id),
        (select max(m.created_at) from public.messages m where m.user_id = p.id)
      ) as last_activity_at,
      coalesce(stats.attempt_count, 0) as attempt_count,
      stats.avg_score_pct,
      stats.last_attempt_at,
      p.avatar_url,
      p.bio
    from public.profiles p
    left join lateral (
      select
        count(*)::integer as attempt_count,
        round(100.0 * coalesce(sum(a.score), 0) / nullif(sum(a.total), 0)) as avg_score_pct,
        max(a.completed_at) as last_attempt_at
      from public.attempts a
      where a.user_id = p.id
    ) stats on true
    order by p.created_at desc;
end;
$$;

-- Admin action: record an audit entry. Only admins can call this.
create or replace function public.admin_log_action(
  p_action text,
  p_target_type text,
  p_target_id text default null,
  p_target_label text default null,
  p_detail jsonb default '{}'::jsonb
)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can write audit entries.';
  end if;

  insert into public.admin_audit_log (
    admin_id,
    admin_email,
    action,
    target_type,
    target_id,
    target_label,
    detail,
    created_at
  )
  values (
    auth.uid(),
    (select email from public.profiles where id = auth.uid()),
    p_action,
    p_target_type,
    p_target_id,
    p_target_label,
    p_detail,
    now()
  );
end;
$$;

-- Admin action: change a user's role between 'user' and 'admin'.
-- Only admins can call this, not for yourself, and the last admin cannot be demoted.
create or replace function public.admin_set_role(
  p_user_id uuid,
  p_role text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := lower(trim(coalesce(p_role, '')));
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can change roles.';
  end if;

  if v_role not in ('user', 'admin') then
    raise exception 'Invalid role.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot change your own role.';
  end if;

  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'User not found.';
  end if;

  if v_role = 'user'
     and exists (select 1 from public.profiles where id = p_user_id and role = 'admin')
     and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'Cannot remove the last admin account.';
  end if;

  update public.profiles
  set role = v_role,
      updated_at = now()
  where id = p_user_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Private study book storage
-- ---------------------------------------------------------------------------

-- Private bucket for study text PDFs. Not public. Limit each file to 50 MB and PDF only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-books', 'study-books', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 52428800,
      allowed_mime_types = array['application/pdf'];

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.class_rules enable row level security;
alter table public.class_groups enable row level security;
alter table public.class_members enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.review_queue enable row level security;
alter table public.messages enable row level security;
alter table public.study_books enable row level security;

-- Admin audit trail: written only through admin_log_action, read by admins.
create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid not null references auth.users (id) on delete cascade,
  admin_email text,
  action text not null,
  target_type text not null,
  target_id text,
  target_label text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_admin_idx
  on public.admin_audit_log (admin_id, created_at desc);

alter table public.admin_audit_log enable row level security;

-- Remove any existing policies on these tables first, so old or renamed policies
-- cannot stay behind and weaken the rules. Run the script as the table owner (SQL Editor).
do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'profiles',
        'class_rules',
        'class_groups',
        'class_members',
        'attempts',
        'attempt_answers',
        'review_queue',
        'messages',
        'study_books',
        'admin_audit_log'
      )
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end
$$;

-- Table privileges (Supabase grants broad defaults, so reset and grant only what is needed).
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.class_rules from anon, authenticated;
revoke all on table public.class_groups from anon, authenticated;
revoke all on table public.class_members from anon, authenticated;
revoke all on table public.attempts from anon, authenticated;
revoke all on table public.attempt_answers from anon, authenticated;
revoke all on table public.review_queue from anon, authenticated;
revoke all on table public.messages from anon, authenticated;
revoke all on table public.study_books from anon, authenticated;
revoke all on table public.study_progress from anon, authenticated;
revoke all on table public.study_notes from anon, authenticated;
revoke all on table public.study_bookmarks from anon, authenticated;
revoke all on table public.study_highlights from anon, authenticated;
revoke all on table public.admin_audit_log from anon, authenticated;

grant select on table public.admin_audit_log to authenticated;

-- Profiles: users can read their profile, insert it once and change only display_name.
-- Admins can read every profile. Role, banned and ban_reason are changed by SQL or the admin RPC only.
grant select on table public.profiles to authenticated;
grant insert (id, display_name) on table public.profiles to authenticated;
grant update (display_name, avatar_url, bio) on table public.profiles to authenticated;

-- Class rules: everyone can read the rules. Only admins can update them (checked by RLS).
grant select on table public.class_rules to anon, authenticated;
grant update on table public.class_rules to authenticated;

grant select, update, delete on table public.class_groups to authenticated;
grant select, delete on table public.class_members to authenticated;
grant select, insert, update, delete on table public.attempts to authenticated;
grant select, insert on table public.attempt_answers to authenticated;
grant select, insert, update, delete on table public.review_queue to authenticated;
grant select, insert, delete on table public.messages to authenticated;
grant select, insert, update, delete on table public.study_books to authenticated;
grant select, insert, update, delete on table public.study_progress to authenticated;
grant select, insert, update, delete on table public.study_notes to authenticated;
grant select, insert, update, delete on table public.study_bookmarks to authenticated;
grant select, insert, update, delete on table public.study_highlights to authenticated;

-- Profiles: read your own row and the rows of people in your class groups. Admins read all.
drop policy if exists "profiles_select_self_or_classmates" on public.profiles;
create policy "profiles_select_self_or_classmates"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or public.shares_class_with(id));

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and role = 'user'
    and banned = false
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Class rules: readable by everyone, writable only by admins.
drop policy if exists "class_rules_select_all" on public.class_rules;
create policy "class_rules_select_all"
  on public.class_rules for select
  to anon, authenticated
  using (true);

drop policy if exists "class_rules_update_admin" on public.class_rules;
create policy "class_rules_update_admin"
  on public.class_rules for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Class groups: members can read their groups. Admins can read, rename and delete any group.
drop policy if exists "class_groups_select_members" on public.class_groups;
create policy "class_groups_select_members"
  on public.class_groups for select
  to authenticated
  using (public.is_class_member(id));

drop policy if exists "class_groups_select_admin" on public.class_groups;
create policy "class_groups_select_admin"
  on public.class_groups for select
  to authenticated
  using (public.is_admin());

drop policy if exists "class_groups_update_admin" on public.class_groups;
create policy "class_groups_update_admin"
  on public.class_groups for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "class_groups_delete_admin" on public.class_groups;
create policy "class_groups_delete_admin"
  on public.class_groups for delete
  to authenticated
  using (public.is_admin());

-- Class members: members can see who is in their groups. Admins can see all and remove members.
drop policy if exists "class_members_select_group" on public.class_members;
create policy "class_members_select_group"
  on public.class_members for select
  to authenticated
  using (public.is_class_member(group_id));

drop policy if exists "class_members_select_admin" on public.class_members;
create policy "class_members_select_admin"
  on public.class_members for select
  to authenticated
  using (public.is_admin());

drop policy if exists "class_members_delete_admin" on public.class_members;
create policy "class_members_delete_admin"
  on public.class_members for delete
  to authenticated
  using (public.is_admin());

-- Attempts: you can read and change your own. Classmates can read your attempt summaries.
drop policy if exists "attempts_select_own_or_class" on public.attempts;
create policy "attempts_select_own_or_class"
  on public.attempts for select
  to authenticated
  using ((select auth.uid()) = user_id or public.shares_class_with(user_id));

drop policy if exists "attempts_select_admin" on public.attempts;
create policy "attempts_select_admin"
  on public.attempts for select
  to authenticated
  using (public.is_admin());

drop policy if exists "attempts_insert_own" on public.attempts;
create policy "attempts_insert_own"
  on public.attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "attempts_update_own" on public.attempts;
create policy "attempts_update_own"
  on public.attempts for update
  to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());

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
  using (((select auth.uid()) = user_id));

drop policy if exists "attempt_answers_select_admin" on public.attempt_answers;
create policy "attempt_answers_select_admin"
  on public.attempt_answers for select
  to authenticated
  using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_id and public.is_admin()
    )
  );

drop policy if exists "attempt_answers_insert_own" on public.attempt_answers;
create policy "attempt_answers_insert_own"
  on public.attempt_answers for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and not public.is_banned()
    and exists (
      select 1
      from public.attempts a
      where a.id = attempt_id
        and a.user_id = (select auth.uid())
    )
  );

-- Review list: private to the owner; banned users keep reading but cannot add or change entries.
drop policy if exists "review_queue_own" on public.review_queue;
create policy "review_queue_select_own" on public.review_queue
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "review_queue_insert_own" on public.review_queue
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "review_queue_update_own" on public.review_queue
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "review_queue_delete_own" on public.review_queue
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

-- Class chat: members can read the messages of their own groups and post as themselves.
-- Banned users cannot post. Admins can read every message and delete any message.
drop policy if exists "messages_select_class_members" on public.messages;
create policy "messages_select_class_members"
  on public.messages for select
  to authenticated
  using (public.is_class_member(group_id));

drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin"
  on public.messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists "messages_insert_class_members" on public.messages;
create policy "messages_insert_class_members"
  on public.messages for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and public.is_class_member(group_id)
    and not public.is_banned()
  );

drop policy if exists "messages_delete_admin" on public.messages;
create policy "messages_delete_admin"
  on public.messages for delete
  to authenticated
  using (public.is_admin());

-- Study books: only admins can read or write the book rows.
drop policy if exists "study_books_admin_all" on public.study_books;
create policy "study_books_admin_all"
  on public.study_books for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Study Hub data: private to the owner. Each signed-in user can read and change only their own rows. Banned users keep reading but cannot add or change entries.
drop policy if exists "study_progress_own" on public.study_progress;
create policy "study_progress_select_own" on public.study_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "study_progress_insert_own" on public.study_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_progress_update_own" on public.study_progress
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_progress_delete_own" on public.study_progress
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_notes_own" on public.study_notes;
create policy "study_notes_select_own" on public.study_notes
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "study_notes_insert_own" on public.study_notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_notes_update_own" on public.study_notes
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_notes_delete_own" on public.study_notes
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_bookmarks_own" on public.study_bookmarks;
create policy "study_bookmarks_select_own" on public.study_bookmarks
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "study_bookmarks_insert_own" on public.study_bookmarks
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_bookmarks_update_own" on public.study_bookmarks
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_bookmarks_delete_own" on public.study_bookmarks
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_highlights_own" on public.study_highlights;
create policy "study_highlights_select_own" on public.study_highlights
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "study_highlights_insert_own" on public.study_highlights
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_highlights_update_own" on public.study_highlights
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
create policy "study_highlights_delete_own" on public.study_highlights
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

-- Admin audit trail: readable only by admins. Entries are inserted through admin_log_action only.
drop policy if exists "admin_audit_log_select_admin" on public.admin_audit_log;
create policy "admin_audit_log_select_admin"
  on public.admin_audit_log for select
  to authenticated
  using (public.is_admin());

-- Study book files: only admins can read, upload, replace or delete objects in the private bucket.
drop policy if exists "study_books_storage_admin_select" on storage.objects;
create policy "study_books_storage_admin_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'study-books' and public.is_admin());

drop policy if exists "study_books_storage_admin_insert" on storage.objects;
create policy "study_books_storage_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'study-books' and public.is_admin());

drop policy if exists "study_books_storage_admin_update" on storage.objects;
create policy "study_books_storage_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'study-books' and public.is_admin())
  with check (bucket_id = 'study-books' and public.is_admin());

drop policy if exists "study_books_storage_admin_delete" on storage.objects;
create policy "study_books_storage_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'study-books' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Function execute privileges
-- ---------------------------------------------------------------------------

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.is_banned() from public, anon, authenticated;
revoke all on function public.is_class_member(uuid) from public, anon, authenticated;
revoke all on function public.shares_class_with(uuid) from public, anon, authenticated;
revoke all on function public.create_class(text) from public, anon, authenticated;
revoke all on function public.join_class(text) from public, anon, authenticated;
revoke all on function public.leave_class(uuid) from public, anon, authenticated;
revoke all on function public.admin_set_ban(uuid, boolean, text) from public, anon, authenticated;
revoke all on function public.admin_list_accounts() from public, anon, authenticated;
revoke all on function public.admin_log_action(text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.admin_set_role(uuid, text) from public, anon, authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_banned() to authenticated;
grant execute on function public.is_class_member(uuid) to authenticated;
grant execute on function public.shares_class_with(uuid) to authenticated;
grant execute on function public.create_class(text) to authenticated;
grant execute on function public.join_class(text) to authenticated;
grant execute on function public.leave_class(uuid) to authenticated;
grant execute on function public.admin_set_ban(uuid, boolean, text) to authenticated;
grant execute on function public.admin_list_accounts() to authenticated;
grant execute on function public.admin_log_action(text, text, text, text, jsonb) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Profile photos and direct messages (Telegram-style)
-- ---------------------------------------------------------------------------

-- Avatar bucket: public read, but uploads/replacements/deletes are restricted
-- to the folder that belongs to the signed-in user.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

drop policy if exists "avatars_storage_read" on storage.objects;
create policy "avatars_storage_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_storage_insert_own" on storage.objects;
create policy "avatars_storage_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_storage_update_own" on storage.objects;
create policy "avatars_storage_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_storage_delete_own" on storage.objects;
create policy "avatars_storage_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Built-in stickers. Images live in /public/stickers and are referenced by id.
create table if not exists public.stickers (
  id text primary key,
  name text not null,
  image_url text not null,
  is_animated boolean not null default false
);

insert into public.stickers (id, name, image_url, is_animated) values
  ('smile', 'Smile', '/stickers/smile.svg', false),
  ('heart', 'Heart', '/stickers/heart.svg', false),
  ('thumbs', 'Thumbs up', '/stickers/thumbs.svg', false),
  ('fire', 'Fire', '/stickers/fire.svg', false),
  ('party', 'Party', '/stickers/party.svg', false),
  ('lightbulb', 'Lightbulb', '/stickers/lightbulb.svg', false),
  ('clap', 'Clap', '/stickers/clap.svg', false),
  ('rocket', 'Rocket', '/stickers/rocket.svg', false)
on conflict (id) do nothing;

alter table public.stickers enable row level security;

drop policy if exists "stickers_select_all" on public.stickers;
create policy "stickers_select_all"
  on public.stickers for select
  to anon, authenticated
  using (true);

revoke all on table public.stickers from anon, authenticated;
grant select on table public.stickers to anon, authenticated;

-- Direct-message threads: one row per unordered pair of users.
create table if not exists public.dm_threads (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references auth.users (id) on delete cascade,
  user_high uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint dm_threads_not_self check (user_low <> user_high),
  constraint dm_threads_ordered check (user_low < user_high)
);

create unique index if not exists dm_threads_pair_idx
  on public.dm_threads (user_low, user_high);
create index if not exists dm_threads_last_message_idx
  on public.dm_threads (last_message_at desc);

-- One row per message. Text and sticker messages are supported; image is
-- reserved for future uploads and keeps the type check stable.
create table if not exists public.dm_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.dm_threads (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  message_type text not null default 'text'
    check (message_type in ('text', 'sticker', 'image')),
  sticker_id text references public.stickers (id) on delete set null,
  body text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint dm_messages_text_body check (
    message_type <> 'text'
    or (body is not null and char_length(trim(body)) between 1 and 1000)
  ),
  constraint dm_messages_sticker check (
    message_type <> 'sticker' or sticker_id is not null
  )
);

create index if not exists dm_messages_thread_idx
  on public.dm_messages (thread_id, created_at);
create index if not exists dm_messages_sender_idx
  on public.dm_messages (sender_id);

-- Per-user read position inside a thread, used for unread counts and seen ticks.
create table if not exists public.dm_reads (
  thread_id uuid not null references public.dm_threads (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);

create index if not exists dm_reads_user_idx
  on public.dm_reads (user_id);

alter table public.dm_threads enable row level security;
alter table public.dm_messages enable row level security;
alter table public.dm_reads enable row level security;

drop policy if exists "dm_threads_select_participant" on public.dm_threads;
create policy "dm_threads_select_participant"
  on public.dm_threads for select
  to authenticated
  using ((select auth.uid()) = user_low or (select auth.uid()) = user_high);

drop policy if exists "dm_messages_select_participant" on public.dm_messages;
create policy "dm_messages_select_participant"
  on public.dm_messages for select
  to authenticated
  using (public.is_dm_participant(thread_id));

drop policy if exists "dm_messages_insert_own" on public.dm_messages;
create policy "dm_messages_insert_own"
  on public.dm_messages for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and not public.is_banned()
    and public.is_dm_participant(thread_id)
  );

drop policy if exists "dm_reads_own" on public.dm_reads;
create policy "dm_reads_own"
  on public.dm_reads for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.dm_threads from anon, authenticated;
revoke all on table public.dm_messages from anon, authenticated;
revoke all on table public.dm_reads from anon, authenticated;

grant select on table public.dm_threads to authenticated;
grant select, insert on table public.dm_messages to authenticated;
grant select, insert, update, delete on table public.dm_reads to authenticated;

-- Helper: is the signed-in user a participant of this thread?
create or replace function public.is_dm_participant(p_thread_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.dm_threads t
    where t.id = p_thread_id
      and ((select auth.uid()) = t.user_low or (select auth.uid()) = t.user_high)
  );
$$;

-- Directory of non-banned users for the "new chat" picker. Returns only the
-- fields a user needs to see someone's account (no emails or private data).
create or replace function public.list_users()
returns table (
  id uuid,
  display_name text,
  avatar_url text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    coalesce(nullif(trim(p.display_name), ''), 'Student'),
    p.avatar_url
  from public.profiles p
  where p.banned = false
  order by p.display_name asc;
$$;

-- Open (or reuse) a direct-message thread between the caller and another user.
create or replace function public.open_dm(p_other uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_low uuid;
  v_high uuid;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in.';
  end if;

  if p_other is null or p_other = auth.uid() then
    raise exception 'Choose another account to message.';
  end if;

  if not exists (
    select 1 from public.profiles where id = p_other and banned = false
  ) then
    raise exception 'This account cannot be messaged right now.';
  end if;

  v_low := least(auth.uid(), p_other);
  v_high := greatest(auth.uid(), p_other);

  insert into public.dm_threads (user_low, user_high)
  values (v_low, v_high)
  on conflict (user_low, user_high) do nothing;

  select id into v_id
  from public.dm_threads
  where user_low = v_low and user_high = v_high;

  return v_id;
end;
$$;

revoke all on function public.is_dm_participant(uuid) from public, anon, authenticated;
revoke all on function public.list_users() from public, anon, authenticated;
revoke all on function public.open_dm(uuid) from public, anon, authenticated;

grant execute on function public.is_dm_participant(uuid) to authenticated;
grant execute on function public.list_users() to authenticated;
grant execute on function public.open_dm(uuid) to authenticated;
