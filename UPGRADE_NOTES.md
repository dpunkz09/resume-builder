# v0.2.0 release / verification notes

## Design and behavior decisions

- Retained JPAWORX branding and the supplied Next.js/React/Tailwind/Postgres/Better Auth/Stripe/Gemini/Playwright architecture. No new package dependencies.
- Adopted a light, blue/slate workspace with the existing nine resume layout identities. Forced light application color scheme to avoid the former dark-mode contrast conflict. A dedicated dark theme was not implemented.
- Replaced the dashboard's nested preview iframes with client-scaled document thumbnails. Thumbnails show the first portion of a resume, while editor and PDF use the paginated preview.
- Kept the supplied page sizing and multi-page rendering engine. Multi-column templates still assign some section types to a sidebar, so visual order can differ from the editor's overall order. Some designs intentionally use fixed colors or fonts.
- Normalized Free template access to the five layouts identified as Free in the original registry; active Pro has nine. Existing Free resumes using a previously chosen Pro template remain editable with that template; switching to a new Pro template is restricted.
- Switched newly selected profile photos to optimized data URLs stored with private resume content. Original legacy public storage URLs are preserved. Existing public objects require separate administrator review and reference-aware cleanup; removing an old photo from a resume does not delete the underlying storage object.
- AI review sends less identifying information (omits direct contact fields, photo and references). AI outputs still require user review. The landing-page rewrite demonstration is explicitly a sample, not a live AI call.
- New print tokens require an auth secret of at least 32 characters. Direct requests with the old static token are rejected. PDF watermarks are decided on the server from current subscription status.
- Existing account verification, webhook handling and database schema are retained; this is not an exhaustive security audit. Public sharing and DOCX export are not implemented in this version. No database migration is required for this release itself.

## Verification performed in this environment

- Source archive inspected and upgraded in place; dependency lockfile retained.
- Dependency installation was attempted with `npm ci`, but npm registry DNS/network access failed (`EAI_AGAIN`). The sandbox Node version (22.16.0) also produced engine warnings for some locked packages. Use a compatible current Node 24 LTS runtime.
- All TypeScript/TSX source files were checked for transpilation/syntax errors with the installed TypeScript compiler. Dependency-aware type checking, full Next.js build, browser/visual QA and end-to-end service tests were **not** possible without installed dependencies or deployment credentials.
- Standalone tests checked template catalog, checklist, and print-token logic using the global TypeScript compiler. Full Vitest and Playwright test suites are included for use after installing dependencies.

## Manual regression checklist (run locally or staging)

1. Landing at mobile and desktop widths: navigate header, filter Free/Pro templates, switch sample layout, preview sample rewrite. Verify no horizontal overflow.
2. Sign up, verify email, sign in, sign out, and test password visibility. Check OAuth and SMTP with your configured credentials.
3. Free user: create one resume, edit, search, sort, rename, verify duplicate/create limits, and confirm delete. Pro: create/duplicate multiple resumes and use all nine layouts.
4. Edit text, including incomplete email and URLs; check save indicator, refresh, retry after network interruption, Ctrl/Cmd+S, back-to-dashboard and export. Verify saved data, design and page size agree.
5. Add and edit all eight section types; rename, hide, reorder with arrows and drag, verify project/custom content and links across all templates. Test a photo on Executive, White Clean and Corporate; verify duplicate is unaffected by changing/removing the original's new inline photo.
6. Test mobile edit/preview navigation, desktop resize and zoom, keyboard focus, long content, multiple pages, wide/narrow margins and all paper sizes. Export A4/Letter/Folio and confirm visual consistency and selectable text; Free watermark versus active Pro.
7. Test AI generate/rewrite/analyze for Pro and appropriate denial for Free. Validate factual suggestions and rate limits. Verify Stripe checkout/portal/webhooks against a test-mode account.
8. Verify another authenticated user cannot read a resume preview or update/export a resume they do not own; invalid/expired print tokens should return not found.
9. Review prior public photo objects, existing OTP and subscription policies, storage policies, rate-limiting, concurrency across tabs and production monitoring before a production launch.
