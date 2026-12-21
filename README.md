# Myanmar World Telecom website

A responsive Next.js App Router website using TypeScript, reusable `H/L/S/P/I/C/R/A` page templates, schema-validated content records and a staged CMS-import format. The 41 content destinations follow the three website master documents. Content starts in draft/review state and is not indexable until an authorised content owner approves it.

## Local development

Requirements: Node.js 24.22.3 (see `.nvmrc`), npm, and Docker Compose for the local PostgreSQL database.

```sh
npm install
cp .env.example .env.local
docker compose up -d database
```

Set `DATABASE_URL=postgresql://mwd:mwd-local-only@localhost:5433/mwd_website` in `.env.local`, then prepare the draft import:

```sh
npm run db:migrate
npm run seed:export
npm run dev
```

`npm run db:migrate` creates the enquiry tables and backfills legacy CMS user names in the database selected by `DATABASE_URL`. Run it before starting the app so existing user records have a display name before Payload applies its required-field constraint. If the inbox says its tables are not set up, confirm the app and migration use the same database URL, rerun the migration, and refresh the inbox.

The first development start creates Payload's local schema automatically. In a second terminal, set `CMS_ADMIN_NAME`, `CMS_ADMIN_EMAIL`, and `CMS_ADMIN_PASSWORD` in `.env.local`, then run `npm run cms:import-seed` and `npm run cms:create-admin`. The first command creates only missing pages and leaves all 41 records as drafts; the second creates the initial administrator and refuses to overwrite an existing account. Alternatively, if `/admin` displays Payload's first-user form, enter the same name, email, and password there; the initial account is assigned the administrator role. Use one bootstrap method, not both.

The site renders without a database. The enquiry API returns `503` until intake is explicitly enabled, and it never shows a success state unless a database transaction has stored both the enquiry and its delivery-queue record. Keep `ENQUIRY_ENABLED=false` until the privacy notice, data lifecycle, lead routing and operational owner have been approved; do not enable it for production without those controls. Configure `SITE_URL` for the deployed canonical origin. Do not put credentials in the repository.

Production routes are unpublished by default. A route must have a `published` CMS seed record that passes every readiness check, match the current source content, and appear in `PUBLISHED_CONTENT_PATHS` in the production build environment (comma-separated, e.g. `/,/solutions`). Missing approvals, stale content, unknown routes, or duplicates fail closed. `npm run seed:export` recreates draft records, so export before recording approvals. Development continues to show staged pages for review. The privacy and terms pages remain placeholders and must not be published.

## Content and CMS handoff

The Readiness section displays a read-only “Last edited by” name under the Technical Owner, Technical Reviewer, and BD Reviewer assignments. It updates when the assigned user saves the page and clears if that assignment changes.

`src/lib/content.ts` is the typed page source and `src/lib/cms-model.ts` defines the validated CMS-import record and publication checklist. The Payload admin at `/admin` uses the Myanmar World Telecom light theme and a role-aware workspace dashboard; the same brand palette is applied across collection lists and editing screens. Roles are enforced on the server: editors maintain drafts and submit them for review, technical reviewers and BD lead handlers update only their review fields, and publishers can publish only after checklist validation. Administrators can select one or more pages and directly set any status, including publishing without review assignments or checklist completion; this bulk action is admin-only. Each CMS user must have a Name, shown in role-filtered page assignments; legacy accounts without a saved name temporarily fall back to their email until updated. An amber action-required panel in the page editor lists incomplete SEO and release-readiness items; it changes to green when all checks pass, and the publish error points back to the panel. Page editing includes a private, live-updating preview of unsaved changes with desktop, tablet, mobile, custom-size, and zoom controls; only authenticated CMS workflow roles can access its preview route, and preview content remains staged and is not published by the preview. The page sidebar records the last person to save using their display name or, if blank, their account email; this is separate from the owner and reviewer assignments. Authorized administrators and BD lead handlers can open the enquiry inbox from the admin dashboard or directly at `/staff/enquiries`; it shows the latest 100 enquiries and their CRM delivery-queue status. `npm run seed:export` writes all 41 staged records to `content/seed/pages.json` and the route register to `content/seed/route-manifest.json`; it does not automatically publish or import them. Draft and review content is not publicly readable.

To serve approved edits from the CMS, set `CMS_PUBLIC_READ_ENABLED=true` and explicitly allowlist published paths with `PUBLISHED_CONTENT_PATHS`; requests return 404 unless a matching page is published and its content matches the site page schema. For production, provide a unique `PAYLOAD_SECRET`, generate and review a migration with `npm run payload -- migrate:create` after the schema is final, run it with `npm run payload -- migrate` during deployment instead of development schema push, set `CMS_ADMIN_ENABLED=true` only behind the approved VPN or identity gateway, and provision the first administrator before exposing the app. CRM delivery automation and media object-storage integration are not included in this CMS setup.

No customer names, proof metrics, prices, certifications, network specifications, service guarantees, live demo screenshots or legal terms are asserted. Visual diagrams are explicitly conceptual. Resource hubs use transparent empty states until approved material exists. Privacy and terms routes are approval placeholders; all pages are noindex and the generated sitemap is empty until a release is approved.

## Enquiry intake

The endpoint is `POST /api/v1/enquiries`. It rejects non-JSON, requests above 16 KiB, unknown fields, invalid contact selections and source paths outside the site. `ENQUIRY_ENABLED=true` is required in addition to a working `DATABASE_URL`. The transaction stores a minimal enquiry and a linked durable delivery job; an idempotency key prevents duplicate receipts. CRM delivery, rate limiting, retention/deletion policy, consent text, legal notice and production secrets still require approved integrations and operational ownership.

## Verification

```sh
npm test
npm run typecheck
npm run build
```
