Once a system has more than one agent, every boundary between them is a place where context is chosen, cut and
passed on. Two shapes cover most designs. A subagent is called like a tool: it does a job in its own window and returns
a report to its caller, who stays in charge. A handoff passes control: a triage agent gives the conversation to a
billing agent, and the billing agent now owns it. The engineering is in what crosses each boundary.

## Subagents: isolation by design

The Claude Agent SDK lists three reasons to use subagents: context isolation, parallel runs, and specialised
instructions and tool restrictions. Isolation is the main one. A subagent's window starts fresh: it receives its own
system prompt, the task string from its caller, project instructions and its tool definitions. It does not receive
the caller's conversation history, tool results or system prompt (as of 2026-12-04).

```visual
type: flow
caption: Only the task string goes in and only the final report comes out; the detail stays in the subagent.
nodes:
  - { id: main, label: Main agent, kind: llm }
  - { id: brief, label: Task string, kind: data }
  - { id: sub, label: Subagent, kind: llm }
  - { id: tools, label: Its tools, kind: tool }
  - { id: report, label: Final report, kind: data }
edges:
  - { from: main, to: brief }
  - { from: brief, to: sub }
  - { from: sub, to: tools }
  - { from: tools, to: sub }
  - { from: sub, to: report }
  - { from: report, to: main }
```

That cuts both ways. The 40 tool calls the subagent made never enter the main window, which is the point. But anything
the subagent needs and the task string omits is simply unknown to it: a file path, an error message, a decision taken
an hour ago. The SDK's own guidance is to put those in the task string directly. Coming back, only the final report
returns, and the caller may summarise it further.

## Handoffs: moving ownership

In a handoff, the receiving agent continues the work with the user or the process, and the sender steps out. The
design questions are about the payload:

- **Full history or a summary?** Full history preserves everything and costs the receiver the whole window from its first turn. A structured summary (customer, problem, what was tried, open question) is cheaper and clearer, but anything left out is lost.
- **Whose state is it?** Exactly one agent should own each piece of state at a time. Two agents that both believe they own the refund will both act on it.
- **Can it come back?** A handoff that can bounce (billing sends it to tech, tech sends it to billing) needs a hop limit and a human fallback, or it becomes a loop between agents.

## Least privilege per agent

Splitting agents is also a security tool. A subagent can be restricted to specific tools: a reviewer that only reads
and searches cannot modify anything, whatever its input says. Give each agent the smallest tool set its job needs. The
agent that reads untrusted documents should not be the agent that can send email; if the two must cooperate, the
boundary between them is where to check what crosses.

## Emergent behaviour

Anthropic's research post notes that multi-agent systems show behaviours nobody programmed: a small change to the lead
can change how subagents behave in ways that are hard to predict. So test the system, not just each agent, and keep
full traces across boundaries, with the task string and report at each hop, so a failure can be followed through.

## The cost of a boundary

Every agent pays for its own prefix: system prompt, tools and task. If $m$ agents each carry a prefix of $p$ tokens
over $t$ turns, prefixes alone cost $m p t$ tokens before any work. With $m = 6$, $p = 8{,}000$ and $t = 15$, that is
720,000 tokens. A handoff that passes the full history of $H$ tokens adds $H$ to every turn of the receiver. Isolation
saves the parent's window; it does not save total tokens. Subagents usually raise the bill and lower the parent's
context, and that is the trade to price.

Depth multiplies everything. Claude Code allows subagents to spawn their own subagents up to a configurable depth,
three layers below the main agent by default; each layer repeats the prefix and adds a hop for context to be lost.

## Choosing

- Use a subagent when a job produces a lot of intermediate output that the caller does not need, or must run with fewer permissions.
- Use a handoff when a different agent should own the rest of the conversation, such as moving from triage to a specialist.
- Use neither when the work is small and the context is shared; one agent with good tools is cheaper.

## Summary

- A subagent is called like a tool and reports back; a handoff transfers ownership.
- A subagent sees only its own prompt, the task string, project instructions and its tools; put everything it needs in the task string.
- Pass structured summaries across handoffs, give each piece of state one owner, and cap hops.
- Restrict each agent's tools; separate agents that read untrusted input from agents that act.
- Boundaries cost tokens: every agent repeats its prefix, and depth multiplies it.
