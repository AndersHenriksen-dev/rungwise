Prompt engineering asks what to write. Context engineering asks, at every turn of an agent, what should be in the
window at all. Anthropic's post on the topic frames context as a finite resource with diminishing returns, and the
reason is not only cost. Past a point, more context makes the model worse.

## Context rot and the attention budget

Long-context tests show that as the number of tokens grows, a model's ability to recall what is in its context falls.
The post calls this context rot and says it appears across all models, more gently in some. It ties the effect to
architecture: every token attends to every other, which is $n^2$ pairwise relationships for $n$ tokens, and models are
trained mostly on shorter sequences. The result is a gradient, not a cliff: capable at long lengths, but less precise.

So treat the window as an attention budget. Each token you add spends some of it. The goal is the smallest set of
high-signal tokens that gets the next step right. A 1M-token window raises the ceiling; it does not change that goal.

## The system prompt at the right altitude

The post describes two failure modes for system prompts. One hard-codes brittle if-then logic for every case and breaks
on the first case nobody wrote down. The other gives vague guidance that assumes shared context the model does not
have. The right altitude sits between: specific enough to guide behaviour, general enough to let the model use
judgement. Organise it in clear sections, and start minimal, adding instructions only for failures you have observed.

## Just-in-time retrieval

The older pattern retrieves everything that might be relevant before the first call and puts it in the prompt. The
agentic pattern keeps lightweight references, such as file paths, stored queries or links, and lets the agent load data
with tools when it needs it. Claude Code works this way: instead of loading a codebase, it uses search tools such as
glob and grep and reads the files that matter.

Just-in-time retrieval enables progressive disclosure: each step reveals what to look at next, as a file's name, size
or folder hints at its relevance. The cost is speed, since exploring takes turns. Hybrids are common: load a small
amount up front, such as a project's instructions file, and explore for the rest.

## Long-horizon techniques

When a task outgrows any window, three techniques keep it going.

```visual
type: flow
direction: down
caption: Near the limit, older turns become a summary and durable facts move to notes outside the window.
nodes:
  - { id: work, label: Agent turns, kind: llm }
  - { id: limit, label: "Near limit?", kind: gate }
  - { id: compact, label: Compact, kind: llm }
  - { id: notes, label: Notes file, kind: data }
  - { id: fresh, label: Fresh window, kind: data }
edges:
  - { from: work, to: limit }
  - { from: limit, to: work, label: no }
  - { from: limit, to: compact, label: yes }
  - { from: work, to: notes, label: write }
  - { from: compact, to: fresh }
  - { from: notes, to: fresh, label: read }
  - { from: fresh, to: work }
```

**Compaction.** Summarise the conversation as it nears the limit and continue in a fresh window that starts from the
summary. The art is choosing what to keep: architectural decisions, unresolved bugs and open questions stay; raw tool
output goes. The lightest form is clearing old tool results: once a result is deep in the history, the agent rarely
needs the raw text again. The Claude API can compact on the server, either when you ask or when input reaches a token
threshold you set (as of 2026-12-04).

**Structured note-taking.** The agent writes notes to a file or memory store outside the window, such as a to-do list
or progress log, and reads them back later. Notes survive compaction and even new sessions, which the memory lesson
develops.

**Sub-agents.** A sub-agent explores in its own clean window and returns a short summary, so the detail never enters
the lead agent's context. The multi-agent lesson develops this.

The post's guide to choosing: compaction for long back-and-forth conversations, note-taking for iterative work with
clear milestones, sub-agents for research where parallel exploration pays.

## What compaction does to cost

Without compaction, an agent's context grows by $k$ tokens a turn and input grows with $n^2$. With compaction at a
threshold $T$, the context saws between a summary of size $S$ and $T$, so each turn sends at most $T$ tokens and the
total grows roughly linearly.

Take $k = 3{,}000$, $T = 60{,}000$ and $S = 6{,}000$. Each cycle covers 18 turns, and the average turn sends about 33,000 tokens:

$$\frac{60{,}000 - 6{,}000}{3{,}000} = 18 \quad \frac{6{,}000 + 60{,}000}{2} = 33{,}000$$

Over 100 turns that is about 3.3 million input tokens, against $3{,}000 \times 100 \times 101 \div 2 = 15.15$ million without compaction. The price is the
summary calls and any detail the summary lost.

## Thinking in the window

On current Claude models the API keeps earlier thinking blocks in the history by default, where they count toward the
window like other input. A long-thinking agent therefore fills its window faster than its visible transcript suggests,
which is one more reason to watch the input token count, not the conversation length.

## Summary

- More context is not free and not always better: recall falls as the window fills.
- Write the system prompt at the right altitude: specific guidance, not brittle rules or vague hopes.
- Load data just in time through tools, keeping references rather than contents.
- For long tasks: compaction, notes outside the window, or sub-agents with clean windows.
- Compaction turns quadratic input growth into roughly linear growth, at the price of what the summary drops.
