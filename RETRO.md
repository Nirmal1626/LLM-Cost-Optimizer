# Retrospective

## 1. Hardest bug

The first build failure had no runtime symptom: TypeScript reported duplicate `current` fields in the cost-engine result and JSX parsing also failed around nested arrows. I suspected Turbopack or React parser issues, then corrected the content-type object syntax and isolated the source line. The duplicate appeared because one object literal tried to store both the model and baseline cost as `current`. I changed the field to a number explicitly and returned the model separately. The nested remove-button arrow was also ambiguous in JSX, so I wrapped it in an explicit block. A production build plus focused tests confirmed the fix. This showed that integration and parser evidence matters more than a passing editor diagnostic.

## 2. Decision reversed

I initially considered a database-independent report generated entirely in browser state. I reversed that after recognizing that public URLs and lead capture need durable server-side records. The application now includes Supabase REST adapters and memory fallback. Public report retrieval remains simple, but PII is separated from report records. The tradeoff is a less perfectly durable local demo, but it is honest and operational when environment variables are configured.

## 3. Prompt evolution

The initial intake prompt used broad task names and did not constrain model IDs or numeric fields. It broke on descriptions with words such as "nightly summarization," "tagging tickets," and "support chat." The model either chose inconsistent enum spellings or omitted token estimates. I changed it to an exact JSON shape, enumerated provider/model/task/quality values, requested numeric ranges, and required an `inferred` field list. Zod now rejects bad output rather than letting it reach the form. The fallback remains usable when the key is absent or the AI call fails.

## 4. AI coding tools

I used Copilot coding agents for scaffold setup, implementation, test drafting, build debugging, and document structure. I did not trust them with pricing accuracy, interview claims, or cost-engine correctness. I verified official pricing links and tests myself and kept the engine independent of AI output. One model draft generated a high-level engine with independent lever estimates that could double-count savings; I caught this through a non-double-counting test and rewrote the implementation as a sequential baseline. I also caught an incorrect tier assertion and a duplicate object property during build verification.

## 5. Self-ratings

- **Discipline: 7/10** — The build log is candid and the work is spread across six dates, but external interviews and deployment remain unfinished.
- **Code quality: 8/10** — The engine and API boundaries are typed and tests pass; more integration coverage and persistence tests would improve it.
- **Design sense: 8/10** — The visual hierarchy is clear and mobile-oriented, though final screenshots and live-device checks are pending.
- **Problem-solving: 8/10** — It handles AI failures and lever sequencing, and build failures were traced to concrete causes.
- **Product thinking: 8/10** — The public URL, PII separation, honest threshold messaging, and Meterline lead flow match the brief; real customer evidence is still required.
