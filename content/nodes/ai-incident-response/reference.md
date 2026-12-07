## Switches, ready before launch

- Kill switch or non-AI fallback
- Per-tool switches
- Key rotation
- Quarantine of suspect content

## Logs

Full inputs, every tool call with arguments and result, model and prompt versions, user and session identifiers.

## Clocks

| Law | Deadline |
|---|---|
| DORA, major incident | 4 hours from classification, at most 24 hours from awareness |
| GDPR, personal data breach | 72 hours from awareness |
| AI Act, high-risk serious incident | Provider reports; deployer informs provider first, immediately |

Classify once against all three. Then fix the path, add a regression test, re-enable step by step.
