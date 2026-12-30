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
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz
);

-- Add the admin columns to projects created before this update.
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists role text not null default 'user' check (role in ('user', 'admin'));
alter table public.profiles add column if not exists banned boolean not null default false;
alter table public.profiles add column if not exists ban_reason text;
alter table public.profiles add column if not exists banned_at timestamptz;
alter table public.profiles add column if not exists ban_expires_at timestamptz;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists last_seen_at timestamptz;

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

-- Direct conversations between two users. One row per conversation.
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Links users to conversations. Each conversation has exactly two participants.
create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

-- Direct message attachments: files attached to direct messages.
create table if not exists public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0),
  created_at timestamptz not null default now()
);

-- Class chat: one row for each message posted in a class group.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.class_groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  attachment_id uuid references public.message_attachments (id) on delete set null,
  reply_to_id uuid references public.messages (id) on delete set null,
  edited_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists messages_group_created_idx
  on public.messages (group_id, created_at);

-- Add the reply, attachment and edit columns to existing class chat tables.
alter table public.messages add column if not exists attachment_id uuid references public.message_attachments (id) on delete set null;
alter table public.messages add column if not exists reply_to_id uuid references public.messages (id) on delete set null;
alter table public.messages add column if not exists edited_at timestamptz;

-- Class chat attachments: files attached to class chat messages.
create table if not exists public.class_message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0),
  created_at timestamptz not null default now()
);

create index if not exists class_message_attachments_message_idx
  on public.class_message_attachments (message_id);

-- Class chat read receipts: tracks which group members have seen which messages.
create table if not exists public.class_message_read_receipts (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (message_id, user_id)
);

create index if not exists class_message_read_receipts_message_idx
  on public.class_message_read_receipts (message_id);

-- Class chat reactions: emoji reactions on class chat messages.
create table if not exists public.class_message_reactions (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  emoji text not null check (char_length(trim(emoji)) between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create index if not exists class_message_reactions_message_idx
  on public.class_message_reactions (message_id);

-- Pinned class chat messages.
create table if not exists public.pinned_class_messages (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages (id) on delete cascade,
  group_id uuid not null references public.class_groups (id) on delete cascade,
  pinned_by uuid not null references auth.users (id) on delete cascade,
  pinned_at timestamptz not null default now()
);

create index if not exists pinned_class_messages_group_idx
  on public.pinned_class_messages (group_id);

-- Message reports: users can report class chat or direct messages for moderation.
create table if not exists public.message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null,
  message_type text not null check (message_type in ('class', 'direct')),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  admin_id uuid references auth.users (id) on delete set null,
  admin_action text check (admin_action in ('delete_message', 'mute_sender', 'dismiss')),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists message_reports_status_idx on public.message_reports (status, created_at);
create index if not exists message_reports_message_idx on public.message_reports (message_id, message_type);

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
  paper_id text primary key check (paper_id in ('fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx')),
  file_path text not null,
  original_name text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- Study Hub: per-user confidence ratings, private notes, bookmarks and highlights.
-- Each user can read and change only their own rows (see the RLS policies below).
create table if not exists public.study_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx')),
  section_id text not null,
  confidence text check (confidence in ('high', 'medium', 'low')),
  read_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_notes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx')),
  section_id text not null,
  body text not null default '' check (char_length(body) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_bookmarks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx')),
  section_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, paper_id, section_id)
);

create table if not exists public.study_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paper_id text not null check (paper_id in ('fr', 'tx', 'kaplan-fr', 'kaplan-tx', 'bpp-fr', 'bpp-tx')),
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
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only a class admin can create class groups.';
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
      ban_expires_at = case when v_banned then ban_expires_at else null end,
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
  last_attempt_at timestamptz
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
      stats.last_attempt_at
    from public.profiles p
    left join lateral (
      select
        count(*)::integer as attempt_count,
        round(100.0 * coalesce(sum(a.score), 0) / nullif(sum(a.total), 0))::integer as avg_score_pct,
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
volatile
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
alter table public.class_message_attachments enable row level security;
alter table public.class_message_read_receipts enable row level security;
alter table public.class_message_reactions enable row level security;
alter table public.pinned_class_messages enable row level security;
alter table public.message_reports enable row level security;
alter table public.study_books enable row level security;
alter table public.study_progress enable row level security;
alter table public.study_notes enable row level security;
alter table public.study_bookmarks enable row level security;
alter table public.study_highlights enable row level security;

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

-- Private admin notes on user accounts. Only admins can read/write.
create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  admin_id uuid not null references auth.users (id) on delete cascade,
  note text not null check (char_length(trim(note)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists admin_notes_user_idx on public.admin_notes (user_id);
create index if not exists admin_notes_admin_idx on public.admin_notes (admin_id);
alter table public.admin_notes enable row level security;

-- ---------------------------------------------------------------------------
-- Admin notes RPC functions
-- ---------------------------------------------------------------------------

-- Get all notes for a user account. Admin only.
create or replace function public.admin_get_notes(p_user_id uuid)
returns table (
  id uuid,
  user_id uuid,
  admin_id uuid,
  admin_email text,
  note text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can view notes.';
  end if;

  return query
    select
      n.id,
      n.user_id,
      n.admin_id,
      p.email as admin_email,
      n.note,
      n.created_at,
      n.updated_at
    from public.admin_notes n
    join public.profiles p on p.id = n.admin_id
    where n.user_id = p_user_id
    order by n.created_at desc;
end;
$$;

-- Add a note to a user account. Admin only.
create or replace function public.admin_add_note(p_user_id uuid, p_note text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_note_id uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can add notes.';
  end if;

  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'User not found.';
  end if;

  if char_length(trim(coalesce(p_note, ''))) < 1 then
    raise exception 'Note cannot be empty.';
  end if;

  insert into public.admin_notes (user_id, admin_id, note)
  values (p_user_id, auth.uid(), trim(p_note))
  returning id into v_note_id;

  return v_note_id;
end;
$$;

-- Edit a note. Only the note's author can edit it.
create or replace function public.admin_edit_note(p_note_id uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can edit notes.';
  end if;

  if char_length(trim(coalesce(p_note, ''))) < 1 then
    raise exception 'Note cannot be empty.';
  end if;

  update public.admin_notes
  set note = trim(p_note),
      updated_at = now()
  where id = p_note_id
    and admin_id = auth.uid();

  if not found then
    raise exception 'Note not found or you are not the author.';
  end if;
end;
$$;

-- Delete a note. Only the note's author can delete it.
create or replace function public.admin_delete_note(p_note_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can delete notes.';
  end if;

  delete from public.admin_notes
  where id = p_note_id
    and admin_id = auth.uid();

  if not found then
    raise exception 'Note not found or you are not the author.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin notes RLS policies
-- ---------------------------------------------------------------------------

revoke all on table public.admin_notes from anon, authenticated;
grant select on table public.admin_notes to authenticated;
grant insert on table public.admin_notes to authenticated;
grant update (note, updated_at) on table public.admin_notes to authenticated;
grant delete on table public.admin_notes to authenticated;

drop policy if exists "admin_notes_select_admin" on public.admin_notes;
create policy "admin_notes_select_admin"
  on public.admin_notes for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admin_notes_insert_admin" on public.admin_notes;
create policy "admin_notes_insert_admin"
  on public.admin_notes for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "admin_notes_update_owner_admin" on public.admin_notes;
create policy "admin_notes_update_owner_admin"
  on public.admin_notes for update
  to authenticated
  using (public.is_admin() and admin_id = auth.uid())
  with check (public.is_admin() and admin_id = auth.uid());

drop policy if exists "admin_notes_delete_owner_admin" on public.admin_notes;
create policy "admin_notes_delete_owner_admin"
  on public.admin_notes for delete
  to authenticated
  using (public.is_admin() and admin_id = auth.uid());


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
        'admin_audit_log',
        'admin_notes'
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

-- Profiles: users can read profile name/avatar/role/ban columns, insert their row once and
-- change only display_name. The email column is private: normal users have no column
-- privilege on profiles.email, so classmates can never read another person's email.
-- Admins read emails through security-definer RPCs such as admin_list_accounts.
-- Role, banned and ban_reason are changed by SQL or the admin RPC only.
revoke all on table public.profiles from anon, authenticated;
grant select (id, display_name, avatar_url, role, banned, ban_reason, banned_at, ban_expires_at, created_at, updated_at) on table public.profiles to authenticated;
grant insert (id, display_name) on table public.profiles to authenticated;
grant update (display_name, avatar_url) on table public.profiles to authenticated;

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
drop policy if exists "review_queue_select_own" on public.review_queue;
create policy "review_queue_select_own" on public.review_queue
  for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "review_queue_insert_own" on public.review_queue;
create policy "review_queue_insert_own" on public.review_queue
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "review_queue_update_own" on public.review_queue;
create policy "review_queue_update_own" on public.review_queue
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "review_queue_delete_own" on public.review_queue;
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

-- Class message attachments: group members can read attachments of messages in their groups; senders can upload; admins can read/delete all.
drop policy if exists "class_message_attachments_select_class_members" on public.class_message_attachments;
create policy "class_message_attachments_select_class_members"
  on public.class_message_attachments for select
  to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = class_message_attachments.message_id
        and public.is_class_member(m.group_id)
    )
  );

drop policy if exists "class_message_attachments_insert_sender" on public.class_message_attachments;
create policy "class_message_attachments_insert_sender"
  on public.class_message_attachments for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and exists (
      select 1 from public.messages m
      where m.id = class_message_attachments.message_id
        and public.is_class_member(m.group_id)
        and not public.is_banned()
    )
  );

drop policy if exists "class_message_attachments_delete_admin" on public.class_message_attachments;
create policy "class_message_attachments_delete_admin"
  on public.class_message_attachments for delete
  to authenticated
  using (public.is_admin());

-- Class message read receipts: members can read and write their own receipts for messages in their groups.
drop policy if exists "class_message_read_receipts_select_class_members" on public.class_message_read_receipts;
create policy "class_message_read_receipts_select_class_members"
  on public.class_message_read_receipts for select
  to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = class_message_read_receipts.message_id
        and public.is_class_member(m.group_id)
    )
  );

drop policy if exists "class_message_read_receipts_insert_own" on public.class_message_read_receipts;
create policy "class_message_read_receipts_insert_own"
  on public.class_message_read_receipts for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.messages m
      where m.id = class_message_read_receipts.message_id
        and public.is_class_member(m.group_id)
    )
  );

-- Class message reactions: members can read reactions and add/remove their own.
drop policy if exists "class_message_reactions_select_class_members" on public.class_message_reactions;
create policy "class_message_reactions_select_class_members"
  on public.class_message_reactions for select
  to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = class_message_reactions.message_id
        and public.is_class_member(m.group_id)
    )
  );

