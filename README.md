# JPAWORX Resume Builder — v0.2.0

A Next.js resume-building SaaS with a responsive editing workspace, nine resume layouts, live page preview, PDF export, and optional Pro AI writing assistance.

## What's new in this release

- A shared blue/slate design system across the public landing page, dashboard, editor, authentication screens and pricing.
- Interactive public sample, a nine-template gallery with actual rendered thumbnails, and Free/Pro filtering.
- Dashboard search, sorting, grid/list views, actual document thumbnails, completion checklist and visible document actions.
- Content, Design and Review editor tabs; collapsible forms; drag and keyboard-button section ordering; Projects and Custom sections; responsive fit/zoom controls and a content checklist (not an ATS score).
- Atomic, queued, debounced saves with explicit status, retry, Ctrl/Cmd+S, and save-before-PDF. Incomplete email/URL fields no longer prevent saving drafts.
- Owner checks on private previews, expiring signed print tokens, server-side template plan validation, and server-determined PDF watermark.
- New optimized photos are saved with the resume as image data rather than in public storage. Existing photo URLs still render, and existing storage objects are not migrated or automatically deleted.

## Upgrade an existing installation

Back up your current source and database. Extract the ZIP into a new folder; copy your existing `.env.local` (or deployment environment variables) into it. Do not overwrite your working secrets with `.env.example`. No schema migration is required specifically for v0.2.0. Existing resume data, template IDs, and Stripe price IDs are retained. Existing premium layouts selected on older Free resumes are grandfathered until changed; Free users cannot select new Pro layouts. New resumes start with Professional.

The original template catalog marked Professional, Executive, White Clean, Classic and ATS as Free. This release makes those **five** available consistently in UI, server validation, and pricing. Free remains limited to one resume with a PDF watermark; active Pro retains all nine layouts and AI features. Review this entitlement decision before deploying if your commercial policy differs.

### Local setup (Windows PowerShell)

```powershell
# Use a current Node 24 LTS version compatible with the locked dependencies.
# From the extracted project root:
Copy-Item .env.example .env.local  # fresh installations only
npm ci
npx playwright install chromium
npm run dev
```

Open http://localhost:3000. For a fresh database, configure PostgreSQL and use your reviewed existing Drizzle migrations/schema (see `db/migrations`); `npm run db:push` may be used against an empty development database. Do not run database push or unreviewed legacy SQL on a production database just to upgrade this release.

### Environment

- `DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` (at least 32 characters), `NEXT_PUBLIC_APP_URL`: database, authentication and signed internal print URLs. Keep the existing auth secret when upgrading.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`: email verification.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: optional OAuth.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_PRO_MONTHLY`, `STRIPE_PRICE_ID_PRO_YEARLY`: billing. Preserve your deployed Stripe configuration.
- `GOOGLE_GENERATIVE_AI_API_KEY`, optional `GEMINI_MODEL`: existing AI endpoints.
- Existing Supabase variables remain supported for legacy storage utilities. Legacy photos may still require your storage bucket and URL configuration.
- PDF export requires the app to be reachable from Playwright Chromium using `NEXT_PUBLIC_APP_URL` (or the configured local port). Chromium/system libraries must be installed in the hosting environment. Use HTTPS in production.

### Checks before deployment

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

The source ZIP excludes dependencies, build output, caches and secrets. The lockfile's dependency versions were retained. See `UPGRADE_NOTES.md` for validation results and a regression checklist.

## Architecture

- Next.js App Router, React, TypeScript, Tailwind CSS 4
- PostgreSQL and Drizzle ORM; Better Auth; Stripe; Google Gemini
- `app/`: pages, server actions and API routes
- `components/`: public site, account UI, dashboard, editor, nine templates and preview
- `lib/`: templates, readiness checklist, draft validation, print authorization, subscription and integration helpers
- `hooks/`: editor autosave and utilities
- `tests/`, `e2e/`: unit and browser smoke tests

Private project — all rights reserved.
