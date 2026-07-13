# MLMS Backend (NestJS + Prisma + PostgreSQL)

> Note: this sandbox environment could not reach `binaries.prisma.sh` to download
> the Prisma query engine, so `npx prisma generate` could not be verified here.
> On your machine (normal internet access) run the setup steps below and it will work.

## Setup

```bash
npm install
cp .env.example .env   # edit DATABASE_URL if needed
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

API: http://localhost:4000/api/v1
Swagger docs: http://localhost:4000/api/docs

Seeded login: `admin@gcla.go.tz` / `ChangeMe123!` (all seeded users share this password)