drop policy if exists "class_message_reactions_insert_own" on public.class_message_reactions;
create policy "class_message_reactions_insert_own"
  on public.class_message_reactions for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.messages m
      where m.id = class_message_reactions.message_id
        and public.is_class_member(m.group_id)
    )
  );

drop policy if exists "class_message_reactions_delete_own" on public.class_message_reactions;
create policy "class_message_reactions_delete_own"
  on public.class_message_reactions for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.messages m
      where m.id = class_message_reactions.message_id
        and public.is_class_member(m.group_id)
    )
  );

-- Pinned class messages: members can read pins of their groups; admins can create/delete any pin.
drop policy if exists "pinned_class_messages_select_class_members" on public.pinned_class_messages;
create policy "pinned_class_messages_select_class_members"
  on public.pinned_class_messages for select
  to authenticated
  using (public.is_class_member(group_id));

drop policy if exists "pinned_class_messages_insert_admin" on public.pinned_class_messages;
create policy "pinned_class_messages_insert_admin"
  on public.pinned_class_messages for insert
  to authenticated
  with check (
    (select auth.uid()) = pinned_by
    and public.is_admin()
  );

drop policy if exists "pinned_class_messages_delete_admin" on public.pinned_class_messages;
create policy "pinned_class_messages_delete_admin"
  on public.pinned_class_messages for delete
  to authenticated
  using (public.is_admin());

-- Message reports: users can insert reports on messages they can see; admins can read and resolve all.
drop policy if exists "message_reports_insert_reporter" on public.message_reports;
create policy "message_reports_insert_reporter"
  on public.message_reports for insert
  to authenticated
  with check ((select auth.uid()) = reporter_id);

drop policy if exists "message_reports_select_admin" on public.message_reports;
create policy "message_reports_select_admin"
  on public.message_reports for select
  to authenticated
  using (public.is_admin());

drop policy if exists "message_reports_update_admin" on public.message_reports;
create policy "message_reports_update_admin"
  on public.message_reports for update
  to authenticated
  using (public.is_admin());

-- Class chat and report table privileges (RLS policies above still restrict each action).
revoke all on table public.class_message_attachments from anon, authenticated;
revoke all on table public.class_message_read_receipts from anon, authenticated;
revoke all on table public.class_message_reactions from anon, authenticated;
revoke all on table public.pinned_class_messages from anon, authenticated;
revoke all on table public.message_reports from anon, authenticated;
grant select, insert, delete on table public.class_message_attachments to authenticated;
grant select, insert on table public.class_message_read_receipts to authenticated;
grant select, insert, delete on table public.class_message_reactions to authenticated;
grant select, insert, delete on table public.pinned_class_messages to authenticated;
grant select, insert, update on table public.message_reports to authenticated;

-- Study books: only admins can read or write the book rows.
drop policy if exists "study_books_admin_all" on public.study_books;
create policy "study_books_admin_all"
  on public.study_books for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Study Hub data: private to the owner. Each signed-in user can read and change only their own rows. Banned users keep reading but cannot add or change entries.
drop policy if exists "study_progress_select_own" on public.study_progress;
create policy "study_progress_select_own" on public.study_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "study_progress_insert_own" on public.study_progress;
create policy "study_progress_insert_own" on public.study_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_progress_update_own" on public.study_progress;
create policy "study_progress_update_own" on public.study_progress
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_progress_delete_own" on public.study_progress;
create policy "study_progress_delete_own" on public.study_progress
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_notes_select_own" on public.study_notes;
create policy "study_notes_select_own" on public.study_notes
  for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "study_notes_insert_own" on public.study_notes;
create policy "study_notes_insert_own" on public.study_notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_notes_update_own" on public.study_notes;
create policy "study_notes_update_own" on public.study_notes
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_notes_delete_own" on public.study_notes;
create policy "study_notes_delete_own" on public.study_notes
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_bookmarks_select_own" on public.study_bookmarks;
create policy "study_bookmarks_select_own" on public.study_bookmarks
  for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "study_bookmarks_insert_own" on public.study_bookmarks;
create policy "study_bookmarks_insert_own" on public.study_bookmarks
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_bookmarks_update_own" on public.study_bookmarks;
create policy "study_bookmarks_update_own" on public.study_bookmarks
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_bookmarks_delete_own" on public.study_bookmarks;
create policy "study_bookmarks_delete_own" on public.study_bookmarks
  for delete to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned());

drop policy if exists "study_highlights_select_own" on public.study_highlights;
create policy "study_highlights_select_own" on public.study_highlights
  for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "study_highlights_insert_own" on public.study_highlights;
create policy "study_highlights_insert_own" on public.study_highlights
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_highlights_update_own" on public.study_highlights;
create policy "study_highlights_update_own" on public.study_highlights
  for update to authenticated
  using ((select auth.uid()) = user_id and not public.is_banned())
  with check ((select auth.uid()) = user_id and not public.is_banned());
drop policy if exists "study_highlights_delete_own" on public.study_highlights;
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
-- Direct messaging (Telegram-style)
-- ---------------------------------------------------------------------------

-- Profile photos: every user can upload an avatar, everyone can see it.
alter table public.profiles add column if not exists avatar_url text;

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null default '',
  attachment_id uuid references public.message_attachments (id) on delete set null,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  constraint direct_messages_body_check check (
    char_length(trim(body)) between 1 and 4000
    or (char_length(trim(body)) = 0 and attachment_id is not null)
  )
);

-- Allow attachment-only messages on existing projects (voice notes or files with no caption).
alter table public.direct_messages alter column body drop not null;
alter table public.direct_messages alter column body set default '';
alter table public.direct_messages drop constraint if exists direct_messages_body_check;
alter table public.direct_messages add constraint direct_messages_body_check check (
  char_length(trim(body)) between 1 and 4000
  or (char_length(trim(body)) = 0 and attachment_id is not null)
);

create index if not exists direct_messages_conversation_created_idx
  on public.direct_messages (conversation_id, created_at desc);
create index if not exists direct_messages_sender_idx on public.direct_messages (sender_id);

-- Reply/quote: a message can reference another message in the same conversation.
alter table public.direct_messages add column if not exists reply_to_id uuid references public.direct_messages (id) on delete set null;
create index if not exists direct_messages_reply_idx on public.direct_messages (reply_to_id);

