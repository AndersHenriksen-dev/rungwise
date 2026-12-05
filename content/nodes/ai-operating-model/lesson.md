One successful project can be run by one team. Twenty need an operating model: who builds, who owns, who pays, and what is shared. Companies that skip this end up with either a central team that becomes a bottleneck, or every department building its own stack with its own risks. The common answer is a hub and spokes, but the details decide whether it works.

## Three shapes

```visual
type: flow
caption: "The hub provides the shared platform and rules; the spokes own use cases and value."
nodes:
  - { id: hub, label: AI platform hub, kind: tool }
  - { id: gov, label: Rules and review, kind: gate }
  - { id: s1, label: Credit team, kind: human }
  - { id: s2, label: Claims team, kind: human }
  - { id: s3, label: Service team, kind: human }
edges:
  - { from: hub, to: gov }
  - { from: gov, to: s1 }
  - { from: gov, to: s2 }
  - { from: gov, to: s3 }
  - { from: s1, to: hub, label: needs }
```

- Centralised. One AI team builds everything. Good for consistency and scarce skills early on; it becomes a queue as demand grows, and its projects lack business ownership.
- Decentralised. Each business unit hires and builds its own. Fast and close to the work; it duplicates platforms, spreads scarce skills thin and makes consistent risk control hard.
- Hub and spokes. A central hub provides the platform, the standards and specialist help; business units, the spokes, own their use cases, their value and often some of the building.

## What the hub provides

The hub is a platform and a standards body, not a project factory:

- A governed way to call models: approved providers, keys, logging, cost tracking and data controls in one gateway.
- Shared components: document extraction, retrieval over approved sources, evaluation harness, monitoring dashboards.
- Standards: the fit test, the business case template, the readiness gate, the security and privacy reviews.
- Specialist help: engineers who join a spoke's project for its hardest weeks.
- The AI register and the governance process, covered in the next lesson.

## What the spokes own

Each business unit owns:

- The pipeline of use cases from its own work, found with the methods in this area.
- The business case, including the capture plan, and the value delivered.
- The business owner of each system in production.
- Often, product owners and some builders who know the domain.

## Funding

How AI is paid for shapes behaviour. If the hub pays for everything, spokes ask for everything. If spokes pay full cost per project, nobody funds shared components. A common split: the hub's platform and standards are funded centrally as infrastructure; model usage and project work are charged to the spoke that benefits, so each use case carries its own run cost in its business case.

## Champions

Most AI use in a company is not projects at all; it is people using assistants in their daily work. A network of champions, one or two people in each team who are trained more deeply, share what works and bring back what does not, spreads that use far faster than training alone. Champions also surface candidates for the project pipeline.

## Evolving the shape

The right model changes with maturity. Early, a small central team may need to build the first flagships itself to prove value and build the platform. As spokes gain skills, the hub moves from building to enabling. NIST's AI Risk Management Framework places roles, responsibilities and lines of communication for AI risk under its Govern function; an operating model is how those roles are made real day to day.

## Summary

- Centralised models bottleneck; decentralised models duplicate and fragment risk control.
- Hub and spokes: the hub runs the platform, standards and specialist help; spokes own use cases, value and owners.
- Fund the platform centrally and charge usage and projects to the spokes that benefit.
- Champions spread everyday AI use and feed the project pipeline.
- Start more central and move toward enabling as spokes mature.
