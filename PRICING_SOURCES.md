# Pricing Sources

All figures below were checked 2026-12-18. Because provider prices can change, implementation should be rechecked before launch.

## OpenAI
- GPT-4.1: input $2.00 / output $8.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-18
- GPT-4.1 mini: input $0.40 / output $1.60 per 1M; cached input $0.10 — https://openai.com/api/pricing/ — checked 2026-12-18
- GPT-4.1 nano: input $0.10 / output $0.40 per 1M; cached input $0.025 — https://openai.com/api/pricing/ — checked 2026-12-18
- Batch API: 50% of on-demand price — https://platform.openai.com/docs/guides/batch — checked 2026-12-18

## Anthropic
- Claude Opus 4.1: input $15 / output $75 per 1M — https://www.anthropic.com/pricing — checked 2026-12-18
- Claude Sonnet 4: input $3 / output $15 per 1M — https://www.anthropic.com/pricing — checked 2026-12-18
- Claude Haiku 3.5: input $0.80 / output $4 per 1M — https://www.anthropic.com/pricing — checked 2026-12-18
- Prompt caching reads: estimates in catalog use 10% of base input price; official cache pricing differs by model — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-18
- Batch API: 50% — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-18

## Google
- Gemini 2.5 Pro: input $1.25 / output $10 per 1M at <=200K context — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 2.5 Flash: input $0.30 / output $2.50 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 2.5 Flash-Lite: input $0.10 / output $0.40 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Context cache: Flash-Lite $0.01, Flash $0.03, Pro $0.125 per 1M in catalog — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Batch mode: 50% — https://ai.google.dev/gemini-api/docs/batch-api — checked 2026-12-18

## Mistral
- Mistral Large 2 $2 input / $6 output; Medium $0.40 / $2; Small $0.10 / $0.30 — https://mistral.ai/pricing#api-pricing — checked 2026-12-18

## DeepSeek
- DeepSeek-V3: $0.27 input / $1.10 output per 1M cache miss — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek-R1: $0.55 input / $2.19 output per 1M — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Groq
- Llama 3.3 70B: $0.59 input / $0.79 output per 1M — https://groq.com/pricing/ — checked 2026-12-18
- Llama 3.1 8B: $0.05 input / $0.08 output per 1M — https://groq.com/pricing/ — checked 2026-12-18

## Assumptions
- Routing is 20% of chat or classification/extraction traffic on the cheapest tier-3 model, with the remaining 80% retained on the recommendation. This conservative estimate is stated because routing is a workload split, not a guarantee.
- Meterline committed capacity: flat 20% off the post-downgrade, caching, batch, and routing baseline, as explicitly required.