-- Read receipts: tracks which users have seen which messages.
create table if not exists public.message_read_receipts (
  message_id uuid not null references public.direct_messages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (message_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Helper functions for direct messaging
-- ---------------------------------------------------------------------------

-- Get or create a direct conversation between two users.
create or replace function public.get_or_create_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_conv uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot send messages.';
  end if;

  if not exists (select 1 from public.profiles where id = p_other_user_id) then
    raise exception 'User not found.';
  end if;

  if p_other_user_id = v_me then
    raise exception 'Cannot start a conversation with yourself.';
  end if;

  -- Look for an existing conversation with exactly these two participants.
  select c.id into v_conv
  from public.conversations c
  join public.conversation_participants p1 on p1.conversation_id = c.id and p1.user_id = v_me
  join public.conversation_participants p2 on p2.conversation_id = c.id and p2.user_id = p_other_user_id
  where (
    select count(*) from public.conversation_participants p
    where p.conversation_id = c.id
  ) = 2
  limit 1;

  if v_conv is not null then
    return v_conv;
  end if;

  -- Create a new conversation.
  insert into public.conversations default values returning id into v_conv;

  insert into public.conversation_participants (conversation_id, user_id)
  values (v_conv, v_me), (v_conv, p_other_user_id);

  return v_conv;
end;
$$;

-- Get the partner (other participant) of a direct conversation.
-- Security definer: bypasses RLS to avoid recursion on conversation_participants.
-- Only callable by authenticated users who are participants in the conversation.
drop function if exists public.get_conversation_partner(uuid, uuid);

create or replace function public.get_conversation_partner(p_conversation_id uuid)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  last_seen_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if not exists (
    select 1 from public.conversation_participants
    where conversation_id = p_conversation_id and conversation_participants.user_id = v_me
  ) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  return query
  select cp.user_id, pr.display_name, pr.avatar_url, pr.last_seen_at
  from public.conversation_participants cp
  join public.profiles pr on pr.id = cp.user_id
  where cp.conversation_id = p_conversation_id
    and cp.user_id <> v_me;
end;
$$;

-- Directory of all accounts for direct messaging.
-- Security definer so the directory is not limited by the profiles RLS policy
-- (which only exposes self + classmates). Returns only the fields the directory
-- needs; password/hash data is never selected. Banned accounts are excluded.
-- last_seen_at and shares_chat are only populated for users who share a chat
-- with the caller, so online/last-seen status is not leaked to non-chatmates.
drop function if exists public.get_user_directory();

create function public.get_user_directory()
returns table (
  id uuid,
  display_name text,
  email text,
  avatar_url text,
  role text,
  banned boolean,
  last_seen_at timestamptz,
  shares_chat boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.display_name,
    case when public.is_admin() then p.email else null end as email,
    p.avatar_url,
    p.role,
    p.banned,
    case when exists (
      select 1 from public.conversation_participants me
      join public.conversation_participants other on other.conversation_id = me.conversation_id
      where me.user_id = (select auth.uid()) and other.user_id = p.id
    ) then p.last_seen_at else null end as last_seen_at,
    exists (
      select 1 from public.conversation_participants me
      join public.conversation_participants other on other.conversation_id = me.conversation_id
      where me.user_id = (select auth.uid()) and other.user_id = p.id
    ) as shares_chat
  from public.profiles p
  order by p.display_name asc;
$$;

-- Send a message in a conversation. Returns the new message id.
-- p_reply_to_id optionally quotes another message in the same conversation.
create or replace function public.send_message(
  p_conversation_id uuid,
  p_body text,
  p_attachment_id uuid default null,
  p_reply_to_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_msg_id uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot send messages.';
  end if;

  -- Verify the sender is a participant.
  if not exists (
    select 1 from public.conversation_participants
    where conversation_id = p_conversation_id and user_id = v_me
  ) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  if p_attachment_id is null and char_length(trim(coalesce(p_body, ''))) < 1 then
    raise exception 'Message body cannot be empty.';
  end if;

  -- If quoting, the target must be a message in the same conversation.
  if p_reply_to_id is not null and not exists (
    select 1 from public.direct_messages
    where id = p_reply_to_id and conversation_id = p_conversation_id
  ) then
    raise exception 'Reply target is not in this conversation.';
  end if;

  -- If attaching, the attachment must belong to this conversation and sender.
  if p_attachment_id is not null and not exists (
    select 1 from public.message_attachments
    where id = p_attachment_id
      and conversation_id = p_conversation_id
      and sender_id = v_me
  ) then
    raise exception 'Attachment does not belong to this conversation.';
  end if;

  insert into public.direct_messages (conversation_id, sender_id, body, attachment_id, reply_to_id)
  values (p_conversation_id, v_me, coalesce(nullif(trim(p_body), ''), ''), p_attachment_id, p_reply_to_id)
  returning id into v_msg_id;

  -- Mark the message as read by the sender immediately.
  insert into public.message_read_receipts (message_id, user_id)
  values (v_msg_id, v_me)
  on conflict do nothing;

  -- Update conversation updated_at.
  update public.conversations
  set updated_at = now()
  where id = p_conversation_id;

  return v_msg_id;
end;
$$;

-- Drop the old 3-argument overload so callers use the reply-capable version.
drop function if exists public.send_message(uuid, text, uuid);

-- Edit the body of one of your own messages. Only the sender can edit.
create or replace function public.edit_message(p_message_id uuid, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_sender uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  select sender_id into v_sender
  from public.direct_messages
  where id = p_message_id;

  if v_sender is null then
    raise exception 'Message not found.';
  end if;

  if v_sender <> v_me then
    raise exception 'You can only edit your own messages.';
  end if;

  if char_length(trim(coalesce(p_body, ''))) < 1 then
    raise exception 'Message body cannot be empty.';
  end if;

  update public.direct_messages
  set body = trim(p_body),
      edited_at = now()
  where id = p_message_id;
end;
$$;

-- Delete one of your own messages for everyone. Only the sender can delete.
create or replace function public.delete_message(p_message_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_sender uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  select sender_id into v_sender
  from public.direct_messages
  where id = p_message_id;

  if v_sender is null then
    raise exception 'Message not found.';
  end if;

  if v_sender <> v_me then
    raise exception 'You can only delete your own messages.';
  end if;

  delete from public.direct_messages where id = p_message_id;
end;
$$;

-- Read receipts (who has read which messages) in a conversation, for the other
-- participant only. Security definer so ticks work without exposing receipts
-- directly; returns only rows written by someone other than the caller.
create or replace function public.get_conversation_read_status(p_conversation_id uuid)
returns table (
  message_id uuid,
  user_id uuid,
  read_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.message_id, r.user_id, r.read_at
  from public.message_read_receipts r
  where r.user_id <> (select auth.uid())
    and exists (
      select 1
      from public.direct_messages m
      join public.conversation_participants p
        on p.conversation_id = m.conversation_id
      where m.id = r.message_id
        and m.conversation_id = p_conversation_id
        and p.user_id = (select auth.uid())
    );
$$;

-- Mark messages in a conversation as read by the current user.
create or replace function public.mark_messages_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then return; end if;

  insert into public.message_read_receipts (message_id, user_id)
  select m.id, v_me
  from public.direct_messages m
  where m.conversation_id = p_conversation_id
    and m.sender_id <> v_me
    and not exists (
      select 1 from public.message_read_receipts r
      where r.message_id = m.id and r.user_id = v_me
    );
end;
$$;

-- Upload an attachment: returns the new attachment row id. Caller must upload the file to storage first.
create or replace function public.create_message_attachment(
  p_conversation_id uuid,
  p_storage_path text,
  p_file_name text,
  p_mime_type text,
  p_file_size integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_attach_id uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot send attachments.';
  end if;

  if not exists (
    select 1 from public.conversation_participants
    where conversation_id = p_conversation_id and user_id = v_me
  ) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  -- Only allow paths under conversations/<conversation_id>/ that the caller uploaded.
  if p_storage_path !~ ('^conversations/' || p_conversation_id::text || '/') then
    raise exception 'Attachment path must be under conversations/<conversation id>/.';
  end if;

  insert into public.message_attachments (conversation_id, sender_id, storage_path, file_name, mime_type, file_size)
  values (p_conversation_id, v_me, p_storage_path, p_file_name, p_mime_type, p_file_size)
  returning id into v_attach_id;

  update public.conversations
  set updated_at = now()
  where id = p_conversation_id;

  return v_attach_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage bucket for chat attachments
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-attachments', 'chat-attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 10485760,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.direct_messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.message_read_receipts enable row level security;

-- ---------------------------------------------------------------------------
-- Row Level Security for messaging tables
-- ---------------------------------------------------------------------------

do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'conversations',
        'conversation_participants',
        'direct_messages',
        'message_attachments',
        'message_read_receipts'
      )
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end
$$;

revoke all on table public.conversations from anon, authenticated;
revoke all on table public.conversation_participants from anon, authenticated;
revoke all on table public.direct_messages from anon, authenticated;
revoke all on table public.message_attachments from anon, authenticated;
revoke all on table public.message_read_receipts from anon, authenticated;

grant select on table public.conversations to authenticated;
grant insert on table public.conversations to authenticated;
grant update (updated_at) on table public.conversations to authenticated;

grant select on table public.conversation_participants to authenticated;
grant insert on table public.conversation_participants to authenticated;

grant select on table public.direct_messages to authenticated;
grant insert on table public.direct_messages to authenticated;
grant update (body, attachment_id, edited_at) on table public.direct_messages to authenticated;

grant select on table public.message_attachments to authenticated;

grant select on table public.message_read_receipts to authenticated;
grant insert on table public.message_read_receipts to authenticated;

-- Conversations: participants can read and update their conversations.
drop policy if exists "conversations_select_participants" on public.conversations;
create policy "conversations_select_participants"
  on public.conversations for select
  to authenticated
  using (exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = conversations.id and p.user_id = (select auth.uid())
  ));

drop policy if exists "conversations_insert_participants" on public.conversations;
create policy "conversations_insert_participants"
  on public.conversations for insert
  to authenticated
  with check (true);

-- Conversation participants: users see their own participant row.
-- Cross-conversation partner lookup goes through the security-definer
-- function get_conversation_partner() to avoid RLS recursion.
drop policy if exists "conversation_participants_select_participants" on public.conversation_participants;
create policy "conversation_participants_select_own"
  on public.conversation_participants for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "conversation_participants_insert_participants" on public.conversation_participants;
create policy "conversation_participants_insert_participants"
  on public.conversation_participants for insert
  to authenticated
  with check (user_id = (select auth.uid()) or user_id = auth.uid());

-- Direct messages: participants can read, only sender can insert/update their own.
drop policy if exists "direct_messages_select_participants" on public.direct_messages;
create policy "direct_messages_select_participants"
  on public.direct_messages for select
  to authenticated
  using (exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = direct_messages.conversation_id
      and p.user_id = (select auth.uid())
  ));

drop policy if exists "direct_messages_insert_sender" on public.direct_messages;
create policy "direct_messages_insert_sender"
  on public.direct_messages for insert
  to authenticated
  with check (sender_id = (select auth.uid()));

drop policy if exists "direct_messages_update_sender" on public.direct_messages;
create policy "direct_messages_update_sender"
  on public.direct_messages for update
  to authenticated
  using (sender_id = (select auth.uid()))
  with check (sender_id = (select auth.uid()));

-- Message attachments: participants can read, only sender can insert.
drop policy if exists "message_attachments_select_participants" on public.message_attachments;
create policy "message_attachments_select_participants"
  on public.message_attachments for select
  to authenticated
  using (exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = message_attachments.conversation_id
      and p.user_id = (select auth.uid())
  ));

drop policy if exists "message_attachments_insert_sender" on public.message_attachments;
create policy "message_attachments_insert_sender"
  on public.message_attachments for insert
  to authenticated
  with check (sender_id = (select auth.uid()));

-- Read receipts: conversation participants select (senders get read ticks);
-- insert limited to the user's own receipts.
drop policy if exists "message_read_receipts_select_own" on public.message_read_receipts;
drop policy if exists "message_read_receipts_select_conversation" on public.message_read_receipts;
create policy "message_read_receipts_select_conversation"
  on public.message_read_receipts for select
  to authenticated
  using (
    exists (
      select 1 from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = message_read_receipts.message_id
        and p.user_id = (select auth.uid())
    )
  );
drop policy if exists "message_read_receipts_insert_own" on public.message_read_receipts;
create policy "message_read_receipts_insert_own"
  on public.message_read_receipts for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- Profiles: users can read the profiles of people they share a direct conversation
-- with, so conversation lists can show partner names and avatars. This is narrower
-- than exposing the whole profiles table and complements get_user_directory() for
-- the global directory.
drop policy if exists "profiles_select_conversation_partners" on public.profiles;
create policy "profiles_select_conversation_partners"
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1
      from public.conversation_participants me
      join public.conversation_participants other
        on other.conversation_id = me.conversation_id
      where me.user_id = (select auth.uid())
        and other.user_id = profiles.id
    )
  );

-- ---------------------------------------------------------------------------
-- Messaging Phase 1: Realtime publication, conversation list RPC, storage
-- policies restricted to chat members.
-- Safe to run more than once. Does not delete data.

-- Realtime publication (idempotent)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='direct_messages') then
    alter publication supabase_realtime add table public.direct_messages;
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_read_receipts') then
    alter publication supabase_realtime add table public.message_read_receipts;
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='conversations') then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_attachments') then
    alter publication supabase_realtime add table public.message_attachments;
  end if;
