# Myanmar World Telecom website

A responsive Next.js App Router website using TypeScript, reusable `H/L/S/P/I/C/R/A` page templates, schema-validated content records and a staged CMS-import format. The 41 content destinations follow the three website master documents. Content starts in draft/review state and is not indexable until an authorised content owner approves it.

## Local development

Requirements: Node.js 20.19 or newer, npm, and Docker Compose for the optional enquiry database.

```sh
npm install
cp .env.example .env.local
docker compose up -d database
```

Set `DATABASE_URL=postgresql://mwd:mwd-local-only@localhost:5432/mwd_website` in `.env.local`, then run:

```sh
npm run db:migrate
npm run seed:export
npm run dev
```

The site renders without a database. The enquiry API returns `503` until intake is explicitly enabled, and it never shows a success state unless a database transaction has stored both the enquiry and its delivery-queue record. Keep `ENQUIRY_ENABLED=false` until the privacy notice, data lifecycle, lead routing and operational owner have been approved; do not enable it for production without those controls. Configure `SITE_URL` for the deployed canonical origin. Do not put credentials in the repository.

## Content and CMS handoff

`src/lib/content.ts` is the typed page source and `src/lib/cms-model.ts` defines the validated CMS-import record, draft workflow and publication gate. `npm run seed:export` writes all 41 staged records to `content/seed/pages.json` and the route register to `content/seed/route-manifest.json`. Every exported page is draft, noindex, has no evidence references and is not publishable until technical ownership, evidence, review and commercial approval are recorded. The JSON is ready for an approved CMS import; a CMS administration UI and role-provider integration are not configured in this repository.

No customer names, proof metrics, prices, certifications, network specifications, service guarantees, live demo screenshots or legal terms are asserted. Visual diagrams are explicitly conceptual. Resource hubs use transparent empty states until approved material exists. Privacy and terms routes are approval placeholders; all pages are noindex and the generated sitemap is empty until a release is approved.

## Enquiry intake

The endpoint is `POST /api/v1/enquiries`. It rejects non-JSON, requests above 16 KiB, unknown fields, invalid contact selections and source paths outside the site. `ENQUIRY_ENABLED=true` is required in addition to a working `DATABASE_URL`. The transaction stores a minimal enquiry and a linked durable delivery job; an idempotency key prevents duplicate receipts. CRM delivery, rate limiting, retention/deletion policy, consent text, legal notice and production secrets still require approved integrations and operational ownership.

## Verification

```sh
npm test
npm run typecheck
npm run build
```
