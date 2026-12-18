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
| `APP_URL` | Public origin used for report and Open Graph links |
| `SUPABASE_URL` | Optional Supabase project URL for real persistence |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional server-only Supabase key |
| `POSTMARK_SERVER_TOKEN` | Postmark server API token |
| `POSTMARK_FROM_EMAIL` | Verified Postmark sender address |

No secret should be placed in `NEXT_PUBLIC_*` variables.

## Decisions

1. **Next.js App Router:** server routes keep AI and keys off the client while providing public report metadata.
2. **Deterministic cost engine:** AI only extracts input; every dollar and recommendation is calculated locally.
3. **Zod boundaries:** all AI output is schema-checked before it reaches the form or report.
4. **Optional Supabase:** a real persistence adapter is included without making local demo use require a database.
5. **Public reports without PII:** public routes receive only workload and savings data, never email or company fields.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```
