# Plan: Telegram-Style Messaging (Rich Features + Group Chats)

**Goal:** Make direct messaging convenient and Telegram-like for all users: rich messaging (emoji reactions, voice messages via in-browser recording, stickers, message quoting), plus group chats with creator-admin model, on top of the existing 1:1 direct messaging.

**Scope:** Both 1:1 and group conversations. Creator-admin model for groups.

## Current state (already built)

- 1:1 direct messaging works: `conversations`, `conversation_participants`, `direct_messages`, `message_attachments`, `message_read_receipts` tables + RLS + RPC functions.
- `src/lib/messaging.ts` has RPC wrappers: `send_message`, `edit_message`, `delete_message`, `sendTextMessage`, `uploadAndAttachFile`, `sendMessageWithAttachment`, `getConversations`, `getMessages`, `getReadStatus`, `getOrCreateConversation`, `getConversationPartner`, `getUserDirectory`, `updateAvatarUrl`, `uploadAvatar`.
- `src/components/UserDirectory.tsx` — searchable user list with online status dots.
- `src/components/ConversationsList.tsx` — conversation list with avatar, name, preview, time, unread badge.
- `src/components/ChatWindow.tsx` — chat bubbles (sent right, received left), read ticks (single/double), typing indicator, attachments (images/PDF), reply bar, edit/delete, lightbox, jump-to-latest, load-older.
- `src/app/messages/layout.tsx` — split view: left sidebar (directory + conversations), right main panel (chat window).
- `src/app/messages/page.tsx` and `src/app/messages/[conversationId]/page.tsx` — pages wired to the layout.
- `supabase/schema.sql` — includes direct messaging tables, RPC functions, storage bucket `chat-attachments` (private), avatars bucket (public).

**Already done:** message quoting (reply_to_id), read receipts, typing indicators, online status, attachments, edit/delete own messages.

## What to add

### 1. Database schema (supabase/schema.sql)

New tables:
- `message_reactions` — emoji reactions on messages: `(message_id, user_id, emoji, created_at)`, PK (message_id, user_id, emoji), RLS: participants can read/react/remove own reactions.
- `message_reactions` needs an RPC `toggle_message_reaction(p_message_id, p_emoji)` — upsert own reaction, delete if same emoji already set by user.
- `conversation_types` — add `type` column to `conversations` (`'direct'` | `'group'`), default `'direct'`.
- `group_conversation_meta` — group name, description, avatar_url, creator_id, created_at, updated_at. PK = conversation_id.
- `conversation_participants` — add `role` column (`'admin'` | `'member'`), default `'member'`. For direct conversations both are `'member'`.
- `stickers` — sticker catalog: `(id, emoji, file_url, file_name, mime_type, file_size, created_at)`. RLS: read all, insert admin only.
- Storage bucket `chat-attachments` already exists — allow `audio/ogg`, `audio/mpeg`, `audio/wav`, `audio/mp4` MIME types alongside existing image/PDF.
- Storage bucket `stickers` (public) — for sticker images.

RPC functions to add:
- `toggle_message_reaction(p_message_id uuid, p_emoji text)` — security definer, participant-only.
- `get_message_reactions(p_message_id uuid)` — returns reactions for a message (participants only).
- `create_group_conversation(p_name text, p_member_ids uuid[])` — creates conversation + participants with creator as admin.
- `add_group_member(p_conversation_id, p_user_id)` — admin only.
- `remove_group_member(p_conversation_id, p_user_id)` — admin only (or self-leave).
- `update_group_info(p_conversation_id, p_name, p_description, p_avatar_url)` — admin only.
- `get_group_info(p_conversation_id)` — returns group meta + participant list.

RLS policies for new tables following existing patterns (security definer where needed).

### 2. Types (src/types/index.ts)

Add to existing interfaces or new:
- `MessageReaction` — `{ messageId, userId, emoji, createdAt }`
- `GroupInfo` — `{ conversationId, name, description, avatarUrl, creatorId, createdAt, updatedAt }`
- Extend `Conversation` with `type: 'direct' | 'group'`, `groupInfo?: GroupInfo`
- Extend `ConversationParticipant` with `role: 'admin' | 'member'`
- `Sticker` — `{ id, emoji, fileUrl, fileName, mimeType, fileSize }`
- `VoiceMessage` — reuse `AttachmentInfo` with audio MIME type

### 3. Library (src/lib/messaging.ts)

Add functions:
- `toggleMessageReaction(messageId, emoji)`
- `getMessageReactions(messageId)`
- `createGroupConversation(name, memberIds)`
- `addGroupMember(conversationId, userId)`
- `removeGroupMember(conversationId, userId)`
- `updateGroupInfo(conversationId, name, description, avatarUrl)`
- `getGroupInfo(conversationId)`
- `uploadVoiceMessage(conversationId, audioBlob)` — records/upload audio to `chat-attachments` bucket, creates attachment record, sends message with attachment.
- `getStickers()` — fetch sticker catalog
- `updateAvatarUrl` already exists

