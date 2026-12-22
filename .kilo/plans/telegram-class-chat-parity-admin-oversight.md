# Plan: Telegram-Class-Chat Parity + Admin Direct Message Oversight

**Goal:** Make class chat as feature-rich as direct messaging (Telegram-level), and give admins visibility into direct messages for moderation. Fix study books to cover all 6 papers (FR, TX, Kaplan-FR, Kaplan-TX, BPP-FR, BPP-TX).

**Scope:** Class chat (`messages` table) feature parity with DMs (`direct_messages` table); admin direct message search/edit/delete; message reporting queue; temporary mute; study book coverage for all papers.

---

## Current state (verified from codebase)

### Direct messages — ALREADY Telegram-level
- Reactions, attachments (images/PDF/audio), voice messages, stickers, read receipts, typing indicators, message editing/deletion, quoting, pinned conversations, archive, lightbox, drag-drop files
- Tables: `conversations`, `conversation_participants`, `direct_messages`, `message_attachments`, `message_read_receipts`
- Components: `ChatWindow.tsx`, `ConversationsList.tsx`, `UserDirectory.tsx`, `StickerPicker.tsx`, `VoiceRecorder.tsx`, `GroupInfoPanel.tsx`, `ChatHeader.tsx`
- Library: `src/lib/messaging.ts` — `toggleMessageReaction`, `uploadVoiceMessage`, `getStickers`, `sendTextMessage`, `sendMessageWithAttachment`, etc.

### Class chat — BASIC only (text only)
- Table: `messages` (id, group_id, user_id, body, created_at)
- Users can only post text. No reactions, attachments, voice, stickers, typing, editing, deletion, read receipts
- Admin `MessagesSection.tsx` views `messages` table only — search, filter by group, paginate, edit, delete, export CSV
- No admin visibility into `direct_messages` (1:1 DMs)

### Admin panel — ALREADY feature-rich
- Accounts (ban/unban, role, password reset, notes), groups, messages (class chat only), banned users, study books (FR/TX only), class rules, audit log, system stats, bulk actions, CSV export, student activity modal

### Study books
- `StudyBookManager` only handles `fr` and `tx` — missing Kaplan-FR, Kaplan-TX, BPP-FR, BPP-TX

---

## Task 1: Class chat feature parity with DMs

### 1a. Database (`supabase/schema.sql`)

**New tables** (following existing RLS patterns):

| Table | Purpose |
|-------|---------|
| `message_reactions` | Emoji reactions on class chat messages: `(message_id, user_id, emoji, created_at)`, PK `(message_id, user_id, emoji)` |
| `message_read_receipts` | Read status per user per message: `(message_id, user_id, read_at)`, PK `(message_id, user_id)` |
| `message_attachments` | Attachments on class chat messages: `(id, message_id, file_path, file_name, mime_type, file_size, url)` |
| `message_edited` | Edit history flag — simpler: add `edited_at` column to `messages` |

**Columns to add to `messages`:**
- `attachment_id` (uuid, nullable, references `message_attachments`)
- `reply_to_id` (uuid, nullable, references `messages`) — for quoting/replying
- `edited_at` (timestamptz, nullable)

**RPC functions:**
- `toggle_message_reaction(p_message_id uuid, p_emoji text)` — upsert own reaction, delete if same emoji
- `get_message_reactions(p_message_id uuid)` — return reactions for a message
- `upload_class_attachment(p_message_id uuid, p_file_path text, p_file_name text, p_mime_type text, p_file_size bigint)` — insert attachment row
- `send_class_message_with_attachment(p_group_id uuid, p_attachment_id uuid, p_body text, p_reply_to_id uuid)` — send class message with attachment

**Storage:** Update `chat-attachments` bucket policies to allow class chat participants to read/write attachments in their groups.

### 1b. Types (`src/types/index.ts` or dedicated types file)

Add:
- `MessageReaction` — `{ messageId, userId, emoji, createdAt }`
- `MessageAttachment` — `{ id, messageId, filePath, fileName, mimeType, fileSize, url }`
- `MessageReadReceipt` — `{ messageId, userId, readAt }`
- Extend `ClassMessage` (or existing message type) with `attachmentId`, `replyToId`, `editedAt`

