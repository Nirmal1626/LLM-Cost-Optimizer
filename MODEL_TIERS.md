# Model Quality Tiers

Tier 1 = must stay frontier; Tier 2 = good-enough production quality; Tier 3 = cheapest practical tier.

Placements are task-agnostic starting judgments, not proof that every model passes every workload. Evidence should be re-run against the user's real prompts.

## Placement table

| Models | Tier | Public evidence |
|---|---:|---|
| GPT-4.1, Claude Opus 4.1, Gemini 2.5 Pro, Mistral Large 2, DeepSeek-R1 | 1 | GPT-4.1 evaluation: https://openai.com/index/gpt-4-1/ ; Claude Sonnet/Opus docs: https://www.anthropic.com/news/claude-4 ; Gemini docs: https://ai.google.dev/gemini-api/docs/models ; Mistral docs: https://mistral.ai/news/mistral-large-2407 ; DeepSeek R1: https://github.com/deepseek-ai/DeepSeek-R1 |
| GPT-4.1 mini, Claude Sonnet 4, Gemini 2.5 Flash, Mistral Medium, DeepSeek-V3, Llama 3.3 70B | 2 | Provider model pages and comparable benchmarks: https://openai.com/index/gpt-4-1/ ; https://www.anthropic.com/news/claude-4 ; https://ai.google.dev/gemini-api/docs/models ; https://mistral.ai/news ; https://huggingface.co/deepseek-ai/DeepSeek-V3 ; https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct |
| GPT-4.1 nano, Claude Haiku 3.5, Gemini Flash-Lite, Mistral Small, Llama 3.1 8B | 3 | Provider small-model pages: https://openai.com/index/gpt-4-1/ ; https://www.anthropic.com/news/3-5-models-and-updates ; https://ai.google.dev/gemini-api/docs/models ; https://docs.mistral.ai/getting-started/models/models_overview/ ; https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct |

Judgment is conservative: code generation and agentic work are generally not downgraded for a "cheapest that works" setting unless real spot checks are run. Chat and classification/extraction are most suitable for routing. Summarisation, RAG, and code are excluded from the routing heuristic unless the line itself is chat or classification.