Update `getConversations()` to include `type` and `groupInfo` per conversation. Update `Conversation` type accordingly.

### 4. Components

**`src/components/MessageReactions.tsx`** (new)
- Reaction picker (emoji grid) attached to a message bubble.
- Shows reaction count + user avatars/names per emoji.
- Click to add/remove own reaction.
- Long-press or hover reveals reaction list.

**`src/components/StickerPicker.tsx`** (new)
- Grid of stickers from `getStickers()`.
- Click to send sticker as message attachment.

**`src/components/VoiceRecorder.tsx`** (new)
- Record audio via MediaRecorder API.
- Show waveform/duration while recording.
- Send as voice message attachment (audio/ogg or audio/webm).
- Playback button for received voice messages (audio element).

**`src/components/GroupInfoPanel.tsx`** (new)
- Group name, description, avatar.
- Member list with roles (admin badge).
- Add member button (admin only).
- Leave group / delete group (admin).

**`src/components/ConversationsList.tsx`** (update)
- Distinguish direct vs group conversations (group icon, group name).
- Show group member count or "2 participants" for direct.
- Pin/unpin conversation (visual pin indicator, pinned at top).
- Archive conversation (hide from list, optional unarchive).

**`src/components/UserDirectory.tsx`** (update)
- Add "New group chat" button at top of directory.
- Select multiple users → create group.

**`src/components/ChatWindow.tsx`** (update)
- Add reaction button to message actions (reply, edit, delete, react).
- Show reaction summary under message bubbles.
- Add sticker button in compose area.
- Add voice record button in compose area.
- Show voice message player for audio attachments.
- Show group info header (group name, members count) instead of single partner name.
- Message quoting already exists — keep.
- Search within conversation (optional, can be phase 2).

**`src/components/ChatHeader.tsx`** (new, extracted from ChatWindow)
- Group vs direct header: shows group name + member list for groups, partner name + online status for direct.
- Edit group info button (admin).

### 5. Pages (src/app/messages/)

- `layout.tsx` — keep split sidebar/main. No change needed.
- `page.tsx` — add "New chat" / "New group" actions. No major change.
- `[conversationId]/page.tsx` — pass `type` and `groupInfo` to ChatWindow. Load group info via `getGroupInfo` for group conversations.

### 6. CSS (src/app/globals.css)

Add styles for:
- Reaction pill under message bubbles (emoji + count + avatars).
- Sticker picker grid.
- Voice recorder controls (record/stop/play buttons, waveform placeholder).
- Group header styling.
- Pinned conversation indicator.
- Audio attachment player styling.

### 7. Supabase storage

- Update `chat-attachments` bucket allowed MIME types to include audio.
- Create public `stickers` bucket.
- Add RLS policies for stickers bucket (read all, insert admin).

### 8. Validation

- TypeScript: `npx tsc --noEmit`
- ESLint: `npx eslint .`
- Build: `npm run build`
- Tests: `npm test` (existing vitest suite)
- Manual: sign in with two accounts, start 1:1 chat, send voice message, add emoji reaction, create group chat, add member, send sticker, verify read ticks and typing still work.

## Files to create

- `supabase/schema.sql` — edit (add tables, RPCs, storage policies)
- `src/types/index.ts` — edit (add MessageReaction, GroupInfo, Sticker, extend Conversation/Participant)
- `src/lib/messaging.ts` — edit (add RPC wrappers, voice upload, stickers)
- `src/components/MessageReactions.tsx` — new
- `src/components/StickerPicker.tsx` — new
- `src/components/VoiceRecorder.tsx` — new
- `src/components/GroupInfoPanel.tsx` — new
- `src/components/ChatHeader.tsx` — new (extracted from ChatWindow)
- `src/components/ConversationsList.tsx` — edit (group type, pin, archive)
- `src/components/UserDirectory.tsx` — edit (new group button, multi-select)
- `src/components/ChatWindow.tsx` — edit (reactions, stickers, voice, group header)
- `src/app/messages/[conversationId]/page.tsx` — edit (load group info)
- `src/app/globals.css` — edit (reactions, stickers, voice, group styles)

## Out of scope (phase 2)

- Search within a conversation
- Message forwarding
- Pin/unpin individual messages
- Message replies in a thread view
- Video calls
- Message scheduling
- Disappearing messages

## Rollback

All changes are additive (new tables, new columns with defaults, new RPC functions, new components). Existing 1:1 messaging continues to work unchanged. If a new RPC fails, fall back to direct table access with RLS (existing pattern).
