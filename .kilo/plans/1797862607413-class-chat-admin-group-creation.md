# Plan: Class Chat + Admin-Only Group Creation

## Goal
- Keep class chat embedded in class groups (already done — confirm if enhancements needed)
- Remove group creation from regular users; add group creation to the admin panel only

## Recommended Design Decisions

### 1. Class chat integration — already complete
`ClassChat.tsx` (`src/components/ClassChat.tsx`) is embedded inside each group card in `src/app/class/page.tsx:767`. Each group already has its own chat room backed by the `messages` table with real-time Supabase subscriptions.

**Open question:** Do you want class chat enhanced (e.g., promoted to a standalone `/class/chat/[groupId]` page, or made more prominent on the group card), or is the current embedded-in-card integration sufficient?

**My recommendation:** Keep the current embedded chat. It works and is already real-time. Focus effort on the admin gating change below.

### 2. Move group creation from users to admin

#### Database layer (`supabase/schema.sql`)
Modify `public.create_class(p_name text)` (line 314) to require `public.is_admin()`:

- Add `if auth.uid() is null or not public.is_admin() then raise exception 'Only an admin can create class groups.';` at the top of the function body
- Keep existing checks: signed-in, not banned, name length 1-60

#### Frontend: Remove user-facing create form (`src/app/class/page.tsx`)
Remove the "Create a class group" section (lines 581-614):
- Delete the `<section className="card class-form-card class-create-card">` block
- Remove `className`, `setClassName`, `busyAction === 'create'` state if no longer used elsewhere
- Update the empty-state subtitle text (line 672) from "Create a group above..." to "Ask an admin to create a group, or join one with a code from a classmate."

Keep the "Join a class group" form — users can still join with a join code.

#### Frontend: Add create-group to admin panel

**`src/app/admin/useAdminConsole.ts`** — add a `createGroup` function:

```ts
const createGroup = async (name: string) => {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Enter a name for the class group.');
  if (cleanName.length > 60) throw new Error('Keep the group name under 60 characters.');
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const { error } = await supabase.rpc('create_class', { p_name: cleanName });
  if (error) throw error;
  setNotice(`Class group "${cleanName}" created.`);
  await runAdminAction('group_create', () => loadCore(), {
    action: 'group_create',
    targetType: 'class_group',
    targetLabel: cleanName,
  });
};
```

Export `createGroup` in the return object.

**`src/app/admin/page.tsx`** — add create-group UI:
- Destructure `createGroup` from `useAdminConsole()`
- Add a `groupName` draft state
- Add a "Create class group" form in the Groups section (`#admin-groups`), above the group list
- When no groups exist, show the create form instead of just "No class groups exist yet."

#### Audit action type
Add `'group_create'` to the `audit` action union type in `runAdminAction` (line 169) so creation is logged.

## Files to Change

| File | Change |
|------|--------|
| `supabase/schema.sql` | Add `is_admin()` check to `create_class` RPC |
| `src/app/class/page.tsx` | Remove "Create a class group" form; update empty-state text |
| `src/app/admin/useAdminConsole.ts` | Add `createGroup` function; add `group_create` audit action |
| `src/app/admin/page.tsx` | Add create-group form in Groups section |

## Validation Steps
1. `npx tsc --noEmit` — 0 errors
2. `npx eslint .` — 0 errors/warnings
3. `npm run build` — successful
4. `npm test` — all tests pass
5. Apply `supabase/schema.sql` to Supabase project (new RPC permission takes effect)
6. Verify: regular user on `/class` sees no create form, only join form
7. Verify: admin on `/admin` can create a group via the new form

## Rollback / Migration
- The schema script is idempotent (`create or replace function`) — safe to re-run
- Existing groups created by users remain; only new creation is restricted to admins
- If you want to keep user creation but add admin creation too, keep the `create_class` RPC open and add a separate `admin_create_class` RPC — but this is not recommended since it duplicates logic

## Open Question (must resolve before implementation)
Do you want class chat enhanced beyond its current embedded-in-card state, or is the existing integration sufficient? If you want a standalone chat page or chat list, describe the desired UX.
