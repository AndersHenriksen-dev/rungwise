Treat output as untrusted input.

| Output goes to | Attack | Control |
|---|---|---|
| Web page | XSS | Encode for HTML |
| Database | SQL injection | Parameterised queries; read-only account with row limits |
| Shell or code runner | Remote code execution | Sandbox with no network or secrets |
| Markdown with images | Data leak through URL | Allow-listed domains only |
| Email or message | Phishing | Check links and claims before sending |
| File path | Path traversal | Allowed folder only |

Also validate output against a schema: if the next step expects a date and an amount, reject anything else.
