# Automated Tests

Run all tests:

```bash
npm test
```

Minimum eight tests are implemented in `src/lib/cost-engine.test.ts`.

| File | Coverage | Run |
|---|---|---|
| `src/lib/cost-engine.test.ts` | Published input/output cost calculation | `npx vitest run src/lib/cost-engine.test.ts` |
| `src/lib/cost-engine.test.ts` | Good-enough quality tier filtering | same |
| `src/lib/cost-engine.test.ts` | Frontier quality tier filtering | same |
| `src/lib/cost-engine.test.ts` | No cache savings when repeated prefix is zero | same |
| `src/lib/cost-engine.test.ts` | Batch lever on eligible share | same |
| `src/lib/cost-engine.test.ts` | Routing lever on easy traffic | same |
| `src/lib/cost-engine.test.ts` | Lever sequencing and non-double-counting | same |
| `src/lib/cost-engine.test.ts` | Annual savings equals 12 monthly months | same |
| `src/lib/cost-engine.test.ts` | Valid LLM JSON shape accepted | same |
| `src/lib/cost-engine.test.ts` | Negative volume and invalid task rejected | same |
| `src/lib/cost-engine.test.ts` | More than 12 extracted lines rejected | same |
