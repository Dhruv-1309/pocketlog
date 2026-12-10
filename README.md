<div align="center">

<img src="apps/web/src/assets/brand/pocketlog-favicon.svg" width="72" height="72" alt="PocketLog Logo" />

# PocketLog

**Every rupee, accounted for.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-digital--spending--tracker.vercel.app-0E2A1F?style=for-the-badge&logo=vercel&logoColor=white)](https://digital-spending-tracker.vercel.app/)
[![Repository](https://img.shields.io/badge/GitHub-Dhruv--1309%2Fpocketlog-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Dhruv-1309/pocketlog)

A privacy-first personal finance tracker built as an offline-first TypeScript monorepo—no bank logins, no SMS scraping, and exact integer-paise accounting.

</div>

---

<p align="center">
  <img src="docs/screenshots/dashboard-dark.png" alt="PocketLog Dashboard in Dark Mode" width="100%" />
</p>

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/dashboard-light.png" alt="PocketLog Dashboard in Light Mode" width="100%" />
      <br />
      <sub><strong>Dashboard (Light Mode)</strong> — Net balance, budget progress, and weekly activity</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/transactions.png" alt="PocketLog Transactions Ledger" width="100%" />
      <br />
      <sub><strong>Transactions Ledger</strong> — Search, type/month filters, and grouped daily entries</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/analytics.png" alt="PocketLog Analytics View" width="100%" />
      <br />
      <sub><strong>Analytics &amp; Projections</strong> — Month-end spend pace, category breakdown, and runway</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/autopay.png" alt="PocketLog Recurring Autopay View" width="100%" />
      <br />
      <sub><strong>Recurring Autopay</strong> — Active schedules and upcoming 30-day timeline</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/login.png" alt="PocketLog Login Screen" width="100%" />
      <br />
      <sub><strong>Privacy-First Login</strong> — Google or email authentication with zero bank aggregators</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile-dashboard.png" alt="PocketLog Mobile Dashboard (390x844)" height="360" />
      <br />
      <sub><strong>Mobile Dashboard (390×844)</strong> — Responsive cards with fixed bottom navigation</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Exact Integer-Paise Arithmetic** — All monetary math runs in integer paise (`1 INR = 100 paise`) via `packages/shared/src/calculations/paise.ts`, eliminating floating-point drift across ledgers, budgets, and projections (with a `₹10,00,00,000` per-transaction ceiling).
- **Offline-First Sync** — Edits apply optimistically to UI state and persist in an IndexedDB sync queue (`apps/web/src/services/syncQueue.ts`), replaying sequentially to `/api/v1/sync` with exponential backoff and rollback on non-retryable errors when connectivity returns.
- **15-Day Persistent Sessions** — Client session lifetime is tracked for 15 days (`apps/web/src/services/session.ts`), preserving deep-linked tabs across login redirects and cleanly expiring stale sessions.
- **Optional Two-Factor Authentication (2FA)** — TOTP authenticator setup and one-time recovery codes (`apps/web/src/components/profile/TwoFactorModal.tsx`) stored client-side in IndexedDB via opaque hashed keys.
- **Client-Side Encrypted Backups** — Export and restore full JSON backups encrypted in-browser with **AES-256-GCM** and **PBKDF2-SHA-256** (100,000 iterations) in `packages/shared/src/crypto/encryptedBackup.ts`; passphrases and plaintext never touch the server.
- **Z-Score Spending Anomaly Detection** — Flags category expenses exceeding 2 standard deviations ($\sigma > 2$) once at least 3 historical records exist, with one-click user approval to adapt future baselines.
- **Monthly Autopay Clamping** — Recurring schedules on days `29`, `30`, or `31` automatically clamp to the last valid calendar day of shorter months (including Feb `28`/`29` leap years), executed idempotently via `pg-boss`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`apps/web`)** | React 19, TypeScript, Tailwind CSS, Chart.js (`react-chartjs-2`), Motion, Vite |
| **Backend (`apps/api`)** | Express 5, Prisma ORM, PostgreSQL 15+ (Neon), `pg-boss`, Pino, Zod, Helmet |
| **Shared (`packages/shared`)** | Pure TypeScript financial math, Zod schemas, Web Crypto AES-256-GCM & TOTP utilities |
| **Auth & Security** | Firebase Authentication, Cloudflare Turnstile, strict CSP & OWASP CSV-injection sanitization |
| **Testing & Tooling** | Vitest, Testing Library, Supertest, Playwright, axe-core, ESLint, GitHub Actions CI |

---

## Local Setup

### Prerequisites

- **Node.js** `>= 20.18.0` and **npm** `>= 10.0.0`
- **PostgreSQL** `15+` (local instance or Neon)
- **Firebase** project with Web App & Admin SDK credentials

### Installation

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/Dhruv-1309/pocketlog.git
   cd pocketlog
   npm ci
   ```

2. **Configure environment variables from the `.env.example` templates:**
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```
   Fill in your local database URL, Firebase credentials, and optional Turnstile keys inside `.env`, `apps/api/.env`, and `apps/web/.env` (`.env` files are gitignored; never commit real secrets).

3. **Generate the Prisma client and apply migrations:**
   ```bash
   npm --workspace=@pocketlog/api run prisma:generate
   npm --workspace=@pocketlog/api run prisma:migrate
   ```

4. **Start the backend API and web client in separate terminals:**
   ```bash
   npm run dev:api
   npm run dev:web
   ```
   - Web App: `http://localhost:5173`
   - API Health Check: `http://localhost:4000/healthz`

### Useful Scripts & Docs

| Command | Description |
| :--- | :--- |
| `npm test` | Run Vitest suites across `shared`, `api`, and `web` |
| `npm run lint` | Run ESLint across all workspaces |
| `npx tsc -b` | Typecheck monorepo TypeScript project references |
| `npm run build` | Build shared package, API, and production Vite bundle |

- **User Guide:** [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)
- **Operations Runbook:** [`docs/RUNBOOK.md`](docs/RUNBOOK.md)
- **License:** [MIT](LICENSE)
