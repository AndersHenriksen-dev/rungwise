A model has no memory between calls. Everything an agent "remembers" is text that something put back into its
context. Memory across sessions is therefore a storage design question: what gets written, where, by whom, when it is
read back, and when it is thrown away. Get it wrong and the agent forgets what matters, or worse, remembers what it
should not.

## Kinds of memory

It helps to separate four things that all get called memory:

| Kind | What it holds | Example |
|---|---|---|
| Working | the current context window | this session's messages and tool results |
| Episodic | what happened | a progress log: done, in progress, next |
| Semantic | facts learned | "the customer prefers email; invoices go to finance@" |
| Procedural | how to do things | project instructions, skills, checklists |

The context engineering lesson covered working memory. This lesson is about the other three, which live outside the
window and survive the session.

## A memory tool

Anthropic's memory tool is the simplest concrete design: a directory of files the model can view, create, edit with
string replacement or inserts, rename and delete. With it enabled, Claude checks the memory directory before starting
a task and writes what it learns as it works.

```visual
type: flow
caption: "Memory is files outside the window, read at the start and updated during and at the end of a session."
nodes:
  - { id: start, label: New session, kind: data }
  - { id: read, label: Read memory, kind: tool }
  - { id: work, label: Agent work, kind: llm }
  - { id: write, label: Update memory, kind: tool }
  - { id: store, label: Memory files, kind: data }
edges:
  - { from: start, to: read }
  - { from: store, to: read }
  - { from: read, to: work }
  - { from: work, to: write }
  - { from: write, to: store }
```

The tool is client-side: the model only requests operations, and your application runs them against storage you
control (as of 2026-12-04). That puts every safeguard in your code.

## The multisession pattern

For long projects the docs recommend setting memory up on purpose rather than letting it accrete:

1. An initialiser session creates a progress log, a feature checklist and a pointer to any setup script.
2. Every later session starts by reading them, so it resumes without re-exploring.
3. Before ending, each session updates the log with what was done and what is next.

The key rule: mark a feature done only after end-to-end verification, not when the code is written. A memory that says
"done" for something broken is worse than no memory, because the next session trusts it.

## What to write, and when to forget

Memory is only useful if the next reader can trust it. Practical rules:

- **Write conclusions, not transcripts.** "VAT bug: Danish locale dates; fixed in vat.ts, test added" beats 40 lines of logs.
- **Date and source every fact.** "Customer prefers email (customer said so, 2026-11-03)" can be weighed; a bare claim cannot.
- **Update, do not append forever.** A fact that changed should be edited, not contradicted three entries later.
- **Expire.** The docs suggest deleting files that have not been used for a long time, capping file sizes, and paging long files instead of returning them whole.

Memory also costs tokens: everything read at the start of a session is input on every turn of that session. A 6,000-token
memory read into a 30-turn session costs 180,000 input tokens before caching. Keep an index file small and load
details on demand.

## Security: memory outlives the attack

Three risks are specific to memory:

- **Path traversal.** A path such as /memories/../../secrets.env can escape the directory. The docs require validating every path in every command: resolve it to its canonical form and check it stays inside the memory root.
- **Sensitive data.** Claude usually refuses to write sensitive information to memory, but for a guarantee the docs say to strip it in your handler before writing. Personal data in memory is also personal data under retention rules.
- **Memory poisoning.** An instruction smuggled in through a web page or email, if written to memory, comes back in every future session as if it were trusted. A prompt injection that would have died with the session now persists. Treat memory written from untrusted input as untrusted, record where each entry came from, and review what an agent writes before it becomes procedural memory.

## Retrieval: files or search

A few files the agent browses work well up to dozens of entries, and the agent can see what exists. Past that, an
index with search, by keyword or embedding, keeps the read small. Either way, the agent should be able to tell what
it does not remember: a memory system that silently returns nothing looks the same as a user with no history.

## Summary

- Memory is text put back into context; design what is written, read and deleted.
- Separate episodic logs, semantic facts and procedural instructions from the working window.
- A client-side memory tool puts every safeguard in your handler.
- Write dated conclusions with sources, update instead of appending, expire what is unused.
- Guard against path traversal, sensitive data and memory poisoning, which persists across sessions.
