# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Break Room — Snake Game

Signed-in members can play Snake at `/snake` or select **Break Room** from the desktop header or mobile navigation drawer. Keyboard controls (Arrow keys / WASD / Space), a mobile D-pad, pause/resume, progressive speed, personal best, and highest/lowest member leaderboards are included.

Apply `supabase/migrations/20261203000200_snake_break_room.sql` to a staging Supabase database before enabling score saving in production. See [SNAKE_SETUP.md](SNAKE_SETUP.md) for setup, security notes, and testing instructions.