### 1c. Library (`src/lib/messaging.ts`)

Add wrappers:
- `toggleClassMessageReaction(messageId, emoji)`
- `getClassMessageReactions(messageId)`
- `uploadAndAttachClassFile(groupId, file)`
- `sendClassMessageWithAttachment(groupId, attachmentId, body, replyToId)`
- `markClassMessagesRead(messageIds)`

Update existing class chat functions to return attachment data.

### 1d. Components

**`src/components/ClassMessageItem.tsx`** (new) — class chat message bubble with:
- Reaction button (emoji picker inline)
- Reaction summary row under bubble
- Attachment preview (image/PDF/audio/file card)
- Edit/delete for sender only
- Quote/reply bar
- Edited indicator

**`src/components/ClassComposer.tsx`** (new) — class chat compose area with:
- Attach button (image/PDF/audio)
- Voice record button
- Sticker button
- Reply bar
- Typing indicator broadcast

**`src/components/ClassChat.tsx`** (update) — wire together:
- Load messages with attachments
- Real-time subscription to `messages`, `message_attachments`, `message_reactions`, `message_read_receipts`
- Typing broadcast
- Read receipt updates on view

### 1e. Pages

**`src/app/class/page.tsx`** — ensure `ClassChat` receives all needed props (groupId, userId, etc.)

---

## Task 2: Admin direct message oversight

### 2a. Database (`supabase/schema.sql`)

**RPC functions:**
- `admin_list_direct_messages(p_search text, p_limit int, p_offset int)` — search across `direct_messages`, return sender/recipient names, body, created_at, conversation_id
- `admin_edit_direct_message(p_message_id uuid, p_body text)` — edit any DM (admin only)
- `admin_delete_direct_message(p_message_id uuid)` — delete any DM (admin only)

**Audit action types:** add `'direct_message_edit'`, `'direct_message_delete'`

### 2b. Types (`src/app/admin/types.ts`)

Add:
- `AdminDirectMessage` — `{ id, conversationId, senderId, recipientId, body, createdAt, senderName, recipientName }`

### 2c. Library (`src/lib/messaging.ts` or new `src/lib/admin-messaging.ts`)

Add:
- `getAdminDirectMessages(search, limit, offset)`
- `adminEditDirectMessage(messageId, body)`
- `adminDeleteDirectMessage(messageId)`

### 2d. Components

**`src/components/AdminDirectMessagesSection.tsx`** (new) — admin UI for DMs:
- Search bar (search message text, sender name)
- List of DMs with sender/recipient, preview, timestamp
- Edit button (opens MessageEditDialog)
- Delete button
- Ban sender button

**`src/app/admin/page.tsx`** — add "Direct Messages" tab/section in admin jump nav

### 2e. Library (`src/app/admin/useAdminConsole.ts`)

Add state and functions:
- `directMessages`, `directMessagesTotal`, `directMessagePage`, `directMessageSearchInput`
- `loadDirectMessages()`, `editDirectMessage()`, `deleteDirectMessage()`

---

## Task 3: Message reporting & temporary mute

### 3a. Database (`supabase/schema.sql`)

**New table:** `message_reports` — `(id, message_id, reporter_id, reason, created_at, status, admin_action, admin_id, resolved_at)`
- RLS: users can insert reports on messages they can see; admins can read/update all

**Column on `profiles`:** `mute_expires_at` (timestamptz, nullable) — temporary mute

**RPC functions:**
- `report_message(p_message_id uuid, p_reason text)` — insert report
- `admin_get_message_reports(p_status text)` — list pending reports
- `admin_resolve_report(p_report_id uuid, p_action text)` — resolve (delete message, mute sender, dismiss)
- `admin_set_mute(p_user_id uuid, p_expires_at timestamptz)` — temporary mute

### 3b. Components

**`src/components/MessageReportDialog.tsx`** (new) — report a message with reason
**`src/components/AdminMessageReportsSection.tsx`** (new) — admin queue of reported messages with resolve actions

