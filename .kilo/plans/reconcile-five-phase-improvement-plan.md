# Reconcile — five-phase improvement plan (updated)

**Branch:** `phase-1-security-rls-study-tables` (at commit `e39b691` on `origin/phase-1-security-rls-study-tables`). Do NOT reset, rebase, or force-push. Build on top of `e39b691` with ONE new commit per phase. Do not merge into `main`.

**Plan file:** `.kilo/plans/reconcile-five-phase-improvement-plan.md`

**Rules (honored strictly):**
- Commit each phase separately. After each phase run `validate:questions`, `typecheck`, `lint`, `test`, `build`; then commit + push the branch and stop for approval.
- Ask before any database change; give the exact SQL first. Never delete user data.
- Do not invent accounting/tax rules; do not copy textbook text.
- Test messaging with two accounts. State "not tested" if no live Supabase project is available; give manual steps.
- Never call unfinished work complete.

## Verified current state (branch `e39b691`)

- Messaging library at `src/lib/messaging/{directory,conversations,direct-messages,attachments,reactions,class-chat,group,admin-oversight,helpers,index}.ts` (domain modules, barrel re-export).
- `getMessages(conversationId, limit=100, before?)` returns OLDEST 100 first, ordered ascending. Needs: newest 50 first; load older on scroll up while keeping scroll position.
- `ChatWindow.tsx` realtime: subscribes to `direct_messages` INSERT/DELETE + typing broadcast ONLY. Missing: UPDATE (edits), `message_reactions` INSERT/DELETE (reactions), `message_read_receipts` (read ticks), `conversations` (chat list). No `supabase_realtime` publication entries in `schema.sql`.
- `getConversations()` is a multi-query loop: conversations → participants → messages → receipts → profiles → per-group `get_group_info` RPC. Needs: ONE efficient query returning last message + unread count per conversation.
- Attachment uploads: `create_message_attachment` RPC already gates on conversation membership. Storage insert policy `chat_attachments_insert_authenticated` allows ANY authenticated user to insert into `chat-attachments` bucket (namespaced per conversation). Needs tightening to conversation/class-group members for both `conversations/<conversationId>/...` and `class-chats/<groupId>/...` paths.
- `schema.sql` has RLS on messaging tables. No Realtime publication. No `pinned_direct_messages` table.
- `ChatWindow.tsx` type `'direct' | 'group'`; direct send/reply/edit/delete/react/search/files/voice exist via `send_message`/`send_message_withAttachment`/`searchDirectMessages`/`uploadAndAttachFile`/`uploadVoiceMessage`. Group conversations reuse same `send_message` RPC. Class chat (`messages` table, `class-chat.ts`) has `sendClassMessage` only.
- User confirms class chat reactions, pin/unpin ALREADY exist — do NOT rebuild them.
- Empty stray entries `git` and `]` at repo root (Phase 5 cleanup, out of scope for Phase 1).
- Design system, navigation/home, learning (accuracy by area + spaced review), RLS on study tables, and file splits are ALREADY in `e39b691` — do not rewrite.

## Phase 1 — FIX MESSAGING (implementation-ready now)

### Goal
Make direct messaging Telegram-grade: load newest-first with older-on-scroll, realtime for edits/reactions/read-ticks/chat-list, single-query conversation list, attachment uploads restricted to chats the user belongs to.

### Database SQL (apply to your live Supabase project — one block, idempotent, wait for me to confirm before code changes)

Paste this whole block into Supabase Dashboard > SQL Editor > Run. Safe to run twice. Never share your service_role key.

```sql
-- Reconcile · Messaging Phase 1: Realtime publication, conversation list RPC,
-- chat-attachments policies (conversation + class group members), read receipt policies.
-- Safe to run more than once. Does not delete data.

-- 1. Realtime publication (idempotent)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='direct_messages') then
    alter publication supabase_realtime add table public.direct_messages;
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_reactions') then
    alter publication supabase_realtime add table public.message_reactions;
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

-- 2. Single-query conversation list RPC (last message + unread count per conversation)
create or replace function public.get_conversation_list()
returns table (
  id uuid, type text, updated_at timestamptz,
  last_message_id uuid, last_message_body text, last_message_sender_id uuid, last_message_created_at timestamptz,
  unread_count integer,
  partner_id uuid, partner_name text, partner_avatar_url text,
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
    select c.id, c.type, c.updated_at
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

-- 3. Read receipts: conversation participants select (senders get read ticks); insert limited to own receipts.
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

-- 4. Storage policies for both path prefixes: conversations/<conversationId>/... and class-chats/<groupId>/...
--    Upload/download allowed only for conversation members, class-group members, or admins.
drop policy if exists "chat_attachments_select_participants" on storage.objects;
create policy "chat_attachments_select_participants"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (
      -- direct conversation attachments
      exists (
        select 1 from public.conversation_participants p
        where p.user_id = (select auth.uid())
          and p.conversation_id::text = split_part(name, '/', 2)
      )
      -- class chat attachments (class members or admins)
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
```

### Tasks

