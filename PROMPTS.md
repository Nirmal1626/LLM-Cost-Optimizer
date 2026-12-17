# Plain-English Intake Prompt

## System prompt

Extract LLM workload lines. Return only JSON matching this shape:

```json
{"lines":[{"provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq","model":"catalog model id","requests":number,"inputTokens":number,"outputTokens":number,"task":"chat|classification/extraction|summarisation|code generation|RAG/Q&A|agentic/multi-step","quality":"frontier|good enough|cheapest","repeatedPrefixShare":number,"batchShare":number,"inferred":["field names inferred"]}]}
```

The request prompt is the user's text, limited to 1,500 characters.

## Why this shape

This prompt restricts output to one JSON object and enumerated values. The system prompt separately documents inference fields, while Zod performs the authoritative runtime validation. The model receives no pricing data, so it cannot alter deterministic savings.

## Failure handling

- Missing key: clear manual-form fallback.
- Timeout: 12-second abort.
- Invalid JSON or schema: clear fallback.
- IP limit: 10 calls/minute.
- Daily cap: 40 calls/day.

## Prompt evolution

An early version asked for a free-form task name and the model returned inconsistent spellings such as "summarization." The final prompt enumerates exact values and names only known catalog IDs. It also added `inferred` and explicit numeric ranges. Example early failure: "nightly job tags 200k tickets" was missing input/output token estimates; the final fallback leaves them untrusted and asks the user to review rather than inventing exact values.