---

## Task 4: Study books for all 6 papers

### 4a. Library (`src/lib/studyBooks.ts`)

Update `studyBookPath()`, `studyPaperCode()`, `studyPaperName()`, `studyPaperPublisher()` to handle:
- `kaplan-fr`, `kaplan-tx`, `bpp-fr`, `bpp-tx`

### 4b. Admin page (`src/app/admin/page.tsx`)

Update `StudyBookManager` grid to render all 6 papers:
- `fr`, `tx`, `kaplan-fr`, `kaplan-tx`, `bpp-fr`, `bpp-tx`

### 4c. Schema (`supabase/schema.sql`)

Update CHECK constraints on `study_books` and `study_progress` tables to include the 4 new paper IDs.

---

## Task 5: Search within DM conversation

### 5a. Components (`src/components/ChatWindow.tsx`)

Add:
- Search input above message list
- Filter messages by search term
- Highlight matches

### 5b. Library (`src/lib/messaging.ts`)

Add:
- `searchDirectMessages(conversationId, query)` — search within a conversation

---

## Task 6: Pinned messages

### 6a. Database (`supabase/schema.sql`)

**New table:** `pinned_messages` — `(id, conversation_id, message_id, pinned_by, pinned_at)`

### 6b. Components

Add pin button to message actions; show pinned messages in conversation header or separate panel.

---

## Validation plan

1. **TypeScript:** `npx tsc --noEmit` — 0 errors
2. **ESLint:** `npx eslint .` — 0 errors
3. **Build:** `npm run build` — successful
4. **Schema:** Apply `supabase/schema.sql` to Supabase project; verify new tables/RPCs exist
5. **Manual tests:**
   - Two users in a class group: post text, add reaction, attach image, record voice, send sticker, quote a message, edit own message, see read receipts, see typing indicator
   - Admin: search direct messages, edit/delete a DM, view message reports queue, resolve a report, temporarily mute a user
   - Admin: upload study book for kaplan-fr, kaplan-tx, bpp-fr, bpp-tx
   - Search within a DM conversation

---

## Rollback

All changes are additive (new tables, new columns with defaults, new RPC functions, new components). Existing class chat and direct messaging continue to work unchanged. If a new RPC fails, fall back to direct table access with RLS (existing pattern).

---

## Files to create

| File | Purpose |
|------|---------|
| `src/components/ClassMessageItem.tsx` | Class chat message bubble with reactions/attachments |
| `src/components/ClassComposer.tsx` | Class chat compose area with attach/voice/stickers |
| `src/components/AdminDirectMessagesSection.tsx` | Admin DM search/edit/delete |
| `src/components/AdminMessageReportsSection.tsx` | Admin message report queue |
| `src/components/MessageReportDialog.tsx` | User report a message |

## Files to edit

| File | Change |
|------|--------|
| `supabase/schema.sql` | Add class chat reaction/attachment/receipt tables, DM admin RPCs, message_reports table, mute column, study book CHECK constraints |
| `src/types/index.ts` | Add MessageReaction, MessageAttachment, MessageReadReceipt, AdminDirectMessage types |
| `src/lib/messaging.ts` | Add class chat RPC wrappers, DM admin functions, search function |
| `src/app/admin/useAdminConsole.ts` | Add DM state/functions, report functions |
| `src/app/admin/page.tsx` | Add Direct Messages section, 6 study book managers |
| `src/app/admin/types.ts` | Add AdminDirectMessage interface |
| `src/components/ClassChat.tsx` | Wire reactions/attachments/typing/read receipts |
| `src/components/ChatWindow.tsx` | Add search within conversation, pin message |
| `src/app/class/page.tsx` | Ensure ClassChat gets needed props |

---

## Open question (resolve before implementation)

**Do you want class chat messages to support the full attachment set (images, PDF, audio, voice) like DMs, or just images and PDF?** Voice messages require MediaRecorder API and audio storage policies. Recommended: support all four (matching DMs) since the storage bucket `chat-attachments` already exists and supports audio MIME types.