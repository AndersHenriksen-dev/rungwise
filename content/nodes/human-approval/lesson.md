An agent decides its own next step. Some steps should not be its decision alone: a payment, a deleted table, an email
to a customer, a merge to production. Approval points are where control passes back to a person, and permission rules
decide which steps reach that point. Done well, they make an agent safe to deploy. Done badly, they train people to
click "approve" without reading.

## Decide by consequence, not by tool

Sort actions by two questions: can it be undone, and how far does it reach?

| Action | Reversible? | Reach | Default |
|---|---|---|---|
| Read a file, run a search | yes | none | allow |
| Edit a file in a branch | yes | the branch | allow, review later |
| Send an email, post publicly | no | outside the system | ask |
| Pay, delete production data | no | money, customers | ask, or deny outright |

The same tool can fall in different rows. A shell tool running a test is a read; the same tool running a delete is
not. So rules should match on the action and its arguments, not just the tool name.

## How a permission system decides

The Claude Agent SDK is a good model of the layers. For each tool call it checks, in order (as of 2026-12-04):

1. **Hooks:** code that can deny the call or pass it on.
2. **Deny rules:** a match is denied, whatever comes later.
3. **Ask rules:** a match goes to your approval callback.
4. **Permission mode:** for example, accept edits approves file edits; plan mode keeps the agent from acting.
5. **Allow rules:** a match is approved.
6. **The approval callback:** anything still undecided goes to your code, which can ask a person.

```visual
type: flow
direction: down
caption: "Deny rules win; only calls nothing else decided reach the person. The permission mode step is left out."
nodes:
  - { id: call, label: Tool call, kind: data }
  - { id: deny, label: Deny rules, kind: gate }
  - { id: ask, label: Ask rules, kind: gate }
  - { id: allow, label: Allow rules, kind: gate }
  - { id: human, label: Approver, kind: human }
  - { id: run, label: Run tool, kind: tool }
edges:
  - { from: call, to: deny }
  - { from: deny, to: ask, label: no match }
  - { from: ask, to: human, label: match }
  - { from: ask, to: allow, label: no match }
  - { from: allow, to: run, label: match }
  - { from: allow, to: human, label: no match }
  - { from: human, to: run, label: approved }
```

Two details matter. A hook that returns "allow" does not skip the deny and ask rules, so a hook cannot accidentally
open a hole the rules closed. And in the "don't ask" mode, a call that reaches the callback is denied instead of asked,
which suits a locked-down agent: list exactly what it may do, and refuse everything else.

The MCP spec puts the same principle at the protocol level: hosts must obtain the user's explicit consent before
invoking any tool. Anthropic's agents guide adds the other direction: an agent should pause for human feedback at
checkpoints or when it hits a blocker, not only when a rule stops it.

## What a person should see

An approval is only as good as what is shown. "Agent wants to use bash: approve?" invites a reflex. Show the concrete
action and its arguments, the reason the agent gave, and what will change: the diff, the recipient and the text, the
amount and the account. For irreversible actions, show what cannot be undone.

## Approval fatigue

Every prompt costs attention, and attention runs out. If a reviewer sees 200 requests a day and 199 are routine, the
200th, the dangerous one, gets the same reflexive click. Three remedies:

- **Allow the routine.** Move safe, frequent actions to allow rules, so the prompts that remain are worth reading.
- **Batch.** Approve a plan of ten file edits once, with a diff, rather than ten times.
- **Deny the unacceptable.** Some actions should never be done by the agent at all; a deny rule is cheaper and safer than a prompt nobody reads.

A rough test for whether an action deserves a prompt: is the expected loss from letting it through larger than the
cost of a person's review? If an action goes wrong 1 time in 500 and a wrong one costs 20,000 kr, the expected loss is
40 kr per action; a 30-second review at 600 kr an hour costs 5 kr. Ask. If a wrong one costs 50 kr, the expected loss is
0.10 kr; allow it and audit samples.

## Approvals as a security boundary

Prompt injection makes approvals essential. An agent reading untrusted text can be talked into almost anything;
approval on irreversible actions is the control that still holds when the model is fooled. That only works if the
approver sees the real arguments, and if the agent cannot approve its own requests through another tool.

## Summary

- Gate actions by reversibility and reach, matching on arguments, not only tool names.
- Layer permissions: hooks, deny, ask, mode, allow, then a callback; deny wins.
- Show the concrete action, arguments and consequences, not just the tool name.
- Fight approval fatigue: allow routine actions, batch related ones, deny what must never happen.
- Ask when expected loss exceeds the cost of review; approvals are what holds when the model is fooled.
