# MLMS Frontend (React + TypeScript + Tailwind CSS)

Built to the design standards defined in `frontend.docx` (Inter font, #2563EB primary color,
card-based dashboard, sticky-header tables, dark mode, status badges, toast notifications).

## Setup

```bash
npm install
cp .env.example .env   # point VITE_API_URL at your backend
npm run dev
```

App runs at http://localhost:5173 — make sure the backend is running at the URL in `.env`.

Login with the seeded account: `admin@gcla.go.tz` / `ChangeMe123!`

## Structure

- `src/pages` — Dashboard, Projects, Samples, Sample Detail, Preparation, Lab Analysis, QC, Reports, Users, Audit Log
- `src/components/layout` — Sidebar, Topbar, AppLayout
- `src/components/ui` — Badge, Card, Button, DataTable (search/sort/pagination), Modal, Input, Toast, Skeleton, EmptyState
- `src/context` — Auth, Theme (dark mode), Toast
