# Tasktervity public homepage integration

The homepage is a public route at `/`. Signed-out users can visit it without a Supabase session.
Authenticated routes (`/dashboard`, `/projects`, `/my-tasks`, `/snake`, `/team`, `/settings`) remain guarded by the existing `ProtectedRoute`.
`/login` and `/register` retain the original `PublicRoute` and authentication flows.

## Implemented

- A responsive marketing header and footer matching the app's Inter typography, dark navy palette, card borders, and indigo accents.
- Six real screenshots in `public/previews/`. The preview changes every 3.5 seconds, pauses on hover/focus, and supports manual selection.
- Eight **fictional** custom SVG company marks, repeated in a continuously scrolling, hover-pausable marquee.
- A To-Do / In Progress / Done interactive workflow demo with drag-and-drop for desktop and stage buttons for touch/keyboard. The demo is local React state and does **not** alter database tasks.
- A Back to Home link on the Login screen that does not affect the existing sign-in form logic.

## Files added

- `src/pages/Home.jsx`
- `src/components/marketing/MarketingHeader.jsx`
- `src/components/marketing/AppPreviewCarousel.jsx`
- `src/components/marketing/ClientLogoMarquee.jsx`
- `src/components/marketing/WorkflowDemo.jsx`
- `src/components/marketing/MarketingFooter.jsx`
- `src/components/marketing/WorkflowDemo.test.jsx`
- `src/styles/marketing.css`
- `public/previews/*.png` (six supplied screenshots)

## Files updated

- `src/App.jsx` (public `/` route + stylesheet)
- `src/pages/Login.jsx` and `src/styles/auth.css` (back link only)
- `index.html` (page title, description, theme color)

## Run locally

```sh
npm ci
npm run lint
npm run test
npm run build
npm run dev
```

Visit the root URL shown by Vite (typically http://localhost:5173/). Verify that `/` is public and protected app routes remain private.

## Responsive & interaction checks

- Check at 320px, 375px, 768px, 1024px, and desktop width; verify no horizontal overflow.
- Hover or keyboard-focus the hero preview to pause it; click each of the six indicators.
- Hover the fictional logo marquee to pause scrolling.
- Drag the demo task from To-Do to In Progress to Done, and also use all three stage buttons on a mobile viewport.
- Verify both landing-page CTAs route to `/login` and the login Back to Home link returns to `/`.
- Check keyboard navigation, focus indications, and reduced-motion behavior.

## Privacy before public deployment

The preview screenshots were supplied from an authenticated app. Before publishing, inspect them for real names, email addresses, profile photos, or other private project information. Replace/redact sensitive details or capture staging screenshots with fictional accounts. The fictional logo strip is explicitly labeled as illustrative, not endorsements.

No database migration, Supabase policy update, or package dependency is required for the homepage.
