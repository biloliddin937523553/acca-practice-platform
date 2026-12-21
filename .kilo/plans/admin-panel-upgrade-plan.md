# Plan: Admin Panel Fixes & Upgrade

**Goal:** Fix bugs in ban/unban and user activity viewing, then upgrade the admin panel with all necessary functions (bulk actions, admin notes, message editing, CSV export, system stats).

## Current state (already built)

**Files:**
- `src/app/admin/page.tsx` — main admin page with accounts, groups, messages, banned, books, rules sections
- `src/app/admin/useAdminConsole.ts` — all admin logic (load, ban, role, messages, rules, audit)
- `src/app/admin/types.ts` — AdminAccount, AdminGroup, AdminMember, AdminMessage, AdminAuditRow, AdminAttempt
- `src/app/admin/StudentActivityModal.tsx` — view user's saved attempts and answers
- `src/app/admin/MessagesSection.tsx` — view/delete messages, ban sender, export CSV
- `src/app/admin/AuditLogSection.tsx` — view admin audit log
- `src/app/admin/ConfirmDialog.tsx` + `useConfirm.tsx` — confirm dialog with optional input
- `src/app/admin/admin.css` + `admin-accounts.css` — styles
- `supabase/schema.sql` — admin_set_ban, admin_set_role, admin_list_accounts, admin_log_action RPCs + admin_audit_log table

**What works:** account listing, search, sort, role change, ban/unban, password reset, view activity, group management, message deletion, message export CSV, audit log, study books, class rules.

## Known issues to fix

1. **Ban/Unban**: `banButton` in page.tsx calls `banAccount(account, !banned)` which opens `openBanDialog`. The dialog calls `setBan` → `admin_set_ban` RPC. If the RPC isn't deployed in Supabase, the ban/unban silently fails with an error shown in the banner. Need to verify RPC exists and add clearer error handling.

2. **View user activity**: `StudentActivityModal` loads attempts from the `attempts` table. Works if the table exists and RLS allows admin reads. Need to verify the modal opens correctly and data loads.

3. **Missing admin functions** for a complete admin panel:
   - Bulk user actions (select multiple, batch ban/unban/role change)
   - Admin notes/tags on user accounts (private, admin-only)
   - Message editing (admins can edit, not just delete)
   - CSV export of accounts list
   - System stats/health dashboard

## New database tables (schema.sql additions)

- `admin_notes` — private admin notes on user accounts: `(id, user_id, admin_id, note, created_at, updated_at)`. RLS: admins read/write all, others none.
- Add `ban_expires_at` to `profiles` for temporary bans (optional, via `admin_set_ban` with `p_expires_at`).

## New RPC functions (schema.sql additions)

- `admin_bulk_action(p_user_ids uuid[], p_action text, p_reason text)` — batch ban/unban/role change. Admin only.
- `admin_add_note(p_user_id uuid, p_note text)` — add a note to a user account.
- `admin_edit_note(p_note_id uuid, p_note text)` — edit own note.
- `admin_delete_note(p_note_id uuid)` — delete own note.
- `admin_get_notes(p_user_id uuid)` — get all notes for a user (admin only).
- `admin_edit_message(p_message_id uuid, p_body text)` — edit any message (admin only).

## Components to create

- `src/components/AdminBulkAction.tsx` — bulk action dialog: select users from checked list, choose action (ban/unban/role), confirm.
- `src/components/AdminNotes.tsx` — notes list for a user: add, edit, delete notes. Admin-only.
- `src/components/MessageEditDialog.tsx` — edit message body with confirmation.
- `src/components/SystemStats.tsx` — system health: account count, message count, group count, storage usage, recent activity.

## Components to modify

- `src/app/admin/page.tsx`:
  - Add "Select all" checkbox and bulk action toolbar above accounts list
  - Add checkboxes to each account row
  - Add "Notes" button to each account row (opens AdminNotes)
  - Add "Export accounts CSV" button
  - Add SystemStats section at top or bottom
  - Fix ban/unban to use `openBanDialog` consistently (verify `banAccount` reference)
- `src/app/admin/MessagesSection.tsx`:
  - Add "Edit message" button alongside "Delete message"
  - Opens MessageEditDialog
- `src/app/admin/useAdminConsole.ts`:
  - Add `bulkAction`, `addNote`, `editNote`, `deleteNote`, `getNotes`, `editMessage` functions
  - Add `exportAccounts` CSV function
  - Add `systemStats` query
  - Add `notesByUser` map
- `src/app/admin/types.ts`:
  - Add `AdminNote` interface
  - Add `SystemStats` interface
- `src/app/admin/StudentActivityModal.tsx`:
  - Verify activity loads correctly, add refresh button, better empty state

## CSS additions

- Bulk action toolbar styles
- Checkbox column in account rows
- Notes list styling
- System stats cards
- Message edit dialog styling

## Validation plan

1. TypeScript: `npx tsc --noEmit` passes
2. ESLint: `npx eslint .` passes (warnings OK, no errors)
3. Build: `npm run build` passes
4. Tests: `npm test` passes (8/8)
5. Manual: sign in as admin, ban/unban a user, view activity, bulk ban, add note, edit message, export CSV, view system stats

## Rollback

All changes are additive (new tables, new columns with defaults, new RPC functions, new components). Existing admin functions continue to work unchanged. If a new RPC fails, fall back to direct table access (existing pattern).

## Files to create

- `src/components/AdminBulkAction.tsx` — new
- `src/components/AdminNotes.tsx` — new
- `src/components/MessageEditDialog.tsx` — new
- `src/components/SystemStats.tsx` — new

## Files to edit

- `supabase/schema.sql` — add admin_notes table, ban_expires_at column, new RPCs
- `src/app/admin/types.ts` — add AdminNote, SystemStats interfaces
- `src/app/admin/useAdminConsole.ts` — add bulkAction, notes, editMessage, exportAccounts, systemStats
- `src/app/admin/page.tsx` — bulk actions, notes button, export CSV, system stats, fix ban/unban
- `src/app/admin/MessagesSection.tsx` — add edit message button
- `src/app/admin/StudentActivityModal.tsx` — verify/fix activity loading
- `src/app/globals.css` — add new component styles

## Out of scope

- Real-time admin notifications
- User impersonation/login-as
- Scheduled bans (cron)
- Two-factor admin auth
