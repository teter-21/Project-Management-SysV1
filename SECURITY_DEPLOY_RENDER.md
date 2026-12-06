# Tasktervity security review and Render deployment (2026-12-06)

This report covers the **uploaded ZIP snapshot**, not Git history, the remote database, or the live deployed application. Static analysis does **not** establish that a production environment is secure.

## What was checked

- ZIP source files for obvious service keys, JWT secrets, database connection strings, embedded credentials, suspicious URLs, client-side HTML injection, and debug logging.
- `src/lib/supabaseClient.js`: only two browser-safe Vite build variables are read. The Supabase publishable key is intentionally visible to the client; its safety requires verified RLS.
- `.gitignore`: `.env` and `.env.*` already excluded; `.env.example` permitted. Added generated Playwright artifacts to the ignores.
- Supabase SQL migrations for RLS, table grants, privileged functions, avatar storage and score submission.
- `package.json` and `package-lock.json` for deployment layout. Full advisory results were unavailable because npm registry DNS could not resolve in this environment.
- React rendering: no uses of `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function` were found in source code.
- URLs: localhost references occur in **local-only** Playwright/Supabase CLI configurations, not production API calls.

## Changes made

1. `.env.example`: documents `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with safe placeholders; no real keys.
2. `render.yaml`: Render Static Site, reproducible build (`npm ci && npm run build`), `dist`, SPA rewrite, basic safe security headers and environment-variable prompts. No Node process or start command is needed.
3. `package.json` and `package-lock.json`: set the minimum acceptable Vite version to `8.3.8`; the lockfile already resolved `8.3.8`, which is newer than the `8.3.7` fix for GHSA-p4f5-76q4-ffq7. This avoids allowing vulnerable Vite `8.3.6` in unlocked installs.
4. `.gitignore`: Playwright artifacts ignored to reduce accidental release of test outputs; existing `.env` ignores retained.
5. `supabase/migrations/20261130000100_collaboration.sql`: corrected a malformed notification trigger for clean new schema replays. Existing deployed migrations **must not be replayed** to apply this fix.
6. `supabase/migrations/20261206000100_fix_task_collaboration_event.sql`: a forward-only `CREATE OR REPLACE FUNCTION` fix, with function privileges revoked, for databases that already recorded Phase 8 as applied. Review/backup before applying to your production Supabase project.
7. `src/pages/Login.jsx` and `src/pages/Register.jsx`: detailed authentication errors now log only during local development; generic UI messages remain unchanged.

## Outstanding checks / deployment blockers

- **PII in public marketing screenshots**: `public/previews/settings.png` and `public/previews/member.png` visibly contain real-looking names, email addresses and profile photos. These files are published to the internet by Render, *even when the carousel hides a slide*. Obtain consent or replace them with anonymized/demo screenshots before public launch. No automated image edits were made to preserve the original visual design.
- **Remote database authorization unverified**: confirm RLS enabled on every exposed table and compare deployed SQL function definitions with the migrations. Ensure `anon` cannot select private rows; test two distinct signed-in accounts. `SECURITY DEFINER` functions need special review.
- **Untrusted browser Snake scores**: users can forge plausible scores through their own client/API calls (RLS only enforces user identity and score range, not game legitimacy). Treat leaderboard as casual or implement server-verified gameplay before a serious competitive leaderboard.
- **Dependencies**: A critical Vite development-server RCE advisory, GHSA-p4f5-76q4-ffq7, affects Vite through `8.3.6` when the dev server is network-exposed. The uploaded lockfile resolves `8.3.8` (patched); this package tightens the manifest minimum to `8.3.8`. Full npm audit could not reach registry (DNS `EAI_AGAIN`). Run `npm ci && npm audit --audit-level=high`, inspect advisory details, upgrade safely, and re-test. Never use `npm audit fix --force` blindly.
- **Git history**: ZIP does not contain `.git`, so previously committed/rotated secrets cannot be audited here. Run a history scanner such as Gitleaks on your actual repository; revoke and rotate previously exposed private keys.
- **No integration test against remote Supabase, Render or Vite production build** completed in this environment. Do not treat this package as a certified production release.
- **Supabase authentication**: add the Render domain to Auth URL Configuration (Site URL and Redirect URLs), test signup confirmations, password changes, and password reset behavior, and review rate limits/MFA settings.
- **Asset CSP**: before adding a strict `Content-Security-Policy`, measure actual outbound origins and test Google Fonts, Supabase REST/Auth/Realtime (including `wss://`) and image Storage URLs. Strict CSP introduced without runtime testing could break features.
- **Other privacy**: profile avatars are in a deliberately public Storage bucket; only upload images users are comfortable sharing. `profiles.contact_email` is visible to teammates through RLS; verify intended product consent.

## Render — exact settings

- Service: **Static Site** (not Web Service).
- Branch: your tested production branch (e.g., `main`).
- Root directory: repo root containing `package.json`.
- Build Command: `npm ci && npm run build`.
- Publish Directory: `dist`.
- Start Command: **none / not applicable** for Static Site.
- Environment:
  - `VITE_SUPABASE_URL` = the Supabase project's HTTPS URL (without `/rest/v1`).
  - `VITE_SUPABASE_PUBLISHABLE_KEY` = its `sb_publishable_...` key (or legacy public `anon` key if migrating); never any private/admin key.
- Rewrite: `/*` -> `/index.html` (type: Rewrite, provided in `render.yaml`).
- Do not set `PORT`, `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, or any backend secret for this static frontend.

For a Dashboard-created static site (not a Blueprint), configure the SPA rewrite and security headers through Render's dashboard; `render.yaml` is read when deploying via Blueprint.

## Pre-release commands

```powershell
npm ci
npm run lint
npm run test
npm run build
npm audit --audit-level=high
npx playwright test
npx supabase db push --dry-run --remote
```

Review backup and migration history first; only then run `npx supabase db push --remote`. Do not auto-run Supabase migrations as part of Render's static frontend build. Test auth redirects, direct refreshes (`/dashboard`, `/projects`, `/snake`), RLS, and permissions after deployment.
