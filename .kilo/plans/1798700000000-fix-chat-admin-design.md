# Plan: fix-chat-admin-design

Branch: `fix-chat-admin-design` (from latest `main`, never push to main)
One commit per phase; run all checks including `validate:questions` before each commit; push after each phase. Stop after each phase.

---

## Phase 1: Fix Chat Layout (START HERE)

### Decisions (resolved by user)

- **Back buttons**: Three exist — `ChatHeader.tsx` (always visible), `messages/layout.tsx`, and `messages/[conversationId]/page.tsx` ("Back to messages"). Keep only `ChatHeader`'s back button, shown **only on mobile**. Error screens may keep one way back.
- **Viewport height**: Use `100dvh`, not `100vh`, so the input is not hidden on phones.
- **Left panel**: One search box for chats and people. **No email addresses** in this panel (email search stays in admin panel only). "New chat" and "New group" behind one button.
- **Mute**: Replace mute square button with right-click / long-press context menu. **Do not add "delete conversation"**. Add "pin chat" only if saved per user in DB — ask me first (not for Phase 1).
- **Bubbles**: Remove border box around each bubble; keep background differentiation. Date separators centred.
- **File input**: Hide raw `<input type="file">` behind paperclip button only.
- **Send**: Clear input draft and saved localStorage draft after successful send.
- **className audit**: Every `className` in chat components must have CSS.

### Tasks (Phase 1)

