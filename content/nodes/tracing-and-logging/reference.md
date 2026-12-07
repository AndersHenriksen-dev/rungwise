| Attribute | Why |
|---|---|
| Model requested and model that responded | Which model produced the answer |
| Configuration version | Links to prompt and settings version |
| Input and output tokens, cache reads | Cost and rate limit analysis |
| Latency, including time to first token | Performance and SLOs |
| Finish reason | Spots answers cut off by the token limit |
| Provider request ID | Needed by support to investigate |
| Error type | Retries, fallbacks, outages |

## Content

- Prompts and answers often hold personal data.
- Record metadata always. Record content only as an explicit opt-in.
- For content: access control, a retention limit and masking of fields such as CPR numbers.

## Uses

- Debugging: replay one conversation.
- Quality: sample traces for grading.
- Cost: sum tokens by feature, user group and version.
- Incidents: size the blast radius from tool-call spans.
