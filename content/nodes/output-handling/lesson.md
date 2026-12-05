Whatever a model writes should be treated like text typed by an unknown user on the internet. If it can be influenced by injected content, then its output is attacker-controlled input to whatever reads it next: a web page, a database, a shell, an email system or another model. OWASP calls the failure to check this improper output handling. It was fifth in the 2025 list and fell to tenth in 2026, as other risks were judged more pressing. Many frameworks now escape common outputs by default, but not all do. It still causes serious incidents when a team builds its own plumbing.

## The classic attacks, through a new door

| Output goes to | Attack | Example |
|---|---|---|
| A web page | Cross-site scripting (XSS) | The model writes a script tag that runs in the staff member's browser |
| A database | SQL injection | A text-to-SQL feature produces a query that drops a table |
| A shell or code runner | Remote code execution | A code assistant's output is run directly on the server |
| Markdown with images | Data leak | An image link to the attacker's site carries chat data in its URL |
| An email or message | Phishing from a trusted sender | The model writes a convincing link to a fake login page |
| A file path | Path traversal | The model asks to read a file outside the allowed folder |

None of these are new. What is new is that a model sits between the attacker and the target, so the usual input checks at the front door never see the attack.

## Controls

- **Encode for the destination.** Escape output before putting it in HTML, the same way you escape user input.
- **Use parameterised queries.** Let the model fill parameters, never write the full SQL string to execute. If text-to-SQL is needed, run it on a read-only account with row limits.
- **Never run generated code outside a sandbox.** A sandbox has no network, no secrets and limited time and memory.
- **Validate against a schema.** If the next step expects a date and an amount, reject anything else.
- **Restrict links and images.** Render only links to allowed domains, or show them as plain text.
- **Apply a content policy to outgoing messages.** Check emails and posts for links and claims before they are sent.

```visual
type: flow
caption: "Model output passes the same checks as any untrusted input."
nodes:
  - { id: llm, label: Model output, kind: llm }
  - { id: val, label: Schema check, kind: gate }
  - { id: enc, label: Encode or sandbox, kind: gate }
  - { id: dest, label: Web page or database, kind: end }
edges:
  - { from: llm, to: val }
  - { from: val, to: enc }
  - { from: enc, to: dest }
```

## Misinformation is also an output problem

OWASP lists misinformation as its own risk, and it rose 2 places in 2026. A fluent, wrong answer that a customer acts on is an output problem too. Grounding answers in sources, showing citations and evaluating accuracy are covered in the evaluation and retrieval areas; from a security view, the point is the same: do not let output reach a consequential step unchecked.

## Summary

- Treat model output as untrusted input to the next system.
- Old attacks, new door: XSS, SQL injection, code execution, data leaks through image links, phishing.
- Controls: encode for the destination, parameterised queries, sandboxes, schema checks, link allow lists, outgoing content checks.
- OWASP moved output handling from fifth to tenth in 2026, but custom plumbing still fails here.
