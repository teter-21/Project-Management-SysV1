# TaskFlow profile upgrade — setup and deployment

This release retains the existing routes, project membership roles, task statuses, RLS, and Kanban move RPC. It adds profile *display* fields and a public avatar bucket.

## 1. Before deploying

Back up the existing Supabase project. Review `supabase/migrations/20261203000100_profile_directory.sql` before applying. Run:

```powershell
npx supabase db push --dry-run --remote
npx supabase db push --remote
```

**Do not assume the production database has been migrated just because the frontend builds.** The Settings and Team Members pages require the new profile columns. The bucket `profile-avatars` is created by the migration.

## 2. Fields and permission boundary

- `profiles.display_role` is an editable public profile title (e.g. "UI/UX Designer"), **not** a project membership permission. Owner/admin/member remain controlled exclusively by the existing membership RPCs.
- `profiles.bio_quote` is limited to 240 characters.
- `profiles.contact_email` is read by other users who share a project. It is written only by a trusted Auth trigger using `auth.users.email` (not by browser users). By design, teammates can see each other's login email; review this privacy decision before rollout.
- Avatar images are public. Only logged-in users can upload under their own ID directory. JPG, PNG, and WebP are allowed, up to 2 MB.

## 3. Authentication

Use Supabase Authentication > URL Configuration to add the correct `/settings` redirect URLs for local and production domains. Email changes normally require verification. The header uses the current Auth email; verified email changes propagate to the directory through the server-side trigger. Password changes use `supabase.auth.updateUser` only when a non-empty password is supplied; passwords are never stored or hashed by frontend code. Supabase Auth performs secure hashing.

## 4. Live profile sync

Saving the profile updates `profiles` and refreshes the shared AuthContext immediately. The header and Settings use that context. Team Members refreshes on focus and subscribes to `profiles` updates. The included migration safely adds `profiles` to the `supabase_realtime` publication if necessary; the existing profiles RLS policy still restricts updates delivered to project teammates.

## 5. Verification checklist

- Open each of the five header routes on desktop and mobile; hamburger links work and active styling follows the URL.
- Click avatar; verify dropdown image/name/email and close-on-outside/Escape; Sign Out works.
- Set profile title/quote/name, upload a photo (preview first), save and confirm header refresh.
- Save with an empty password; old password still works. Change password and test logging in with the new one.
- Change email; follow Supabase confirmation, then verify the new verified email in header and Team Members.
- Project Activity shows 15 per page and valid total count / pagination.
- Drag tasks to In Progress and Done; border changes immediately; reload to verify persisted status.
- Run `npm run lint`, `npm run test`, and `npm run build`.

No live Supabase database or authenticated browser session is included in this archive. Execute the integration tests against your own staging instance before merging into production.