**1.1 `getMessages` — newest 50 first, older-on-scroll, keep scroll position** (`src/lib/messaging/direct-messages.ts`)
- Default `limit` = 50; order `created_at desc`; apply `before` filter on `created_at`; reverse page to oldest-first for display; `hasMore` from `rows.length > limit`.
- `before` = `createdAt` of oldest message currently shown (passed by caller when loading older).

**1.2 Realtime** (`src/components/ChatWindow.tsx`)
- Keep existing INSERT/DELETE + typing listeners.
- Add `direct_messages` UPDATE listener (edits) — upsert edited message by id.
- Add `message_reactions` INSERT/DELETE listeners — update reaction bubbles by message id (no `conversation_id` filter; match deleted PK against loaded rows).
- Add `message_read_receipts` INSERT listener — mark message read by id.
- Add `conversations` UPDATE listener — refresh chat-list last message/updated_at when applicable.
- Subscribe to chat-list changes where the list is rendered (`ConversationsList.tsx`) so it updates when no chat is open.

**1.3 One query for last message + unread count** (`src/lib/messaging/conversations.ts`)
- Replace the multi-query `getConversations()` loop with a call to `get_conversation_list()` RPC; map to `Conversation[]` type (include group `description` and `participants` if UI uses them).
- Remove per-chat and per-message request loops. Cast `unread_count`/`member_count` to integer.

**1.4 Attachment uploads only into chats the user belongs to**
- `create_message_attachment` RPC already enforces conversation membership (direct chats). For class chats (`class-chats/...`), the storage insert policy now restricts to class members/admins. No user-visible change.

**1.5 Verify direct / group / class chat ops** (check only; flag gaps, do not over-build)
- Direct: send✓ reply✓ edit✓ delete✓ react✓ search✓ files✓ voice✓ pin✗ (no `pinned_direct_messages` table).
- Group: send✓ (same `send_message` RPC); reply/edit/delete/react/search/files/voice reuse direct library; pin✗ (group conversation pin not in scope; class chat `pinned_class_messages` is separate).
- Class chat (`messages` table): sendClassMessage✓; reactions/pin/unpin already exist per user — do NOT rebuild. edit/delete/react/search/files/voice — not in library (out of Phase 1; flag).
- Report present/missing; no new tables unless user approves.

**1.6 Fix group participant mapping** (`src/lib/messaging/group.ts`)
- `getGroupInfo` passes `row.participants` through. Map DB field names `user_id`→`userId`, `display_name`→`displayName`, `avatar_url`→`avatarUrl` to TypeScript `GroupParticipant` fields.

**1.7 Two-account test** → "not tested" (no live Supabase credentials in this session). Provide manual steps for the user.

### Files to change (Phase 1)
- `src/lib/messaging/direct-messages.ts` — `getMessages` newest-50-first + `before` paging.
- `src/lib/messaging/conversations.ts` — `getConversations()` via `get_conversation_list()` RPC; remove loops.
- `src/lib/messaging/group.ts` — participant field name mapping.
- `src/components/ChatWindow.tsx` — realtime UPDATE/reactions/read-ticks/conversations listeners; scroll-position preservation on older-message load; DELETE/reactions without conversation_id filter, match PK in code.
- `src/components/ConversationsList.tsx` — chat-list realtime subscription.
- `supabase/schema.sql` — replace old messaging policy definitions with the SQL block above (so rerunning doesn't undo fixes).

### Validation (Phase 1)
- `npm run validate:questions`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` — all must pass.
- Manual two-account test: "not tested" (no live Supabase). Steps: A & B sign in; A starts convo with B; B sends message → A sees instantly (realtime); A edits/deletes → B sees update; A reacts → B sees reaction bubble; A reads → B's unread badge clears; scroll up loads older messages keeping position; attachment upload restricted to shared chat.

### Deliverable & stop point
- One commit: `fix: messaging Phase 1 (newest-first load, realtime, single-query conversation list, attachment gating)`.
- Push branch `phase-1-security-rls-study-tables`.
- STOP for approval before Phase 2.

## Phases 2–5 (outlined, out of scope for now)
- Phase 2: Messaging like Telegram — desktop sidebar/chat split, mobile full-screen chat, bubbles grouped by sender, date separators, read ticks, unread divider, jump-to-bottom, context menu, swipe-to-reply, instant send with retry, drafts, typing/online, drag-drop paste, image viewer, one shared chat component.
- Phase 3: Design — one token system (#0f5f57, light/dark + switch), shared components everywhere, remove unused CSS from globals.css, check 360px & desktop, show screenshots.
- Phase 4: Study — review 1/3/7 days reset on wrong, daily goal & streak, exam countdown (user-set date), question bookmarks, "report a mistake", search across study notes.
- Phase 5: Convenience — PWA, unread alerts, browser notifications, first-time guide, remove empty `git` and `]` files, split large files without behaviour change.

## Open question for the user
You confirmed you have a live Supabase project. The full revised SQL block is above — run it in Supabase Dashboard > SQL Editor before the code changes take full effect (realtime won't deliver events until the publication includes the tables). Confirm when you've run it, then I'll implement Phase 1 code.
