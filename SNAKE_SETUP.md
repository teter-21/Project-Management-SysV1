# Tasktervity Break Room — Snake Game

## Installation / migration

1. Back up the database and verify the target Supabase project (the CLI may label it **production**).
2. Preview the additive migration `supabase/migrations/20261203000200_snake_break_room.sql` with `npx supabase db push --dry-run --remote`.
3. Apply it to **staging** first with `npx supabase db push --remote`. When validated, repeat for production after approval.
4. Keep your existing `.env` pointing to your intended Supabase project; no new frontend environment secrets are required.
5. Run `npm ci`, `npm run lint`, `npm run test`, `npm run build`, then `npm run dev`.
6. Log in and open `/snake`, or choose **Break Room** in the desktop or mobile navigation.

## Controls

- Arrow keys or WASD turn the snake on desktop.
- Space pauses/resumes (arrow keys prevent scrolling while the game is running).
- Mobile touch D-pad appears at 820px and below.
- Food adds **10 points**; movement accelerates after each food, down to a minimum interval.
- Scores are submitted once after a completed run. If the connection fails, a **Retry saving** button appears.
- Highest/Lowest views show one top/lowest score **per member**, with the timestamp of that run.

## Security / privacy

- `/snake` is nested under the app's existing `ProtectedRoute`.
- `snake_game_scores` is a new table. Authenticated users can select the scores and insert **only** their own scores. They cannot update or delete past results.
- `get_snake_leaderboard` is an authenticated-only function. It returns only profile name, image, display role, score, and played-at timestamp (no email).
- **Game scoring runs in the browser.** Signed-in users can manipulate client requests; these leaderboards are suitable for a friendly break-room game, **not tamper-proof competitions or prizes**. Verified competitive scores would require server-side validated replays or authoritative game sessions.
- Realtime listens for inserts only. No existing tables, APIs, routes, or RLS policies are changed.

## Manual checks

- Anonymous `/snake` visit redirects to login.
- Keyboard input, pause/resume, wall/self collision, and speed progression work.
- D-pad works on mobile without horizontal scrolling.
- A completed run appears in Supabase's `snake_game_scores` table for the current user.
- Top players sorts highest to lowest, Hall of Shame lowest to highest; each player appears once in each ranking.
- Avatar/name/display title match the saved profile. Current member's row is highlighted.
- With two signed-in accounts, complete a game and verify both leaderboards refresh.
- Refresh `/snake` and verify the personal best is loaded from Supabase.
