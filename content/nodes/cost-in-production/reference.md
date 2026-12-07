$$\text{cost per successful task} = \frac{\text{calls per task} \times \text{cost per call}}{\text{success rate}}$$

Example: $6 \times 0.10 / 0.8 = 0.75$ kr.

| Lever | Saves | Trade-off |
|---|---|---|
| Batch processing | 50% of standard prices | Results within 24 hours, most under 1 hour |
| Prompt caching | Repeated input at a fraction of the price | Entries expire after about 5 minutes unused by default |
| Shorter outputs | Output tokens cost more than input | Answers must stay complete |
| Smaller model for easy cases | Cheaper routing | Needs a router and evals of both paths |
| Trim context | Fewer chunks, shorter history | Can lower quality |
| Fewer retries | Fewer repeated calls | Needs error data |

## Rules

- Tag every trace with feature, configuration version and user group.
- Use a workspace per feature with its own spend limit.
- Run the regression suite before and after any cost change.
