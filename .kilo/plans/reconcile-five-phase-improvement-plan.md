# Reconcile — five-phase improvement plan

**Branch:** new branch off `main` (clean, tracking `origin/main`). One phase at a time; stop after each phase for approval.
**Plan file:** `.kilo/plans/reconcile-five-phase-improvement-plan.md`

## Current state (verified from codebase)

- Next.js 16.5.3 (App Router), React 19, `@supabase/supabase-js`, Vitest, ESLint (next), TypeScript.
- Commands: `validate:questions`, `typecheck`, `lint`, `test`, `build`.
- `supabase/schema.sql` enables RLS on profiles, class rules/groups/members, attempts, attempt_answers, review_queue, messages, class_message_*, study_books, admin tables, and messaging tables — but NOT on `study_progress`, `study_notes`, `study_bookmarks`, `study_highlights`. Those four tables have policies created (schema.sql:1308–1379) but no `alter table … enable row level security`, so the policies are inert and the `grant … to authenticated` (schema.sql:953–956) lets any authenticated user read/write any row. **This is the Phase 1 hole.** No live Supabase credentials exist in this session, so a live two-user test must be run by the user against their own project (steps below).
- `src/app/globals.css`: 7,638 lines, many colours (blue, rose, violet, teal, amber, danger, success…). No visible shared UI component layer.
- `src/components/AppShell.tsx`: nav currently Dashboard / Study / Practice / Review / History / Mock / Class / Messages (+Admin).
- `src/app/page.tsx` (dashboard, 405 lines) already shows recent sessions, topic progress, review count.
- Large files to split: `src/lib/messaging.ts` (1,028 lines), `src/app/study/page.tsx` (1,027 lines), `src/app/admin/page.tsx` (994 lines), `src/app/admin/useAdminConsole.ts`.
- One existing test: `src/lib/errors.test.ts`.

## Rules honored
- Check what exists before adding; do not invent content.
- Do not delete user data.
- Phase 1 DDL (enabling RLS on the four study tables) is pre-approved by this task; any other database change requires asking the user first.
- After each phase: run `validate:questions`, `typecheck`, `lint`, `test`, `build`; report what changed and how to check.
- No commits unless explicitly asked.

## Phase 1 — Security: RLS on study tables

**Goal:** one user cannot access another user's `study_progress`/`study_notes`/`study_bookmarks`/`study_highlights` rows.

**Tasks:**
1. In `supabase/schema.sql`, add `alter table public.study_progress/enable row level security;` and the same for `study_notes`, `study_bookmarks`, `study_highlights` right after the existing `alter table … enable row level security;` block (~schema.sql:696). Keep the existing policies unchanged (they already restrict to `auth.uid() = user_id`). Script stays re-runnable and data-safe.
2. Add a static guard to `scripts/validate-questions.ts` (or a new small check) that fails if any table in schema.sql lacks `enable row level security` — prevents regression.
3. Verification (live, run by the user against a configured Supabase project with two accounts A and B):
   - A creates a study_progress note/bookmark/highlight for section X.
   - B signs in and queries `study_progress` (and notes/bookmarks/highlights) for that section → expects 0 rows.
   - B attempts INSERT/UPDATE/DELETE on A's row → expects RLS rejection (or empty result).
   - A still reads/writes their own rows normally.
   - If no Supabase project is available, the static check + policy review is the verification.

**Open question (recommended answer):** Do you have a Supabase project to run the two-user test against? **Recommended:** Yes — run the manual steps; the static guard covers CI. If no, ship the static check only.

**Validation:** `npm run validate:questions`, `typecheck`, `lint`, `test`, `build`. No behaviour change to the app (local mode unaffected).

## Phase 2 — Design system: tokens, shared components, split CSS

**Goal:** small colour/spacing/type token set (main colour `#0f5f57`, light + dark mode), shared Button/Card/Input/Tabs, CSS split by feature, unused styles deleted.

**Tasks:**
1. Rewrite `src/app/globals.css` as:
   - `:root` light-mode tokens and `.dark` dark-mode tokens (colour: primary `#0f5f57` plus surface/ink/muted/border families; spacing scale; type scale; radii; shadows). No new colours beyond a small palette; mark blue/rose/violet etc. as candidates for removal if unused.
   - Reset/base rules only (box-sizing, html, body, headings, lists, links, buttons/inputs, focus, sr-only).
