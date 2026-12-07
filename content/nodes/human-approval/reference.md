## Order of checks in the Agent SDK

1. Hooks: can deny the call or pass it on.
2. Deny rules: a match is denied, whatever comes later.
3. Ask rules: a match goes to the approval callback.
4. Permission mode: for example, accept edits, or plan mode.
5. Allow rules: a match is approved.
6. Approval callback: anything undecided goes to your code, which can ask a person.

## Rules

- A hook that returns allow does not skip deny and ask rules.
- In the don't-ask mode, a call that reaches the callback is denied.
- Gate by reversibility and reach, matching on arguments, not only tool names.
- Show the concrete action, arguments and consequences.
- Ask when expected loss exceeds the cost of review.
