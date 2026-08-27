# NirikshanAI — Web Admin Console (Next.js)

## 1. Install dependencies

```bash
cd web
npm install
```

## 2. Configure the backend URL

```bash
cp .env.local.example .env.local
```

Default points at `http://localhost:8000` — change it if your backend
runs elsewhere.

## 3. Run it

```bash
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`.

Demo admin login: `admin@lminspect.app` / `admin123`
(the dashboard stats endpoint requires the admin role; the inspector
account can still view/search inspections).

## Pages

- `/login` — sign in
- `/dashboard` — live counts (total / compliant / non-compliant / partial / inconclusive / pending review) + recent inspections
- `/inspections` — searchable inspection list
- `/inspections/[id]` — full detail: extracted declarations, evidence, rule findings, PDF download
- `/rules` — versioned rule set with source references

## Production build

```bash
npm run build
npm start
```

(Already verified: this exact codebase builds cleanly with `npm run build`
with zero type errors.)