2. Create `src/components/ui/Button.tsx`, `Card.tsx`, `Input.tsx`, `Tabs.tsx` using the tokens and `lucide-react` where icons are needed. Follow existing style (e.g., `.btn` patterns in globals.css).
3. Split feature styles out of globals.css into `src/app/styles/*.css` (dashboard, practice/session, mock, study, admin, auth) and import each where used (layout.tsx / pages). Keep visual output identical.
4. Delete unused styles after a usage audit (grep class names in `src/`; styles with zero matches are candidates — confirm before deleting).
5. Update `src/components/AppShell.tsx` and pages to use the new UI components where they duplicate button/card/input markup (no behaviour change).

**Open question (recommended answer):** Add a dark-mode toggle in the shell, or define `.dark` tokens only and leave switching for later? **Recommended:** tokens only, no toggle in this phase.

**Validation:** `validate:questions`, `typecheck`, `lint`, `test`, `build`. Visual regression check by running `npm run dev` and opening key pages.

## Phase 3 — Navigation and home

**Goal:** main menu Home / Practice / Mock / Progress / More; Home shows "Continue studying", weakest topic, reviews due.

**Tasks:**
1. Rework `src/components/AppShell.tsx` nav items to: Home (`/`), Practice (`/practice`), Mock (`/mock`), Progress (`/history`), More (everything else: Study, Review, Class, Messages, settings, sign out, Admin). Keep mobile bottom bar + More sheet.
2. Reskin `src/app/page.tsx` as Home: welcome, "Continue studying" card (resume latest topic/section), weakest topic (lowest accuracy from topic progress), reviews due count/link, practice/mock quick links. Preserve existing stats and recent sessions.
3. Ensure active-state matching works for the new menu (studiy/practice subroutes still highlight Practice, etc.).

**Validation:** `validate:questions`, `typecheck`, `lint`, `test`, `build`. Manual: open `/`, confirm menu and home cards render; navigation to sub-routes keeps correct highlight.

## Phase 4 — Learning: accuracy by syllabus area, spaced review return

**Goal:** accuracy grouped by syllabus area; missed questions return to review after 1, 3, 7 days.

**Tasks:**
1. Accuracy by syllabus area: aggregate `questionProgress` (from `ProgressProvider`) by topic → syllabus area (TX-UK areas A–F; FR topics map to their six topics). Display on Progress/home (reuse existing `paperProgress`/`topics` shape where possible; add area-level rollup helper in `src/lib/questions.ts` or `src/lib/attempts.ts`).
2. Spaced review return: when a question is answered wrong, compute `nextReviewAt` from `wrong_count`: 1st miss → +1 day, 2nd → +3 days, 3rd+ → +7 days (stored/re-derived on `review_queue.last_wrong_at`; no new table needed). Review list/session filters to due items (`nextReviewAt <= now`). Correct answer clears the item (existing behaviour).
3. Do not invent accounting/tax content; intervals come from the user's request.

**Open question (recommended answer):** Confirm the interval mapping: wrong_count 1 → 1 day, 2 → 3 days, ≥3 → 7 days. **Recommended:** yes.

**Validation:** `validate:questions`, `typecheck`, `lint`, `test`, `build`. Manual: answer a question wrong, check it reappears in review per interval; accuracy by area displays correctly.

## Phase 5 — Cleanup: split large files

**Goal:** split without changing behaviour.
- `src/lib/messaging.ts` → domain modules: `directory.ts`, `conversations.ts`, `direct-messages.ts`, `attachments.ts`, `reactions.ts`, `class-chat.ts`, `admin-oversight.ts` (re-export from `messaging.ts` or update imports).
- `src/app/study/page.tsx` → page + sub-components (chapter list, flashcards, quizzes, search, tabs) under `src/app/study/components/`.
- `src/app/admin/page.tsx` → page orchestrating existing sections + smaller helpers.
- `src/app/admin/useAdminConsole.ts` → `queries.ts`, `mutations.ts`, `types.ts` (keep `types.ts` if separate).
- Re-export or update all import sites; run typecheck/lint to catch broken imports.

**Validation:** `validate:questions`, `typecheck`, `lint`, `test`, `build`. Behaviour unchanged (manual smoke of admin, messaging, study pages).

## Per-phase acceptance
After each phase completes, run all four checks plus `validate:questions`, then stop and wait for your approval before the next phase. Report: files changed, validation result, how to check.

## Risks
- Phase 1: enabling RLS on study tables could break any feature that reads another user's study data — none exists per README ("the signed-in user's own entries"). Safe.
- Phase 2: CSS split could change visuals if a class is used across features — mitigate by per-file imports and visual smoke test; delete unused styles only after grep audit.
- Phase 5: import breakage — mitigated by typecheck + keeping `messaging.ts` as a re-export barrel.
