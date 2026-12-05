A tool for an agent is not an API wrapper. It is an interface for a reader with a limited context window, no memory
between calls except what you send back, and a habit of believing what it reads. Anthropic's guide calls this the
agent-computer interface and says its team spent more time optimising tools than the overall prompt when building a
coding agent. This lesson is about why.

## Different affordances

Ordinary software can page through a million records for free. An agent pays for every token it reads, and every token
it reads stays in its history. So the right tool is often not the one that mirrors your API.

The engineering post on writing tools gives the canonical example: an address book. A list contacts tool that returns
everything makes the agent read the whole book token by token to find one person. A search contacts tool returns the
three that match. The same reasoning gives:

- a search logs tool that returns matching lines with some context, instead of read logs;
- a schedule event tool that finds a free slot and books it, instead of list users, list events and create event;
- a get customer context tool that gathers a customer's recent, relevant records in one call, instead of three lookups.

Each consolidation removes intermediate outputs the agent would otherwise read and carry. Build a few tools for the
workflows that matter, measured against real tasks, and grow from there.

```visual
type: flow
caption: One task-shaped tool does the lookups in code and returns only what the agent needs.
nodes:
  - { id: agent, label: Agent, kind: llm }
  - { id: tool, label: Schedule event, kind: tool }
  - { id: users, label: Users API, kind: data }
  - { id: cal, label: Calendar API, kind: data }
  - { id: out, label: Booked slot, kind: end }
edges:
  - { from: agent, to: tool }
  - { from: tool, to: users }
  - { from: tool, to: cal }
  - { from: users, to: out }
  - { from: cal, to: out }
  - { from: out, to: agent, label: short result }
```

## Names and boundaries

An agent may see dozens of servers and hundreds of tools, some written by others. Overlapping or vague tools get
confused. Namespacing by service, such as asana search against jira search, draws the boundaries; each tool should
have one clear purpose that a person would recognise as a step in the task.

## Return high-signal results

What a tool returns is what the next step reasons over:

- **Meaningful identifiers.** The post reports that agents handle natural-language names far better than cryptic ids, and that resolving UUIDs to readable names, or even to small integer ids, cut mistakes. Return the UUID too only when a later tool call needs it.
- **A detail switch.** A response format parameter with concise and detailed options lets the agent ask for ids only when it needs them. In the post's example the detailed response was 206 tokens and the concise one 72.
- **Bounded size.** Paginate, filter or truncate anything that can grow, with sensible defaults, and say when a result was cut and how to get more. Claude Code caps tool responses at 25,000 tokens by default.
- **Errors that teach.** "Invalid date" helps less than "dates must be YYYY-MM-DD; got 05/12/2026".

## Make mistakes impossible

The guide borrows the term poka-yoke: change the tool so the wrong use cannot happen. Its example is a file tool that
the model kept misusing with relative paths after it had changed directory. Requiring absolute paths fixed it
completely. Typed enums instead of free strings, required fields instead of optional ones, and server-side checks of
preconditions do the same job.

The descriptions still matter as much as in the tool calling lesson: what the tool does, when to use it, what it does
not return, and what each parameter means, written as you would for a new colleague.

## Evaluate tools with agents

You cannot judge a tool by reading it. The post's method:

1. Write realistic tasks from real workflows, each with a verifiable outcome.
2. Run each in a simple agent loop with your tools, asking the agent for its reasoning and feedback as well as the answer.
3. Track accuracy, plus tool calls, tokens, run time and tool errors per task.
4. Read transcripts: many redundant calls suggest pagination is wrong; many parameter errors suggest the description is.
5. Improve the tools, and confirm on held-out tasks so you do not overfit.

Tool metrics are leading indicators. A change that drops average tool calls per task from 14 to 9 at the same accuracy
often cuts cost by about as much or more, since every call and its result are carried in later turns.

## Summary

- Design tools for an agent's limited context, not to mirror your API: search beats list, one task-shaped tool beats three lookups.
- Namespace by service and give each tool one clear purpose.
- Return meaningful names, offer concise and detailed formats, bound result size, and write errors that say how to fix them.
- Change the interface so mistakes cannot happen, such as requiring absolute paths.
- Evaluate tools on realistic tasks with agents, and read the transcripts.
