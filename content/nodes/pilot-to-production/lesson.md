Many companies have a drawer of successful AI pilots that never reached production. The pilot worked; the scale-up never happened. This is the pilot trap, and it has a few predictable causes. Most of them are not about the model. They are about what a pilot is allowed to skip and production is not.

## What a pilot skips

| In the pilot | In production |
|---|---|
| A few hundred hand-picked cases | Every case, including the strange ones |
| Data exported to a spreadsheet | Live integration with core systems, both ways |
| Enthusiastic volunteers | Every user, including sceptics |
| The builders fix problems the same day | A support model, an owner and a runbook |
| Monitoring by watching | Automated quality, cost and uptime monitoring |
| Security and legal "later" | Security review, DPIA, contracts, and AI Act duties where they apply |
| One model version | Planned migrations as models are retired |

Each row is work, and none of it is visible in a demo. A scale-up plan that budgets only for more licences or more tokens will stall on the first row it skipped.

## The production path

```visual
type: flow
caption: "Each gate needs evidence; skipping one moves the problem into production."
nodes:
  - { id: pilot, label: Pilot passed, kind: data }
  - { id: harden, label: Harden, kind: tool }
  - { id: gate, label: "Ready?", kind: gate }
  - { id: roll, label: Staged rollout, kind: human }
  - { id: run, label: Operate, kind: tool }
  - { id: mon, label: Monitor, kind: gate }
edges:
  - { from: pilot, to: harden }
  - { from: harden, to: gate }
  - { from: gate, to: harden, label: no }
  - { from: gate, to: roll, label: yes }
  - { from: roll, to: run }
  - { from: run, to: mon }
  - { from: mon, to: harden, label: drift }
```

1. Harden. Build the integration, the fallbacks for when the model is down or unsure, the logging, and the monitoring. Extend the evaluation set with the edge cases the pilot found.
2. Pass a readiness gate. Evidence on accuracy at scale, security review, privacy and compliance documents, an owner, a support model and a rollback plan.
3. Roll out in stages. One team or region at a time, watching the same metrics as the pilot, with the option to pause.
4. Operate and monitor. Track quality on samples, cost per case, latency, override rates and complaints. Feed problems back into hardening.

NIST's framework calls this ongoing work "Manage": prioritising and responding to risks, and monitoring once the system is in use.

## The long tail

Pilots usually see the common cases. Production sees all of them. If 85% of cases are routine and the tool handles them well, the other 15% decide whether the tool helps or hurts: how it detects that a case is unusual, and what happens then. Routing those cases to people, with the tool's partial output as a starting point, is usually better than forcing an answer. Anthropic's guidance on agents points the same way: pause for human input at checkpoints or when encountering blockers, and keep stopping conditions so the system stays under control.

## Ownership

The most common single cause of the pilot trap is that nobody owns the system after the project team leaves. The pilot was owned by an innovation team; production needs a business owner accountable for the value and a technical owner accountable for running it. Decide both before the readiness gate, with budget for at least the first year of maintenance.

## When not to scale

Sometimes the right outcome of a successful pilot is not to scale. The value at scale may be smaller than measured because the best cases were in the pilot; a vendor product may now do the same job; or the capture plan may have fallen through. Stopping after a good pilot, for a stated reason, is a success of the process.

## Summary

- Pilots skip edge cases, integration, unwilling users, support, monitoring, compliance and migrations; production needs all of them.
- Harden, pass a readiness gate, roll out in stages, then operate and monitor.
- Design for the long tail: detect unusual cases and route them to people.
- Name a business owner and a technical owner, with a maintenance budget, before rollout.
- A good pilot can still end in a decision not to scale.
