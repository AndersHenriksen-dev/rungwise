| Level | Behaviour |
|---|---|
| low | thinks least, skips thinking on simple tasks |
| medium | moderate thinking, may skip simple queries |
| high | thinks on most requests that benefit |
| xhigh | more readily and deeper than high |
| max | no constraint on thinking length |

## Defaults and limits

- Default is high on most models, medium on Claude Opus 5.5 and Claude Haiku 5.5.
- Thinking is billed as output, in full.
- Effort is guidance, not a cap. The hard limit is max_tokens.

## Starting points

- Hard, long-running agentic or coding work: high, xhigh where an eval shows the gain.
- Well-specified multistep tool use: medium.
- Chat and latency-sensitive paths: medium or low.
- Simple subagents, classification, extraction: low.

## Rules

- Lower effort, not a prompt, to buy less thinking.
- Keep effort fixed within a conversation.
- Return thinking blocks unmodified with tool results.
- Sweep effort on your own evals for each new model.
