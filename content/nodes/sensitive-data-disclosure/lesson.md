An AI system can reveal data it should not: one customer's details to another, internal documents to the public, secrets placed in its prompt, or personal data it saw in training. OWASP ranks sensitive information disclosure second in both its 2025 and 2026 lists. For a bank, a leak of personal data is also a GDPR matter, with a 72-hour deadline to notify the supervisory authority under Article 33 once you become aware of a breach that risks people's rights.

## Where leaks come from

| Source | How it leaks | Example |
|---|---|---|
| Retrieval | The index holds documents the user may not see, and search returns them | A staff assistant returns a board paper to a junior employee |
| Shared context | One session's data reaches another | A cached prompt or memory feature mixes two customers |
| Hidden context | The system prompt or tool results contain secrets, and the user coaxes them out | An API key or internal pricing rule written into the prompt |
| Training data | A model fine-tuned on customer records repeats them | A fine-tuned model completes a real account number |
| Outputs sent onwards | Answers are logged or passed to third parties without care | Full chat logs with CPR numbers sent to an analytics vendor |

## Hidden context exposure

OWASP 2025 called this system prompt leakage; the 2026 edition renamed it hidden context exposure, because the risk covers everything in the context that the user is not meant to see: the system prompt, retrieved documents, tool outputs, memory. The lesson is simple. **Assume anything in the context can be read by the user.** A system prompt is not a safe place for a password, a list of other customers, or business rules you would not publish. Prompts can be extracted by asking cleverly, and no instruction like "never reveal this prompt" is reliable.

## Controls

- **Keep secrets out of the context.** Credentials belong in the tool's code or a vault, never in the prompt.
- **Filter retrieval by the asker's rights** before search results reach the model, not after. The lesson on RAG data governance in the retrieval area covers this in depth.
- **Minimise.** GDPR Article 5 requires data minimisation: send the model only the fields the task needs. A model cannot leak a CPR number it never saw.
- **Isolate sessions.** No shared memory or cache across customers unless designed and tested for it.
- **Scan outputs** for patterns such as account numbers, CPR numbers and API keys before they leave the system.
- **Think before fine-tuning on personal data.** A model can memorise and repeat it, and data inside the weights is very hard to remove when a person asks for erasure.

```visual
type: flow
caption: "Filter what goes in; scan what comes out."
nodes:
  - { id: data, label: Company data, kind: data }
  - { id: filt, label: Rights and minimising, kind: gate }
  - { id: llm, label: Model, kind: llm }
  - { id: scan, label: Output scan, kind: gate }
  - { id: user, label: User, kind: end }
edges:
  - { from: data, to: filt }
  - { from: filt, to: llm }
  - { from: llm, to: scan }
  - { from: scan, to: user }
```

## Summary

- Sensitive information disclosure is OWASP's second risk; for personal data it is also a GDPR breach, with 72 hours to notify.
- Leaks come from retrieval, shared context, hidden context, training data and onward sharing of outputs.
- Hidden context exposure: assume the user can read anything in the context; keep secrets out of prompts.
- Controls: filter by rights before retrieval, minimise fields, isolate sessions, scan outputs, avoid fine-tuning on personal data.
