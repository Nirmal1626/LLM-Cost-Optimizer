# TokenTrace

TokenTrace is a free LLM cost analyzer for engineers and founders who need to reduce API spend. It converts workload descriptions or structured lines into transparent model, caching, batch, routing, and capacity savings.

## Screenshots and demo

- Screenshots: [landing](docs/screenshots/landing.png), [mobile optimizer](docs/screenshots/optimizer-mobile.png), [results](docs/screenshots/results.png).
- Demo video: add a 60–90 second link here after the deployed walkthrough is recorded.
- Live deployed URL: pending deployment (requires a Vercel account and environment variables).

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Production:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Optional server-only key for plain-English intake |
| `APP_URL` | Public origin used for report, Open Graph, and email links |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL for Auth, Storage, and Realtime |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key for browser and SSR clients |
| `SUPABASE_URL` | Supabase project URL; required for durable reports and email requests |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key; required with `SUPABASE_URL` |

For local development, copy `.env.example` to an untracked `.env.local` file and fill in the values. The public Supabase URL and publishable key are safe in browser configuration; never put a service-role key or other secret in a `NEXT_PUBLIC_*` variable. Local reports can use temporary in-process storage without Supabase, but that data is lost when the server restarts.

`SUPABASE_SERVICE_ROLE_KEY` must be a server-only service-role credential. A `sb_publishable_...` key is not a substitute. Keep the Supabase project schema in sync by applying the versioned migrations in `supabase/migrations`; do not use `SUPABASE_SCHEMA.sql` as a replacement for later feature migrations.

## Supabase features

- Email magic-link Auth lives at `/login`; successful sign-in redirects to `/dashboard`.
- The dashboard lists only the signed-in user's reports and listens for their new reports over Realtime.
- “Save private PDF” creates a PDF in the private `report-pdfs` bucket and returns a five-minute signed download link.
- To enable the dashboard and PDF export, apply `20261218121155_add_user_reports_private_storage_realtime.sql` after the initial schema migration.
- The leads API invokes `send-report-email`, which sends through Postmark. Add `POSTMARK_SERVER_TOKEN` and `POSTMARK_FROM_EMAIL` as Supabase Edge Function secrets; configure `APP_URL` there to the public app origin. Postmark must have a verified sender. Keep these secrets out of `.env.local` and source control.
- Deploy the function with `npx supabase functions deploy send-report-email --project-ref pujmovaawyltvrqilfuu` only after approving the hosted change. Auth magic links also require the deployed app callback URL to be allow-listed in Supabase Auth settings.

## Decisions

1. **Next.js App Router:** server routes keep AI and keys off the client while providing public report metadata.
2. **Deterministic cost engine:** AI only extracts input; every dollar and recommendation is calculated locally.
3. **Zod boundaries:** all AI output is schema-checked before it reaches the form or report.
4. **Supabase for durable capture:** local report previews can run without a database; durable reports and email capture require configured Supabase credentials.
5. **Public reports without PII:** public routes receive only workload and savings data, never email or company fields.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```
