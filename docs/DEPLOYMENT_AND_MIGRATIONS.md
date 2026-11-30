# Deployment, Database Migrations & Rollback Runbook

## 1. Environment Configuration
Copy `.env.example` to `.env` and configure `DATABASE_URL`, `APP_URL`, `SESSION_SECRET`, and approved gateway/SMTP variables. Never commit `.env`.

## 2. Safe Non-Destructive Database Workflow
- **Initial / Staging Push**:
  ```bash
  npx prisma generate
  npx prisma db push
  ```
- **Production Versioned Migrations**:
  ```bash
  npx prisma migrate deploy
  ```
- **Initial Seed Only**:
  `npx tsx prisma/seed.ts` uses `upsert` with `update: {}` on natural keys (`slug`, `email`, `key`, `referenceCode`) so re-running never overwrites live CMS edits, bookings, or customer records.

## 3. Build & Start
```bash
npm ci
npx prisma generate
npm run build
npm run start
```

## 4. Rollback Procedures
- **Application Code**: Redeploy the previous Git commit / release artifact (`git revert <commit>` or platform instant rollback). Because schema migrations are additive, previous builds continue functioning safely.
- **CMS Content Rollback**: Inspect `ContentRevision` records in PostgreSQL for previous entity snapshots (`Experience`, `Destination`) and restore via Admin CMS.
- **Database Rollback**: Use Neon branch Point-in-Time Restore (24-hour default retention configured on project `bold-tree-36362895`) prior to destructive changes.
