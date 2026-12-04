Tool calling is the contract every agent pattern is built on. The model never runs anything. It returns a structured
request; your code decides whether and how to run it, and sends back a result. Most agent bugs are breaches of this
contract: a result in the wrong place, an error the model never sees, or a tool it cannot tell apart from another.

## One round trip

You send tool definitions with the request. Each has a name, a description and an input schema in JSON Schema. When the
model wants a tool, the response stops with the stop reason "tool_use" and contains one or more tool use blocks, each
with an id, the tool's name and its input.

Your code runs the tool and replies with a user message holding a tool result block for each call. Three rules are
strict (as of 2026-12-04):

- The results must come in the very next message; nothing may sit between the call and its result.
- Each result names the call it answers by its id.
- In that message, every tool result comes before any text.

```visual
type: flow
caption: The model asks; your code runs the tool and answers; the loop ends when the model answers without a call.
nodes:
  - { id: req, label: Request, kind: data }
  - { id: model, label: Model, kind: llm }
  - { id: stop, label: "Tool use?", kind: gate }
  - { id: run, label: Your code, kind: tool }
  - { id: done, label: Answer, kind: end }
edges:
  - { from: req, to: model }
  - { from: model, to: stop }
  - { from: stop, to: run, label: yes }
  - { from: run, to: model, label: result }
  - { from: stop, to: done, label: no }
```

## Errors are results too

When a tool fails or the call is invalid, send a result with the error flag set and a message the model can act on:
"No customer with id 4471; ids are 4 digits and start with 1 to 3" beats a stack trace. The model may then call again
with a fixed input, so cap retries in your loop. Throwing an exception in your own code instead leaves the model with
no idea what happened, and the history with a call that has no result, which the API rejects.

## Parallel calls

By default the model may return several tool calls in one turn. The API does not prescribe how you run them: run
independent, read-only calls concurrently, and run calls with side effects or shared state in order. Either way, return
one result per call, all together in the next user message. If an early write fails, answer the dependent calls with
an error result such as "Not executed: the preceding write failed" rather than running them.

The tool choice setting controls whether a tool is used at all: auto (the default) lets the model decide, any forces
some tool, a named tool forces that one, and none forbids tools. A separate flag turns parallel calls off.

## Where the code runs

Client tools, the ones you define, run in your application. Server tools such as web search run on the provider's
infrastructure and their results arrive in the same response, with no round trip through your code. The contract above
is for client tools; a server tool's errors come back inside its own result block.

## What tools cost

Tools are paid for in tokens on every call that carries them:

- the definitions: names, descriptions and schemas, resent each turn;
- a hidden system prompt the API adds when tools are present, 286 tokens on Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 with tool choice auto (as of 2026-12-04);
- every tool use and tool result block, which then stays in the history.

A library of 40 tools at 250 tokens each is 10,000 tokens on every call before the user says anything. Over a 30-turn
run that is 300,000 input tokens just for definitions. Tool results are often worse: a search that returns 8,000 tokens
is carried in every later turn. Shaping results, returning ids and summaries instead of whole records, is a cost
decision as much as a quality one.

## The description is the interface

Anthropic's docs call detailed descriptions "by far the most important factor" in tool performance. The model chooses
between tools by reading their descriptions, so a description should say what the tool does, when to use it and when
not to, what each parameter means, and what the tool does not return. Two tools whose descriptions overlap will be
confused, however good the model. The same docs recommend consolidating related operations into fewer tools with an
action parameter, and namespacing names by service, such as github_list_prs, once a library spans several systems.

## Tool results are untrusted input

A tool result often carries text you do not control: a web page, an email, a file a user uploaded. Text in it may try to
redirect the model, which is indirect prompt injection. The model sees results as data in a user turn, but nothing makes
it immune. Keep untrusted content clearly marked as data, and never let a tool result on its own trigger an action with
side effects. The lesson on approval points returns to this.

## Summary

- The model requests; your code executes and replies with results matched by id, in the next message, before any text.
- Report failures as error results the model can act on, and cap retries.
- Run independent parallel calls concurrently and dependent ones in order; return all results together.
- Definitions, a hidden tool prompt and every result are paid for on every later call.
- Descriptions decide tool selection; tool results are untrusted input.
