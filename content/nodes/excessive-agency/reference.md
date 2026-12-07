| Cause | Fix |
|---|---|
| Excessive functionality | Give only the tools the task needs |
| Excessive permissions | Read-only account scoped to needed tables |
| Excessive autonomy | Approval for high-impact or irreversible actions |

## Rules

- Prefer narrow tools over a general shell or SQL tool.
- Act with the user's rights, not a shared service account.
- Put limits in the tool's code, not the prompt.

## Blast radius

For each tool ask: with the worst possible arguments, what is the most it could do? Put approval and code limits where the answer is largest.
