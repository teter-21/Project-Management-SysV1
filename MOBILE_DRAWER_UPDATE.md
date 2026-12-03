# Tasktervity Mobile Drawer update

Files changed:
- `src/components/layout/Header.jsx`
- `src/styles/layout.css`

## Behavior

At viewport widths of 1040px or below, the hamburger opens a **right-side slide-in drawer**. The drawer includes a close button, clickable dimmed overlay, active route styling, Escape-to-close, basic keyboard focus cycling, body-scroll locking, reduced-motion support, and route-link auto-close. Desktop header navigation is preserved.

The drawer remains mounted while closed, allowing the exit animation to finish before it becomes invisible and noninteractive. No changes to Supabase, routes, authentication, database, or Kanban behavior.

## Run locally

```powershell
npm ci
npm run lint
npm run build
npm run dev
```

In browser DevTools device emulation, check widths 375px, 768px, and 1024px; test hamburger, backdrop, X, Escape, active links, resize to desktop and browser Back. Also check reduced-motion settings.
