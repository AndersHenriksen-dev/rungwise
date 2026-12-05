Excessive agency is when an AI system can do more than its task needs, so that a wrong or manipulated output turns into a harmful action. OWASP's 2025 list ranked it sixth; in the 2026 edition it rose to third, the biggest jump among the top risks, because so many systems now act through tools. The fix is old security thinking applied to a new kind of user: least privilege.

## Three root causes

OWASP splits excessive agency into three causes. Each has its own fix.

| Cause | Example | Fix |
|---|---|---|
| Excessive functionality | A summariser has a plugin that can also send and delete email | Give only the tools the task needs; remove unused ones |
| Excessive permissions | A reporting agent connects to the database with a write account | Use a read-only account scoped to the tables it needs |
| Excessive autonomy | An agent closes customer accounts with no one checking | Require approval for high-impact or irreversible actions |

The three often appear together. A broad tool, run with a broad account, with no one watching, is how a small mistake becomes an incident.

## Design rules

- **Narrow tools beat general ones.** A tool called "get invoice by number" is safer than "run any SQL query". A general shell or SQL tool gives the model every action the account can take.
- **Act as the user, not as the system.** When an agent works for a customer, it should use that customer's rights. A shared service account with access to every customer lets one manipulated conversation reach everyone's data.
- **Enforce limits outside the model.** "Never refund more than 2,000 kr" in a prompt is a request. The same limit in the refund tool's code is a control.
- **Match approval to consequence.** The permission and approval lesson in the agents area covers how to sort actions by reversibility and reach; apply that sorting to every tool before launch.

```visual
type: flow
caption: "Limits enforced in code hold even when the model is fooled."
nodes:
  - { id: llm, label: Agent decides, kind: llm }
  - { id: tool, label: Narrow tool, kind: tool }
  - { id: lim, label: Limit in code, kind: gate }
  - { id: sys, label: Core system, kind: end }
edges:
  - { from: llm, to: tool }
  - { from: tool, to: lim }
  - { from: lim, to: sys }
```

## Count the blast radius

For each tool, ask: if the model called this with the worst possible arguments, what is the most it could do? A read on one customer's file has a small blast radius. A delete on a shared table, or a transfer with no limit, has a large one. Ranking tools this way shows where approval and code limits matter most.

## Summary

- Excessive agency: the system can do more than its task needs; OWASP 2026 ranks it third.
- Three causes: too many tools, too broad permissions, too much autonomy.
- Use narrow tools, act with the user's own rights, and put limits in code, not in the prompt.
- Rank each tool by its worst-case blast radius and put approval where it is largest.