end $$;

-- Read receipts: conversation participants select (senders get read ticks);
-- insert limited to the user's own receipts.
drop policy if exists "message_read_receipts_select_own" on public.message_read_receipts;
drop policy if exists "message_read_receipts_select_conversation" on public.message_read_receipts;
create policy "message_read_receipts_select_conversation"
  on public.message_read_receipts for select
  to authenticated
  using (
    exists (
      select 1 from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = message_read_receipts.message_id
        and p.user_id = (select auth.uid())
    )
  );
drop policy if exists "message_read_receipts_insert_own" on public.message_read_receipts;
create policy "message_read_receipts_insert_own"
  on public.message_read_receipts for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- Storage policies for both path prefixes:
-- conversations/<conversationId>/... and class-chats/<groupId>/...
-- Upload/download allowed only for conversation members, class-group members,
-- or admins (admins only under class-chats/).
drop policy if exists "chat_attachments_select_participants" on storage.objects;
create policy "chat_attachments_select_participants"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (
      exists (
        select 1 from public.conversation_participants p
        where p.user_id = (select auth.uid())
          and p.conversation_id::text = split_part(name, '/', 2)
      )
      or exists (
        select 1 from public.message_attachments ma
        join public.direct_messages dm on dm.attachment_id = ma.id
        join public.conversation_participants p on p.conversation_id = dm.conversation_id
        where ma.storage_path = storage.objects.name
          and p.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.class_members cm
        where cm.user_id = (select auth.uid())
          and cm.group_id::text = split_part(name, '/', 2)
      )
      or public.is_admin()
    )
  );

