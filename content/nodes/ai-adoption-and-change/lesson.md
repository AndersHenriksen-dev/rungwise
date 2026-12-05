A tool nobody uses delivers nothing. Most of the value in an AI programme depends on people changing how they work: trusting the tool where it is good, checking it where it is weak, and giving up steps they used to do. That is change management, and it fails for the same reasons as any other change: people do not see why, do not know how, or have reasons not to.

## Why people do not adopt

- They do not see the benefit for their own work, only for the company.
- They do not know how to use the tool well, and early bad results put them off.
- They fear for their role, or that faster work will only mean more work.
- Their targets, incentives or processes still assume the old way.
- They are unsure what is allowed, so they avoid it or use it out of sight.

Each cause needs a different answer. Training fixes the second; it does nothing for the fourth.

## Training that works

Training works best when it is role-based and built around people's own tasks. A claims handler learns on claims, a developer on code. Article 4 of the AI Act asks providers and deployers to take measures for the AI literacy of their staff, taking into account their knowledge, the context and the people affected, so role-based training also serves compliance. Keep records of what was offered to whom.

A useful split is three levels:

- Everyone: what the tools are good and bad at, the standing rules, what data may be used, and checking outputs.
- Daily users of a specific system: how to use it on their tasks, when to override it, and how to report problems.
- Champions and builders: deeper skills, evaluation and sharing what works.

## Making it part of the work

```visual
type: flow
caption: "Adoption sticks when the process, targets and support change with the tool."
nodes:
  - { id: why, label: Clear reason, kind: data }
  - { id: train, label: Role-based training, kind: human }
  - { id: proc, label: Process redesigned, kind: tool }
  - { id: inc, label: Targets adjusted, kind: gate }
  - { id: use, label: Sustained use, kind: end }
edges:
  - { from: why, to: train }
  - { from: train, to: proc }
  - { from: proc, to: inc }
  - { from: inc, to: use }
```

- Redesign the process around the tool rather than adding the tool on top. If a form still asks for a manual summary, people will write one.
- Adjust targets and incentives. If time saved is simply filled with more of the same work and nobody says so, people learn to hide their gains.
- Be open about roles. Say what the time saved will be used for, and what will not change. Silence is read as the worst case.
- Make support easy: a channel for questions, champions nearby, and quick fixes to reported problems.

## Measuring real use

Licences issued is not adoption. Measure:

- Active use: the share of intended users who used the tool in a given week.
- Depth: whether use is on the tasks it was built for, not only trivial ones.
- Override and edit rates: very low can mean blind trust, very high can mean the tool is not helping.
- Time on the task, measured the same way before and after.

Anthropic's November 2025 study estimated that Claude cut the time for the tasks it analysed by about 80%, without counting the time people spend checking outputs. Counted gains in a real process are usually smaller, which is why time on the task should be measured, not assumed.

## Summary

- People resist for different reasons; match the answer to the cause.
- Train by role on real tasks, which also supports the Article 4 literacy duty.
- Change the process, targets and support with the tool, and be open about roles.
- Measure active use, depth, override rates and time on task, not licences.
