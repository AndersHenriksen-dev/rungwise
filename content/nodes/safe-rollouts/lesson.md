A change that passed every offline test can still fail on live traffic, because live traffic contains cases no test set has. The way to limit the damage is to release changes gradually, watch them, and be able to undo them in minutes. This applies to new models, new prompt versions, new tools and new retrieval settings alike. The evaluation area's online evaluation lesson covers A/B tests for measuring which version is better; this lesson covers releasing safely.

## Four techniques

| Technique | How it works | Best for |
|---|---|---|
| Shadow | The new version runs on real requests alongside the old one, but users only see the old answers | Comparing a new model on real traffic with no user risk |
| Canary | A small share of users, such as 1% to 5%, get the new version first | Catching problems early on a small group |
| Staged rollout | The share grows in steps, such as 1%, 10%, 50%, 100%, with a check at each | Most releases |
| Feature flag | A switch in configuration turns the change on or off without a deployment | Fast rollback and targeting groups |

Shadow mode doubles the model calls during the test, so it costs money, and it only works where answers can be compared without showing them. For actions, such as sending an email, the shadow version must only record what it would have done, never do it.

## Gates between stages

Each step needs a rule decided before the release: move on if error rate, latency, quality samples and cost stay within limits; roll back if any breaks them. Google's SRE book ties this to the error budget: when the budget is spent, releases pause. Without a written gate, a rollout drifts to 100% because nobody stopped it.

```visual
type: flow
caption: "Each step must earn the next one."
nodes:
  - { id: shadow, label: Shadow, kind: tool }
  - { id: canary, label: Canary at 5%, kind: gate }
  - { id: half, label: Half of users, kind: gate }
  - { id: all, label: All users, kind: end }
  - { id: back, label: Roll back, kind: human }
edges:
  - { from: shadow, to: canary }
  - { from: canary, to: half, label: pass }
  - { from: half, to: all, label: pass }
  - { from: canary, to: back, label: fail }
  - { from: half, to: back, label: fail }
```

## Rollback must be fast and tested

A rollback that needs a code deployment, approvals and an hour is not a rollback, it is a second release. With versioned configuration and feature flags, a rollback is switching back to the previous version. Test it before you need it: a team that has never rolled back does not know whether it works.

## AI-specific traps

- **Quality is slow to measure.** Error rates show in minutes; quality needs graded samples. Hold each stage long enough to grade a meaningful sample.
- **Effects depend on the mix.** A canary of internal staff is not representative of customers. Pick canary groups that resemble the full population, or at least know how they differ.
- **Some changes cannot be undone.** Emails sent and records changed stay sent and changed. Roll out action-taking features more slowly than read-only ones.

## Summary

- Release AI changes gradually: shadow, canary, staged rollout, feature flags.
- Shadow costs double calls and must never take real actions.
- Write the gate for each stage in advance: move on, or roll back.
- Rollback must be a switch, not a release, and must be tested.
- Hold stages long enough to grade quality, pick representative canaries, and go slower for features that act.