1. Remove back buttons from `messages/layout.tsx` and `messages/[conversationId]/page.tsx`. Keep only `ChatHeader.tsx` back button.
2. `ChatHeader.tsx`: back button visible only on mobile (CSS `display: none` on desktop, `block` on mobile via `@media (max-width: 768px)`).
3. Chat container: `display: flex; flex-direction: column;` on `/messages` routes only. Header fixed at top (`flex: 0`), messages scroll internally (`flex: 1; overflow-y: auto`), compose fixed at bottom (`flex: 0`). Use remaining viewport height (`100dvh` minus app padding, top bar, bottom bar, and safe-area insets) rather than plain `100dvh`. Do **not** set `overflow: hidden` globally on `html` or `body`; only the chat container is fixed-height. All other pages scroll as before.
4. Hide `<input type="file">` visually so only the paperclip button shows (visually hidden input is fine if it doesn't overlap the toolbar).
5. `handleSend`: clear `draft` state and localStorage draft key after successful send.
6. `globals.css`: remove `border` from `.chat-message` and `.message-bubble`; keep background colors for sent/received differentiation.
7. `.message-day`: ensure centred date separator between messages.
8. Merge `ConversationsList.tsx` + `UserDirectory.tsx` into one left panel with one combined search (searches chats and directory users). No emails shown. "New chat" + "New group" behind one button.
9. Replace mute button badge with context menu trigger (right-click / long-press) on conversation items; menu contains mute/unmute (+ pin only if per-user DB pin exists — ask first).
10. Audit every `className` in `ChatWindow.tsx`, `ChatHeader.tsx`, `ConversationsList.tsx`, `UserDirectory.tsx`, `MessageActionsMenu.tsx`, `JumpToBottom.tsx`, `UnreadDivider.tsx` — add missing CSS or remove unused classNames.

### Exit criteria (Phase 1)

- Exactly one back button, mobile-only.
- No page scrollbar outside `/messages` routes; within chat, header/input fixed and messages scroll internally using remaining viewport height (not global `overflow: hidden`).
- File input not visible outside paperclip button.
- Input cleared after send; draft cleared from localStorage.
- No border box around message bubbles.
- Date separators centred.
- One search box for chats+people; no emails in left panel.
- Mute via context menu, not badge button.
- All chat classNames have CSS.

---

## Phase 2: Fix Admin Panel

### Decisions (resolved by user)

- **`admin_set_ban`**: Works for both ban and unban in local DB test. Do not change unless a failure can be reproduced. Check buttons, confirm dialog, account reload, `is_banned()` and `ban_expires_at`, and show any error on screen.
- **Tabs (5)**: Students, Classes, Messages, Reports, Audit log.
  - **Students**: accounts list + banned list + search + filters. Email search stays here (admin panel only).
  - **Classes**: groups, members, study books, class rules.
  - **Messages**: class messages + direct messages.
  - **Reports**: message reports + question mistake reports.
  - **Audit log**: audit entries.
- **View activity modal**: `className="admin-modal"` has no CSS. Make it a proper centred popup with attempts, scores, answers, accuracy by syllabus area.
- **Unban**: Show errors on screen. Verify confirm dialog, account reload, `is_banned()`, `ban_expires_at`.

### Tasks (Phase 2)

1. Verify `admin_set_ban` works for both ban and unban; reproduce any unban failure; fix if needed; show errors on screen.
2. Add CSS for `.admin-modal` (centred popup, backdrop, animation) so View activity modal is styled.
3. View activity modal: show attempts, scores, answers, accuracy by syllabus area.
4. Reorganise admin page into 5 tabs (Students, Classes, Messages, Reports, Audit log).
5. Student search and filters within Students tab (name, email, role, banned status).
6. Test every admin button: ban, unban, role, bulk actions, notes, reports, messages, classes, study uploads, password reset. Report each as working / broken-and-fixed / not tested.

### Exit criteria (Phase 2)

- `admin_set_ban` works for ban and unban (or fixed with SQL shown first).
- View activity modal is centred, styled popup showing attempts, scores, answers, accuracy by syllabus area.
- Admin page has 5 tabs; each section accessible within its tab.
- Student search and filters functional.
- All admin buttons tested and documented.

---

## Phase 3: Design System

### Decisions (resolved by user)

- **Dark mode**: Add a light / dark / **system** switch (three-way toggle, not automatic `prefers-color-scheme` only).
- **Primary color**: `#0f5f57` as the single accent color throughout.
- **Shared components**: Consistent buttons, inputs, cards, popups.
- **Unused CSS**: Remove after Phases 1-2 changes.

### Tasks (Phase 3)

1. Define shared component CSS: `.btn` (primary, secondary, ghost, danger, sm), `.input`, `.card`, `.modal`/`[role="dialog"]`, `.badge`, `.chip`.
2. Ensure all buttons/inputs/cards/popups use shared classes.
3. Add light/dark/system theme switch with CSS variables for both modes.
4. Verify layout at 360px phones and desktop.
5. Remove unused CSS (old `.chat-form`, `.class-message-item`, `.admin-jump-nav` after tab migration, etc.).
6. Ensure `--primary: #0f5f57` is the single accent color.

### Exit criteria (Phase 3)

- One consistent design system using #0f5f57.
- Shared buttons, inputs, cards, popups.
- Light + dark + system theme switch.
- Clean layout at 360px and desktop.
- Unused CSS removed.

---

## Phase 4: Convenience Features

### Decisions (resolved by user)

- **Exam countdown**: User sets the exam date themselves. Show **no countdown until they do**; do not guess a date.
- **PWA**: Simple `manifest.json` + service worker. Never cache logged-in data, messages, or Supabase responses.
- **"Report a mistake"**: Needs a table with row-level security and an admin view. Show me the SQL first before implementing.

### Tasks (Phase 4)

1. Home page: "Continue studying" (resume last attempt), "Weakest topic" (from attempt history), "Reviews due" (spaced repetition), "Unread messages" (direct message count).
2. Exam countdown component — hidden until user sets a date.
3. Daily goal tracker (questions answered today vs goal).
4. Question bookmarks (save question, view bookmarked list).
5. "Report a mistake" form — **show SQL to user first**, table with RLS, admin view.
6. PWA: `manifest.json`, service worker registration, install prompt. Never cache logged-in data/messages/Supabase responses.

### Exit criteria (Phase 4)

- Home shows continue studying, weakest topic, reviews due, unread messages.
- Exam countdown hidden until user sets date.
- Daily goal tracked.
- Bookmarks functional.
- Report a mistake form submits (SQL shown first).
- PWA installable on phones; no caching of sensitive data.

---

## Implementation Constraints

- Do not open or read screenshot images.
- Show any SQL to user before they run it; test on local database first. Never run SQL on live database.
- Do not delete user data or remove working features.
- Never claim something works without testing it.
- Branch: `fix-chat-admin-design` from latest `main`. Never push to main.
- One commit per phase; run all checks (`validate:questions`, `typecheck`, `lint`, `test`, `build`) before each commit; push after each phase. Stop after each phase.
- If file reads fail, stop and tell the user. Do not guess what a file or SQL function contains.

---

## Validation

Run before each commit:
- `npm run validate:questions`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`

All must pass before committing.