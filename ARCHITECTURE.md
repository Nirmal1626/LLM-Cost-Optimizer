# Architecture

```mermaid
flowchart LR
  U[Visitor] --> UI[Next.js workload UI]
  UI -->|plain text| I[/POST /api/intake/]
  I --> P[OpenAI compatible server call]
  P --> Z[Zod schema validation]
  Z -->|valid| UI
  Z -->|failure| UI
  UI --> E[Deterministic cost engine]
  E --> R[Results]
  R -->|save| API[/POST /api/reports/]
  API --> DB[(Supabase)]
  R -->|email| L[/POST /api/leads/]
  L --> DB
  L --> Email[Resend]
  R --> OG[/api/og/:id]
```

Next.js was selected because it combines an interactive React TypeScript client, server API routes, route metadata, and image generation in one deployable app. Tailwind provides a small, consistent visual system.

Plain-English input is bounded to 1,500 characters, sent only to a server route, and converted to JSON with a 12-second timeout. The route validates Zod output and falls back to the manual form on provider, timeout, or schema failure. AI is not allowed to calculate prices or perform recommendations.

When Supabase and Postmark environment variables are configured, report capture persists a lead and report reference in Supabase, then sends a transactional report link through Postmark. The UI requires explicit report-email consent. Without configuration, the API returns an explicit configuration error; it does not claim that an email was sent or a lead was persisted. In local development, reports can temporarily fall back to process memory, but they are not durable. Lead submissions are limited to 10 persisted submissions per IP per 10 minutes; configuration and storage failures do not consume that limit. The in-memory limit is per server process and should be replaced with shared storage for multi-instance production deployments.

Cost engine latency is effectively local and bounded by in-memory sorting. The only external latency is optional AI extraction. Intake is limited to 10 calls per IP per minute and 40 calls per day in this implementation. A provider spend cap must be configured separately by the account owner; the documented in-app cap is 40 calls/day, with GPT-4.1 mini output conservatively estimated to remain under $5/day. With max 700 completion tokens and short prompts, 40 calls have an upper estimate far below $5 at the listed mini price, though provider prices and prompt length should be monitored.

At 10,000 reports/day, replace process memory with Supabase or Postgres, add a CDN cache for public reports and OG images, move rate limiting to Redis/Upstash, queue email delivery, add report TTL and retention controls, and measure AI extraction cost by route. Move report IDs to short collision-resistant keys and add database indexes for lookups.
