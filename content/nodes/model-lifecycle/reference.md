## Anthropic model states

| State | Meaning |
|---|---|
| Active | Fully supported and recommended |
| Legacy | No longer updated, may be deprecated later |
| Deprecated | Works, not recommended; replacement and retirement date announced |
| Retired | Unavailable; requests fail with 404 |

Public models get at least 60 days' notice. Partner platforms may set their own dates.

## Migration steps

1. Run the regression suite and eval set on the new model.
2. Compare quality, latency and cost per task.
3. Adjust prompts where behaviour differs.
4. Roll out gradually, keeping the old model for rollback until retirement.

## Habits

- Pin the exact model in configuration and in your inventory.
- Export usage by API key and model to find forgotten uses.
- Evaluate each new model at launch, not at deprecation.
