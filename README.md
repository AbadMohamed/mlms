# MLMS — Mine Laboratory Management System

Full-stack application generated from your MLMS concept (`1.docx`) and UI/UX standards
(`frontend.docx`). Covers all 12 phases: Exploration Planning → Field Sampling → Transport
& Chain of Custody → Laboratory Reception → Sample Preparation → Laboratory Analysis →
Quality Control → Validation → Report Generation → Management Review → Decision Support →
Sample Archiving & Disposal.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| Backend | NestJS + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + Role-Based Access Control (8 roles) |
| Charts | ApexCharts |
| Icons | Lucide |

## Quick Start

### 1. Database
```bash
docker compose up -d
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```
API: http://localhost:4000/api/v1 · Swagger: http://localhost:4000/api/docs

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
App: http://localhost:5173

### Login
```
Email:    admin@gcla.go.tz
Password: ChangeMe123!
```
(All seeded users — Lab Manager, Geologist, Chemist, Quality Officer — share this password.)

> **Note:** this project was assembled inside a sandbox without access to
> `binaries.prisma.sh`, so `npx prisma generate` / `migrate` could not be executed here.
> They will work normally on your machine with regular internet access. The frontend
> build was verified successfully (`npm run build` — 0 errors).

## What's implemented

- **Auth & RBAC** — JWT login, 8 roles (Admin, Lab Manager, Geologist, Lab Technician,
  Chemist, Quality Officer, Mining Engineer, Client), route + endpoint guards.
- **Projects** — Greenfield / Brownfield, mine sites, drill holes.
- **Samples** — field registration with QR code generation, GPS, priority, rock type.
- **Chain of Custody** — full status-change history per sample (Collected → In Transit →
  Received → In Preparation → In Analysis → Quality Check → Validated → Approved →
  Reported → Archived).
- **Sample Preparation** — batches with drying/crushing/splitting/pulverizing steps.
- **Laboratory Analysis** — Fire Assay, ICP-OES, ICP-MS, XRF, AAS, Moisture, Sulfur test
  methods; manual result entry + instrument-import endpoint.
- **Quality Control** — blanks, duplicates, CRMs, automatic PASS/FAIL on >10% deviation.
- **Reports** — Draft → Pending Approval → Approved → Sent workflow.
- **Dashboard** — KPI cards, sample status distribution chart, project-type donut chart,
  average turnaround time, QC failures, pending approvals.
- **User Management, Notifications, Audit Log**.
- **Frontend design system** — matches `frontend.docx`: Inter font, #2563EB primary,
  card-based dashboard, sticky-header searchable/sortable/paginated tables, status
  badges, toast notifications, dark mode, split-layout login page.

## What's stubbed / next steps

These are scaffolded in the data model and API but need further work for production:

- Instrument CSV/XML auto-import (endpoint exists — `POST /analytical-tests/:id/results/import` —
  wire it to your instrument's export format).
- PDF report rendering (Report entity + workflow exist; add PDFKit/Puppeteer to render
  `filePath`).
- Sample archiving/disposal UI (schema ready: `SampleArchive` model).
- GIS map view for exploration grids/drill holes (Leaflet recommended per the concept doc).
- Mobile offline field-data app (React Native, per the concept doc's Advanced Features).
- Command palette (Ctrl+K), skeleton loaders on every page, PWA — partially present,
  extend as needed.

## Project structure

```
mlms/
├── backend/          NestJS API (see backend/README.md)
├── frontend/          React app (see frontend/README.md)
└── docker-compose.yml PostgreSQL for local dev
```