drop policy if exists "chat_attachments_insert_authenticated" on storage.objects;
create policy "chat_attachments_insert_authenticated"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'chat-attachments'
    and (
      exists (
        select 1 from public.conversation_participants p
        where p.user_id = (select auth.uid())
          and p.conversation_id::text = split_part(name, '/', 2)
      )
      or exists (
        select 1 from public.class_members cm
        where cm.user_id = (select auth.uid())
          and cm.group_id::text = split_part(name, '/', 2)
      )
      or (public.is_admin() and split_part(name, '/', 1) = 'class-chats')
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

drop policy if exists "avatars_select_public" on storage.objects;
create policy "avatars_select_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_authenticated" on storage.objects;
create policy "avatars_insert_authenticated"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars');

-- ---------------------------------------------------------------------------
-- Function execute privileges
-- ---------------------------------------------------------------------------

revoke all on function public.get_or_create_conversation(uuid) from public, anon, authenticated;
revoke all on function public.send_message(uuid, text, uuid, uuid) from public, anon, authenticated;
revoke all on function public.edit_message(uuid, text) from public, anon, authenticated;
revoke all on function public.delete_message(uuid) from public, anon, authenticated;
revoke all on function public.get_conversation_read_status(uuid) from public, anon, authenticated;
revoke all on function public.mark_messages_read(uuid) from public, anon, authenticated;
revoke all on function public.create_message_attachment(uuid, text, text, text, integer) from public, anon, authenticated;
revoke all on function public.get_user_directory() from public, anon, authenticated;

grant execute on function public.get_or_create_conversation(uuid) to authenticated;
grant execute on function public.get_conversation_partner(uuid) to authenticated;
grant execute on function public.send_message(uuid, text, uuid, uuid) to authenticated;
grant execute on function public.edit_message(uuid, text) to authenticated;
grant execute on function public.delete_message(uuid) to authenticated;
grant execute on function public.get_conversation_read_status(uuid) to authenticated;
grant execute on function public.mark_messages_read(uuid) to authenticated;
grant execute on function public.create_message_attachment(uuid, text, text, text, integer) to authenticated;
grant execute on function public.get_user_directory() to authenticated;


-- ---------------------------------------------------------------------------
-- Rich messaging: reactions, group conversations, stickers, voice messages
-- ---------------------------------------------------------------------------

-- Emoji reactions on messages. A user can react once per emoji per message.
create table if not exists public.message_reactions (
  message_id uuid not null references public.direct_messages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  emoji text not null check (char_length(trim(emoji)) between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_reactions') then
    alter publication supabase_realtime add table public.message_reactions;
  end if;
end $$;

-- Group conversation metadata. One row per group conversation.
create table if not exists public.group_conversation_meta (
  conversation_id uuid primary key references public.conversations (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  description text,
  avatar_url text,
  creator_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sticker catalog (public read, admin write).
create table if not exists public.stickers (
  id uuid primary key default gen_random_uuid(),
  emoji text not null,
  file_name text not null,
  file_url text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0),
  created_at timestamptz not null default now()
);

-- Add conversation type (direct | group) and participant role (admin | member).
alter table public.conversations add column if not exists type text not null default 'direct' check (type in ('direct', 'group'));
alter table public.conversation_participants add column if not exists role text not null default 'member' check (role in ('admin', 'member'));

create index if not exists message_reactions_message_idx on public.message_reactions (message_id);
create index if not exists message_reactions_user_idx on public.message_reactions (user_id);
create index if not exists conversations_type_idx on public.conversations (type);

-- Enable RLS on new tables.
alter table public.message_reactions enable row level security;
alter table public.group_conversation_meta enable row level security;
alter table public.stickers enable row level security;

do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('message_reactions', 'group_conversation_meta', 'stickers')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end
$$;

revoke all on table public.message_reactions from anon, authenticated;
revoke all on table public.group_conversation_meta from anon, authenticated;
revoke all on table public.stickers from anon, authenticated;

grant select on table public.message_reactions to authenticated;
grant insert on table public.message_reactions to authenticated;
grant delete on table public.message_reactions to authenticated;

grant select on table public.group_conversation_meta to authenticated;
grant insert on table public.group_conversation_meta to authenticated;
grant update (name, description, avatar_url, updated_at) on table public.group_conversation_meta to authenticated;

grant select on table public.stickers to authenticated;
grant insert on table public.stickers to authenticated;

-- Reactions: participants of a conversation can read reactions on its messages.
-- Only the reaction author can insert or delete their own reaction.
drop policy if exists "message_reactions_select_participants" on public.message_reactions;
create policy "message_reactions_select_participants"
  on public.message_reactions for select
  to authenticated
  using (
    exists (
      select 1
      from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = message_reactions.message_id
        and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "message_reactions_insert_own" on public.message_reactions;
create policy "message_reactions_insert_own"
  on public.message_reactions for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = message_reactions.message_id
        and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "message_reactions_delete_own" on public.message_reactions;
create policy "message_reactions_delete_own"
  on public.message_reactions for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- Group meta: participants can read. Admins (group creators) can update info.
drop policy if exists "group_conversation_meta_select_participants" on public.group_conversation_meta;
create policy "group_conversation_meta_select_participants"
  on public.group_conversation_meta for select
  to authenticated
  using (
    exists (
      select 1
      from public.conversation_participants p
      where p.conversation_id = group_conversation_meta.conversation_id
        and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "group_conversation_meta_insert_creator" on public.group_conversation_meta;
create policy "group_conversation_meta_insert_creator"
  on public.group_conversation_meta for insert
  to authenticated
  with check (creator_id = (select auth.uid()));

drop policy if exists "group_conversation_meta_update_admin" on public.group_conversation_meta;
create policy "group_conversation_meta_update_admin"
  on public.group_conversation_meta for update
  to authenticated
  using (
    creator_id = (select auth.uid())
    or exists (
      select 1
      from public.conversation_participants p
      where p.conversation_id = group_conversation_meta.conversation_id
        and p.user_id = (select auth.uid())
        and p.role = 'admin'
    )
  )
  with check (
    creator_id = (select auth.uid())
    or exists (
      select 1
      from public.conversation_participants p
      where p.conversation_id = group_conversation_meta.conversation_id
        and p.user_id = (select auth.uid())
        and p.role = 'admin'
    )
  );

-- Stickers: everyone can read, only admins can insert.
drop policy if exists "stickers_select_all" on public.stickers;
create policy "stickers_select_all"
  on public.stickers for select
  to authenticated
  using (true);

drop policy if exists "stickers_insert_admin" on public.stickers;
create policy "stickers_insert_admin"
  on public.stickers for insert
  to authenticated
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- RPC functions for rich messaging
-- ---------------------------------------------------------------------------

-- Toggle an emoji reaction on a message. Adding the same emoji again removes it.
create or replace function public.toggle_message_reaction(p_message_id uuid, p_emoji text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned.';
  end if;

  -- Verify the user is a participant of the message's conversation.
  if not exists (
    select 1
    from public.direct_messages m
    join public.conversation_participants p on p.conversation_id = m.conversation_id
    where m.id = p_message_id
      and p.user_id = v_me
  ) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  if char_length(trim(coalesce(p_emoji, ''))) < 1 then
    raise exception 'Emoji is required.';
  end if;

  -- If the reaction already exists, remove it; otherwise add it.
  if exists (
    select 1
    from public.message_reactions
    where message_id = p_message_id
      and user_id = v_me
      and emoji = p_emoji
  ) then
    delete from public.message_reactions
    where message_id = p_message_id
      and user_id = v_me
      and emoji = p_emoji;
  else
    insert into public.message_reactions (message_id, user_id, emoji)
    values (p_message_id, v_me, p_emoji)
    on conflict do nothing;
  end if;
end;
$$;

-- Get all reactions for a message (participants only).
create or replace function public.get_message_reactions(p_message_id uuid)
returns table (
  message_id uuid,
  user_id uuid,
  emoji text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.message_id, r.user_id, r.emoji, r.created_at
  from public.message_reactions r
  where r.message_id = p_message_id
    and exists (
      select 1
      from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = r.message_id
        and p.user_id = (select auth.uid())
    );
$$;

-- Create a group conversation with the given members. The caller becomes admin.
create or replace function public.create_group_conversation(p_name text, p_member_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_conv uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned.';
  end if;

  if char_length(trim(coalesce(p_name, ''))) < 1 or char_length(trim(p_name)) > 100 then
    raise exception 'Group name is required (maximum 100 characters).';
  end if;

  -- Validate all members exist and are not banned.
  if exists (
    select 1 from unnest(p_member_ids) as uid
    where not exists (select 1 from public.profiles where id = uid)
  ) then
    raise exception 'One or more members not found.';
  end if;

  if exists (
    select 1 from unnest(p_member_ids) as uid
    join public.profiles p on p.id = uid
    where p.banned = true
  ) then
    raise exception 'One or more members are banned.';
  end if;

  -- Include the caller in the member list.
  if not (v_me = any(p_member_ids)) then
    p_member_ids := array_append(p_member_ids, v_me);
  end if;

  insert into public.conversations (type) values ('group') returning id into v_conv;

  insert into public.group_conversation_meta (conversation_id, name, creator_id)
  values (v_conv, trim(p_name), v_me);

  insert into public.conversation_participants (conversation_id, user_id, role)
  select v_conv, unnest(p_member_ids),
    case when unnest(p_member_ids) = v_me then 'admin' else 'member' end;

  return v_conv;
end;
$$;

-- Add a member to a group conversation. Admin only.
create or replace function public.add_group_member(p_conversation_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if not exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = p_conversation_id and p.user_id = v_me and p.role = 'admin'
  ) then
    raise exception 'Only a group admin can add members.';
  end if;

  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'User not found.';
  end if;

  if exists (
    select 1 from public.profiles where id = p_user_id and banned = true
  ) then
    raise exception 'User is banned.';
  end if;

  insert into public.conversation_participants (conversation_id, user_id, role)
  values (p_conversation_id, p_user_id, 'member')
  on conflict do nothing;
end;
$$;

-- Remove a member from a group conversation. Admin can remove anyone; user can remove self.
create or replace function public.remove_group_member(p_conversation_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_caller_role text;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  select role into v_caller_role
  from public.conversation_participants
  where conversation_id = p_conversation_id and user_id = v_me;

  if v_caller_role is null then
    raise exception 'You are not a participant in this conversation.';
  end if;

  if p_user_id <> v_me and v_caller_role <> 'admin' then
    raise exception 'Only a group admin can remove other members.';
  end if;

  delete from public.conversation_participants
  where conversation_id = p_conversation_id and user_id = p_user_id;

  -- If the group is now empty, delete the conversation and meta.
  if not exists (
    select 1 from public.conversation_participants where conversation_id = p_conversation_id
  ) then
    delete from public.group_conversation_meta where conversation_id = p_conversation_id;
    delete from public.conversations where id = p_conversation_id;
  end if;
end;
$$;

-- Update group info (name, description, avatar). Admin only.
create or replace function public.update_group_info(
  p_conversation_id uuid,
  p_name text,
  p_description text,
  p_avatar_url text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if not exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = p_conversation_id
      and p.user_id = v_me
      and p.role = 'admin'
  ) then
    raise exception 'Only a group admin can update group info.';
  end if;

  update public.group_conversation_meta
  set name = coalesce(nullif(trim(p_name), ''), name),
      description = p_description,
      avatar_url = p_avatar_url,
      updated_at = now()
  where conversation_id = p_conversation_id;
end;
$$;

-- Get group info + participant list for a conversation.
create or replace function public.get_group_info(p_conversation_id uuid)
returns table (
  conversation_id uuid,
  name text,
  description text,
  avatar_url text,
  creator_id uuid,
  created_at timestamptz,
  updated_at timestamptz,
  member_count integer,
  participants jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    m.conversation_id,
    m.name,
    m.description,
    m.avatar_url,
    m.creator_id,
    m.created_at,
    m.updated_at,
    (select count(*) from public.conversation_participants p where p.conversation_id = m.conversation_id) as member_count,
    (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'user_id', p.user_id,
          'display_name', pr.display_name,
          'avatar_url', pr.avatar_url,
          'role', p.role
        )
        order by p.role = 'admin' desc, pr.display_name
      ), '[]'::jsonb)
      from public.conversation_participants p
      join public.profiles pr on pr.id = p.user_id
      where p.conversation_id = m.conversation_id
    ) as participants
  from public.group_conversation_meta m
  where m.conversation_id = p_conversation_id;
$$;

-- ---------------------------------------------------------------------------
-- Storage buckets: chat-attachments (add audio), stickers (public)
-- ---------------------------------------------------------------------------

-- Extend chat-attachments to allow audio files alongside images/PDF.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-attachments', 'chat-attachments', false, 20971520, array[
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf',
  'audio/ogg', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/webm'
])
on conflict (id) do update
  set public = false,
      file_size_limit = 20971520,
      allowed_mime_types = array[
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'audio/ogg', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/webm'
      ];

-- Public stickers bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('stickers', 'stickers', true, 1048576, array['image/png', 'image/webp', 'image/gif', 'image/jpeg'])
on conflict (id) do update
  set public = true,
      file_size_limit = 1048576,
      allowed_mime_types = array['image/png', 'image/webp', 'image/gif', 'image/jpeg'];

-- Default sticker pack (Telegram-style emoji stickers as inline SVG data URIs).
-- Seed only when the catalog is empty so re-running this file does not duplicate stickers.
do $$
begin
if not exists (select 1 from public.stickers) then
insert into public.stickers (id, emoji, file_name, file_url, mime_type, file_size)
values
  (gen_random_uuid(), '😂', 'laugh.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23ffe082"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%82</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '❤️', 'heart.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23ffcdd2"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%E2%9D%A4%EF%B8%8F</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '👍', 'thumbsup.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23e8f5e9"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%91%8D</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '😍', 'heart-eyes.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23fff3e0"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%8D</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '😭', 'crying.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23e3f2fd"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%AD</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '😊', 'blush.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23fff9c4"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%8A</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '🤔', 'thinking.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23f3e5f5"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%A4%94</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '😎', 'sunglasses.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23e1f5fe"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%8E</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '😡', 'angry.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23ffebee"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%98%A1</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '🎉', 'party.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23f3e5f5"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%8E%89</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '👏', 'applause.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23e8f5e9"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%91%8F</text></svg>', 'image/svg+xml', 512),
  (gen_random_uuid(), '🔥', 'fire.svg', 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%23fff3e0"/><text x="50%" y="80%" font-size="72" text-anchor="middle" dominant-baseline="middle">%F0%9F%94%A5</text></svg>', 'image/svg+xml', 512);
end if;
end $$;

drop policy if exists "stickers_select_public" on storage.objects;
create policy "stickers_select_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'stickers');

drop policy if exists "stickers_insert_admin" on storage.objects;
create policy "stickers_insert_admin"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'stickers' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Admin bulk action: batch ban/unban/role change for multiple accounts.
-- Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_bulk_action(
  p_user_ids uuid[],
  p_action text,
  p_reason text default null
)
returns table (
  user_id uuid,
  success boolean,
  error text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_action text := lower(trim(coalesce(p_action, '')));
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_admin_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can perform bulk actions.';
  end if;

  if v_action not in ('ban', 'unban', 'set_role_user', 'set_role_admin') then
    raise exception 'Invalid bulk action.';
  end if;

  -- Cannot ban/demote the last admin.
  if v_action in ('ban', 'set_role_user') then
    select count(*) into v_admin_count
    from public.profiles
    where role = 'admin' and id = any(p_user_ids);

    if v_admin_count > 0 then
      select count(*) into v_admin_count
      from public.profiles
      where role = 'admin';

      if v_admin_count <= (select count(*) from public.profiles where role = 'admin' and id = any(p_user_ids)) then
        raise exception 'Cannot ban or demote the last admin account(s).';
      end if;
    end if;
  end if;

  foreach v_uid in array p_user_ids loop
    if v_uid = auth.uid() then
      user_id := v_uid;
      success := false;
      error := 'Cannot modify your own account.';
      return next;
      continue;
    end if;

    if not exists (select 1 from public.profiles where id = v_uid) then
      user_id := v_uid;
      success := false;
      error := 'User not found.';
      return next;
      continue;
    end if;

    begin
      if v_action = 'ban' then
        update public.profiles
        set banned = true,
            ban_reason = coalesce(v_reason, 'Banned by admin'),
            banned_at = now(),
            updated_at = now()
        where id = v_uid;
      elsif v_action = 'unban' then
        update public.profiles
        set banned = false,
            ban_reason = null,
            banned_at = null,
            ban_expires_at = null,
            updated_at = now()
        where id = v_uid;
      elsif v_action = 'set_role_user' then
        update public.profiles
        set role = 'user',
            updated_at = now()
        where id = v_uid;
      elsif v_action = 'set_role_admin' then
        update public.profiles
        set role = 'admin',
            updated_at = now()
        where id = v_uid;
      end if;

      user_id := v_uid;
      success := true;
      error := null;
      return next;
    exception when others then
      user_id := v_uid;
      success := false;
      error := sqlerrm;
      return next;
    end;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: edit any message. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_edit_message(
  p_message_id uuid,
  p_body text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can edit messages.';
  end if;

  if char_length(trim(coalesce(p_body, ''))) < 1 then
    raise exception 'Message cannot be empty.';
  end if;

  update public.messages
  set body = trim(p_body),
      edited_at = now()
  where id = p_message_id;

  if not found then
    raise exception 'Message not found.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: list direct messages with search. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_list_direct_messages(
  p_search text default null,
  p_limit int default 50,
  p_offset int default 0
)
returns table (
  id uuid,
  conversation_id uuid,
  sender_id uuid,
  sender_name text,
  sender_email text,
  recipient_id uuid,
  recipient_name text,
  recipient_email text,
  body text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can list direct messages.';
  end if;

  return query
  select
    dm.id,
    dm.conversation_id,
    dm.sender_id,
    s.display_name as sender_name,
    s.email as sender_email,
    cp2.user_id as recipient_id,
    r.display_name as recipient_name,
    r.email as recipient_email,
    dm.body,
    dm.created_at
  from public.direct_messages dm
  join public.profiles s on s.id = dm.sender_id
  join public.conversation_participants cp1 on cp1.conversation_id = dm.conversation_id
  join public.conversation_participants cp2 on cp2.conversation_id = dm.conversation_id and cp2.user_id <> dm.sender_id
  join public.profiles r on r.id = cp2.user_id
  where (p_search is null or dm.body ilike '%' || p_search || '%')
  order by dm.created_at desc
  limit p_limit
  offset p_offset;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: edit any direct message. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_edit_direct_message(
  p_message_id uuid,
  p_body text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can edit direct messages.';
  end if;

  if char_length(trim(coalesce(p_body, ''))) < 1 then
    raise exception 'Message cannot be empty.';
  end if;

  update public.direct_messages
  set body = trim(p_body),
      edited_at = now()
  where id = p_message_id;

  if not found then
    raise exception 'Direct message not found.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: delete any direct message. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_delete_direct_message(
  p_message_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can delete direct messages.';
  end if;

  delete from public.direct_messages
  where id = p_message_id;

  if not found then
    raise exception 'Direct message not found.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- User action: report a message (class chat or direct). Anyone can report.
-- ---------------------------------------------------------------------------

create or replace function public.report_message(
  p_message_id uuid,
  p_message_type text,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to report a message.';
  end if;

  if char_length(trim(coalesce(p_reason, ''))) < 1 then
    raise exception 'A reason is required.';
  end if;

  if p_message_type not in ('class', 'direct') then
    raise exception 'Invalid message type.';
  end if;

  insert into public.message_reports (message_id, message_type, reporter_id, reason)
  values (p_message_id, p_message_type, auth.uid(), trim(p_reason));
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: get message reports. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_get_message_reports(
  p_status text default 'pending'
)
returns table (
  id uuid,
  message_id uuid,
  message_type text,
  reporter_id uuid,
  reporter_name text,
  reason text,
  status text,
  admin_id uuid,
  admin_action text,
  resolved_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can view message reports.';
  end if;

  return query
  select
    mr.id,
    mr.message_id,
    mr.message_type,
    mr.reporter_id,
    p.display_name as reporter_name,
    mr.reason,
    mr.status,
    mr.admin_id,
    mr.admin_action,
    mr.resolved_at,
    mr.created_at
  from public.message_reports mr
  join public.profiles p on p.id = mr.reporter_id
  where mr.status = p_status
  order by mr.created_at desc;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: resolve a message report. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_resolve_report(
  p_report_id uuid,
  p_action text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_message_id uuid;
  v_message_type text;
  v_sender_id uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can resolve reports.';
  end if;

  if p_action not in ('delete_message', 'mute_sender', 'dismiss') then
    raise exception 'Invalid action.';
  end if;

  select message_id, message_type into v_message_id, v_message_type
  from public.message_reports
  where id = p_report_id and status = 'pending';

  if not found then
    raise exception 'Report not found or already resolved.';
  end if;

  if p_action = 'delete_message' then
    if v_message_type = 'class' then
      delete from public.messages where id = v_message_id;
    elsif v_message_type = 'direct' then
      delete from public.direct_messages where id = v_message_id;
    end if;
  elsif p_action = 'mute_sender' then
    select sender_id into v_sender_id
    from public.direct_messages
    where id = v_message_id;

    if not found then
      select user_id into v_sender_id
      from public.messages
      where id = v_message_id;
    end if;

    update public.profiles
    set ban_expires_at = now() + interval '24 hours',
        updated_at = now()
    where id = v_sender_id;
  end if;

  update public.message_reports
  set status = 'resolved',
      admin_id = auth.uid(),
      admin_action = p_action,
      resolved_at = now()
  where id = p_report_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin action: set temporary mute on a user. Admin only.
-- ---------------------------------------------------------------------------

create or replace function public.admin_set_mute(
  p_user_id uuid,
  p_expires_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only an admin can mute users.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot mute your own admin account.';
  end if;

  update public.profiles
  set ban_expires_at = p_expires_at,
      updated_at = now()
  where id = p_user_id;

  if not found then
    raise exception 'User not found.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Function execute privileges for new RPCs
-- ---------------------------------------------------------------------------

revoke all on function public.toggle_message_reaction(uuid, text) from public, anon, authenticated;
revoke all on function public.get_message_reactions(uuid) from public, anon, authenticated;
revoke all on function public.create_group_conversation(text, uuid[]) from public, anon, authenticated;
revoke all on function public.add_group_member(uuid, uuid) from public, anon, authenticated;
revoke all on function public.remove_group_member(uuid, uuid) from public, anon, authenticated;
revoke all on function public.update_group_info(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.get_group_info(uuid) from public, anon, authenticated;

grant execute on function public.toggle_message_reaction(uuid, text) to authenticated;
grant execute on function public.get_message_reactions(uuid) to authenticated;
grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;
grant execute on function public.add_group_member(uuid, uuid) to authenticated;
grant execute on function public.remove_group_member(uuid, uuid) to authenticated;
grant execute on function public.update_group_info(uuid, text, text, text) to authenticated;
grant execute on function public.get_group_info(uuid) to authenticated;

revoke all on function public.admin_bulk_action(uuid[], text, text) from public, anon, authenticated;
revoke all on function public.admin_edit_message(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_get_notes(uuid) from public, anon, authenticated;
revoke all on function public.admin_add_note(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_edit_note(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_delete_note(uuid) from public, anon, authenticated;
revoke all on function public.admin_list_direct_messages(text, int, int) from public, anon, authenticated;
revoke all on function public.admin_edit_direct_message(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_delete_direct_message(uuid) from public, anon, authenticated;
revoke all on function public.report_message(uuid, text, text) from public, anon, authenticated;
revoke all on function public.admin_get_message_reports(text) from public, anon, authenticated;
revoke all on function public.admin_resolve_report(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_set_mute(uuid, timestamptz) from public, anon, authenticated;

grant execute on function public.admin_bulk_action(uuid[], text, text) to authenticated;
grant execute on function public.admin_edit_message(uuid, text) to authenticated;
grant execute on function public.admin_get_notes(uuid) to authenticated;
grant execute on function public.admin_add_note(uuid, text) to authenticated;
grant execute on function public.admin_edit_note(uuid, text) to authenticated;
grant execute on function public.admin_delete_note(uuid) to authenticated;
grant execute on function public.admin_list_direct_messages(text, int, int) to authenticated;
grant execute on function public.admin_edit_direct_message(uuid, text) to authenticated;
grant execute on function public.admin_delete_direct_message(uuid) to authenticated;
grant execute on function public.report_message(uuid, text, text) to authenticated;
grant execute on function public.admin_get_message_reports(text) to authenticated;
grant execute on function public.admin_resolve_report(uuid, text) to authenticated;
grant execute on function public.admin_set_mute(uuid, timestamptz) to authenticated;

-- ---------------------------------------------------------------------------
-- Messaging Phase 2: per-user mute, pinned direct messages, forward, last seen
-- Safe to run more than once. Does not delete data.
-- ---------------------------------------------------------------------------

-- Move mute settings from conversations to conversation_participants (per-user mute).
alter table public.conversations drop column if exists is_muted;
alter table public.conversations drop column if exists muted_until;

alter table public.conversation_participants add column if not exists is_muted boolean not null default false;
alter table public.conversation_participants add column if not exists muted_until timestamptz;

-- Pinned direct messages: one row per pinned message in a conversation.
create table if not exists public.pinned_direct_messages (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.direct_messages (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  pinned_by uuid not null references auth.users (id) on delete cascade,
  pinned_at timestamptz not null default now(),
  unique (message_id)
);

create index if not exists pinned_direct_messages_conversation_idx
  on public.pinned_direct_messages (conversation_id);
create index if not exists pinned_direct_messages_message_idx
  on public.pinned_direct_messages (message_id);

alter table public.pinned_direct_messages enable row level security;

do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('pinned_direct_messages')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end
$$;

revoke all on table public.pinned_direct_messages from anon, authenticated;
grant select on table public.pinned_direct_messages to authenticated;

drop policy if exists "pinned_direct_messages_select_participants" on public.pinned_direct_messages;
create policy "pinned_direct_messages_select_participants"
  on public.pinned_direct_messages for select
  to authenticated
  using (
    exists (
      select 1 from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = pinned_direct_messages.message_id
        and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "pinned_direct_messages_insert_participants" on public.pinned_direct_messages;
create policy "pinned_direct_messages_insert_participants"
  on public.pinned_direct_messages for insert
  to authenticated
  with check (
    exists (
      select 1 from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = pinned_direct_messages.message_id
        and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "pinned_direct_messages_delete_participants" on public.pinned_direct_messages;
create policy "pinned_direct_messages_delete_participants"
  on public.pinned_direct_messages for delete
  to authenticated
  using (
    exists (
      select 1 from public.direct_messages m
      join public.conversation_participants p on p.conversation_id = m.conversation_id
      where m.id = pinned_direct_messages.message_id
        and p.user_id = (select auth.uid())
    )
  );

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pinned_direct_messages') then
    alter publication supabase_realtime add table public.pinned_direct_messages;
  end if;
end $$;

-- Class chat realtime: new/edited messages and reaction changes.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='class_message_reactions') then
    alter publication supabase_realtime add table public.class_message_reactions;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- RPC functions
-- ---------------------------------------------------------------------------

-- Let the current user set their own mute for a conversation. Only their own
-- participant row can be changed.
create or replace function public.set_conversation_mute(
  p_conversation_id uuid,
  p_muted_until timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  update public.conversation_participants
  set is_muted = (p_muted_until is not null),
      muted_until = p_muted_until
  where conversation_id = p_conversation_id
    and user_id = v_me;

  if not found then
    raise exception 'You are not a participant in this conversation.';
  end if;
end;
$$;

-- Toggle a pin on a direct message. Any participant can pin or unpin.
create or replace function public.toggle_pin_message(p_message_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_conversation_id uuid;
  v_exists boolean;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  select conversation_id into v_conversation_id
  from public.direct_messages
  where id = p_message_id;

  if v_conversation_id is null then
    raise exception 'Message not found.';
  end if;

  if not exists (
    select 1 from public.conversation_participants me
    where me.conversation_id = v_conversation_id and me.user_id = v_me
  ) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  select exists (
    select 1 from public.pinned_direct_messages where message_id = p_message_id
  ) into v_exists;

  if v_exists then
    delete from public.pinned_direct_messages where message_id = p_message_id;
  else
    insert into public.pinned_direct_messages (message_id, conversation_id, pinned_by)
    values (p_message_id, v_conversation_id, v_me)
    on conflict do nothing;
  end if;
end;
$$;

-- Forward a direct message to another conversation the user participates in.
create or replace function public.forward_message(
  p_message_id uuid,
  p_target_conversation_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_msg_id uuid;
  v_source_conversation_id uuid;
  v_body text;
  v_attachment_id uuid;
begin
  if v_me is null then
    raise exception 'You must be signed in.';
  end if;

  if public.is_banned() then
    raise exception 'Your account is banned. You cannot forward messages.';
  end if;

  select dm.conversation_id, dm.body, dm.attachment_id
  into v_source_conversation_id, v_body, v_attachment_id
  from public.direct_messages dm
  where dm.id = p_message_id;

  if v_source_conversation_id is null then
    raise exception 'Message not found.';
  end if;

  if not exists (
    select 1 from public.conversation_participants
    where conversation_id = v_source_conversation_id and user_id = v_me
  ) then
    raise exception 'You are not a participant in the source conversation.';
  end if;

  if not exists (
    select 1 from public.conversation_participants
    where conversation_id = p_target_conversation_id and user_id = v_me
  ) then
    raise exception 'You are not a participant in the target conversation.';
  end if;

  insert into public.direct_messages (conversation_id, sender_id, body, attachment_id, reply_to_id)
  values (p_target_conversation_id, v_me, v_body, v_attachment_id, null)
  returning id into v_msg_id;

  -- Create a message_attachments row in the target conversation so target chat
  -- members can read both the attachment metadata and the storage file without
  -- needing access to the source chat.
  if v_attachment_id is not null then
    insert into public.message_attachments (conversation_id, sender_id, storage_path, file_name, mime_type, file_size, created_at)
    select p_target_conversation_id, v_me, ma.storage_path, ma.file_name, ma.mime_type, ma.file_size, now()
    from public.message_attachments ma
    where ma.id = v_attachment_id
    returning id into v_attachment_id;

    update public.direct_messages
    set attachment_id = v_attachment_id
    where id = v_msg_id;
  end if;

  insert into public.message_read_receipts (message_id, user_id)
  values (v_msg_id, v_me)
  on conflict do nothing;

  update public.conversations
  set updated_at = now()
  where id = p_target_conversation_id;

  return v_msg_id;
end;
$$;

-- Update the current user's last_seen_at. Only their own profile is touched.
create or replace function public.update_last_seen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then return; end if;

  update public.profiles
  set last_seen_at = now(),
      updated_at = now()
  where id = auth.uid();
end;
$$;

-- Get pinned message ids for a conversation (participants only).
create or replace function public.get_pinned_message_ids(p_conversation_id uuid)
returns table (message_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select message_id
  from public.pinned_direct_messages
  where conversation_id = p_conversation_id
    and exists (
      select 1 from public.conversation_participants p
      where p.conversation_id = p_conversation_id
        and p.user_id = (select auth.uid())
    );
$$;

-- ---------------------------------------------------------------------------
-- Updated get_conversation_list with per-user mute status
-- ---------------------------------------------------------------------------

drop function if exists public.get_conversation_list();

create function public.get_conversation_list()
returns table (
  id uuid, type text, updated_at timestamptz,
  last_message_id uuid, last_message_body text, last_message_sender_id uuid, last_message_created_at timestamptz,
  unread_count integer,
  partner_id uuid, partner_name text, partner_avatar_url text,
  is_muted boolean, muted_until timestamptz,
  group_name text, group_description text, group_avatar_url text, member_count integer, group_participants jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
declare v_me uuid := auth.uid();
begin
  return query
  with participant_convs as (
    select c.id, c.type, c.updated_at, p.is_muted, p.muted_until
    from public.conversations c
    join public.conversation_participants p on p.conversation_id = c.id and p.user_id = v_me
  ),
  last_msg as (
    select distinct on (dm.conversation_id) dm.conversation_id, dm.id, dm.body, dm.sender_id, dm.created_at
    from public.direct_messages dm
    join participant_convs pc on pc.id = dm.conversation_id
    order by dm.conversation_id, dm.created_at desc
  ),
  unread as (
    select dm.conversation_id, count(*)::integer as cnt
    from public.direct_messages dm
    join participant_convs pc on pc.id = dm.conversation_id
    left join public.message_read_receipts r on r.message_id = dm.id and r.user_id = v_me
    where dm.sender_id <> v_me and r.message_id is null
    group by dm.conversation_id
  ),
  partners as (
    select cp.conversation_id, cp.user_id as partner_id, pr.display_name as partner_name, pr.avatar_url as partner_avatar_url
    from public.conversation_participants cp
    join public.profiles pr on pr.id = cp.user_id
    where cp.user_id <> v_me
  ),
  group_info as (
    select g.conversation_id, g.name as group_name, g.description as group_description, g.avatar_url as group_avatar_url,
           (select count(*) from public.conversation_participants p2 where p2.conversation_id = g.conversation_id)::integer as member_count,
           coalesce((
             select jsonb_agg(jsonb_build_object('userId', p2.user_id, 'displayName', pr.display_name, 'avatarUrl', pr.avatar_url, 'role', p2.role))
             from public.conversation_participants p2
             join public.profiles pr on pr.id = p2.user_id
             where p2.conversation_id = g.conversation_id
           ), '[]'::jsonb) as group_participants
    from public.group_conversation_meta g
  )
  select pc.id, pc.type, pc.updated_at,
         lm.id as last_message_id, lm.body as last_message_body, lm.sender_id as last_message_sender_id, lm.created_at as last_message_created_at,
         coalesce(u.cnt, 0)::integer as unread_count,
         pt.partner_id, pt.partner_name, pt.partner_avatar_url,
         pc.is_muted, pc.muted_until,
         gi.group_name, gi.group_description, gi.group_avatar_url, gi.member_count, gi.group_participants
  from participant_convs pc
  left join last_msg lm on lm.conversation_id = pc.id
  left join unread u on u.conversation_id = pc.id
  left join partners pt on pt.conversation_id = pc.id and pc.type = 'direct'
  left join group_info gi on gi.conversation_id = pc.id and pc.type = 'group'
  order by pc.updated_at desc;
end;
$$;

revoke execute on function public.get_conversation_list() from public, anon;
grant execute on function public.get_conversation_list() to authenticated;

revoke all on function public.set_conversation_mute(uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.toggle_pin_message(uuid) from public, anon, authenticated;
revoke all on function public.forward_message(uuid, uuid) from public, anon, authenticated;
revoke all on function public.update_last_seen() from public, anon, authenticated;
revoke all on function public.get_pinned_message_ids(uuid) from public, anon, authenticated;

grant execute on function public.set_conversation_mute(uuid, timestamptz) to authenticated;
grant execute on function public.toggle_pin_message(uuid) to authenticated;
grant execute on function public.forward_message(uuid, uuid) to authenticated;
grant execute on function public.update_last_seen() to authenticated;
grant execute on function public.get_pinned_message_ids(uuid) to authenticated;

