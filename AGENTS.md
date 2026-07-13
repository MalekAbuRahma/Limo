# AGENTS.md

## Cursor Cloud specific instructions

### Overview
Single-product repo: **VIP limousine CARS — Monthly Tracker**, a bilingual (Arabic/English, RTL) React 19 + Vite SPA for tracking a limousine fleet's finances and maintenance. There is an optional Express + SQLite (via `sql.js` WASM) backend; the frontend falls back to browser `localStorage` when the API is down.

### Services
- **Frontend (Vite/React, port 3000)** — the product UI. Run `npm run dev` (alias `npm run start`). Serves on `0.0.0.0:3000`.
- **Backend API (Express + SQLite, port 3001)** — optional but recommended; provides persistent SQLite storage and multi-vehicle fleet endpoints. Run `npm run server`. DB file auto-created at `data/taxi.db` (gitignored). Vite proxies `/api` → `:3001`.

Run the two services in separate terminals. `npm run start:all` is **broken** (references a missing `scripts/start-all.mjs`) — start each service manually instead.

### Non-obvious caveats
- **Internet required at runtime for the frontend:** `index.html` uses an ESM importmap that loads `react`, `react-dom`, `recharts`, and `@google/genai` from `https://esm.sh` at runtime (not from `node_modules`). If the environment has no egress to `esm.sh`, the app will render a blank page even though the dev server is up.
- **Login is client-only** (no auth service): any username with an empty password works, or use demo pairs `admin`/`admin`, `malek`/`1234`. See `utils/taxiAuth.ts`.
- **AI features** (image edit + fleet analysis in `AIService.ts`) need `GEMINI_API_KEY` in `.env.local`; everything else works without it.

### Lint / test / build
- **Lint:** none configured (no ESLint/Prettier, no `lint` script).
- **Tests:** ad-hoc Node scripts via `tsx`. `npm run test:calc`, `test:sample`, `test:filters`, `test:integration`; `npm run test:all` also runs fleet + oil-change suites and a `vite build`. Fleet API tests need the backend on `:3001` running.
  - Known pre-existing failure: `test:integration` asserts Excel headers include `زيت` (oil) but builds them from `VISIBLE_EXPENSE_KEYS`, which excludes oil (oil lives in `REPORT_EXPENSE_KEYS`). This is a repo test bug, not an environment issue.
- **Build:** `npm run build` → `dist/`. `npm run preview` to serve the build.
