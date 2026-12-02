# TaskFlow UI Refactor — December 3, 2026

## Completed updates

1. **Single top header:** `AppLayout.jsx`, `Header.jsx`, and `layout.css` replace the sidebar with a white top navigation matching the supplied reference: brand left, five route-aware nav links center, notification bell/avatar right, plus mobile hamburger menu and outside-click/Escape profile dismissal.
2. **Profile settings:** `Settings.jsx`, `profileService.js`, `ProfileAvatar.jsx`, `AuthContext.jsx`, and `profile.css` add avatar preview/upload, full name, verified email change, editable *display* role/title, quote, and optional password change. Save refreshes shared profile context immediately.
3. **Team directory:** `TeamMembers.jsx` and `teamService.js` use uniform responsive cards with avatar, title, email, quote, and shared-project count. Refreshes from real Supabase data on focus and Realtime profile updates.
4. **Paginated activity:** `ActivityFeed.jsx`, `activityService.js`, and `collaboration.css` implement server-side pagination (15/page), exact counts, stable newest-first sort, page numbers, Previous and Next buttons.
5. **Kanban status borders:** `KanbanCard.jsx`, `TasksSection.jsx`, `optimisticMove.js`, and `kanban.css` color cards by status, with optimistic border changes on drop. The existing `move_project_task` RPC persists status and ordering; failed moves clear the optimistic state and reload from the database.

## Required database setup

Apply `supabase/migrations/20261203000100_profile_directory.sql` to a staging Supabase project before using the new Settings and Team Directory. It adds non-breaking profile columns `display_role`, `bio_quote`, `contact_email`, an Auth email synchronization trigger, and a public `profile-avatars` bucket with owner-folder upload policy. Existing project membership permissions remain unchanged.

**Safety:** The editable profile role is a title only; changing it never changes `project_members.role` or grants access. Passwords are never stored in the frontend database and are updated only when provided via Supabase Auth, which hashes them. Team members can see each other's login email when sharing a project; this is an intentional directory privacy choice.

See `PROFILE_SETUP.md` for exact setup commands and manual end-to-end tests.

## Validation completed in the isolated workspace

- 47 JavaScript/JSX files parsed with the TypeScript parser; no syntax errors.
- New/changed CSS parsed with PostCSS.
- Relative source imports checked; no missing paths.
- Standalone assertions passed for optimistic task reorder/status and immutable input data.
- A full Vite build, lint pass, and remote Supabase tests **could not be completed** because dependency installation did not finish in this environment. Run `npm ci`, `npm run lint`, `npm test`, and `npm run build` locally, followed by the staging database tests before deploying.
