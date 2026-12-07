The earlier lessons in this area dealt with one system at a time. An AI lead also has to set a strategy for the whole company: which providers and models teams may use, how new ones are added, and how to stop every team from signing its own contracts. Without one, a bank ends up with 15 providers, 15 sets of terms, no view of concentration, and no shared way to switch.

## The parts of a vendor strategy

| Part | What it is |
|---|---|
| Approved catalogue | A short list of providers, models and routes already through due diligence, with the uses each is approved for |
| Primary and secondary | For each tier of model, a main provider and a tested alternative for critical uses |
| Intake process | How a team asks for a new provider or product, and what evidence it needs |
| Shared gateway | One internal interface for model calls, with logging, limits and cost attribution |
| Review cadence | A yearly review of the catalogue, prices and concentration, plus a review when a major model launches |
| Decision records | Why each provider was chosen, with test results, so choices can be revisited |

## How many providers?

One provider is simplest but concentrates risk: an outage, a price rise or a policy change hits everything. Many providers spread risk but multiply contracts, due diligence, skills and integrations. For most banks, two model providers plus a small number of bought products is a workable balance: one primary for most work, a second qualified for critical paths and as leverage in negotiation.

## Concentration under DORA

DORA requires a financial entity to assess concentration risk before contracting for ICT services that support critical or important functions, including dependence on providers that are hard to replace. Sector-wide concentration is watched too: the European Supervisory Authorities designated a first list of critical ICT third-party providers on 18 November 2025, which the oversight framework then supervises directly. That oversight does not reduce each bank's own duty to manage its dependence on them.

A practical concentration view lists, for each provider: which functions depend on it, whether any are critical or important, what the fallback is, and how long a switch would take.

```visual
type: flow
caption: "New requests go through intake; approved choices go through the gateway."
nodes:
  - { id: team, label: Team need, kind: data }
  - { id: cat, label: "In catalogue?", kind: gate }
  - { id: intake, label: Intake and due diligence, kind: human }
  - { id: gw, label: Shared gateway, kind: tool }
  - { id: prov, label: Approved provider, kind: llm }
edges:
  - { from: team, to: cat }
  - { from: cat, to: gw, label: yes }
  - { from: cat, to: intake, label: no }
  - { from: intake, to: gw }
  - { from: gw, to: prov }
```

## Keep it fast

A catalogue that takes six months to change pushes teams to work around it with personal accounts and card payments. Set a target time for intake, for example 4 weeks for a low-risk tool, and publish what evidence speeds it up: a filled-in contract checklist, a bake-off result, a data classification.

## Toolkit: concentration table

| Provider | Functions using it | Critical or important? | Fallback | Switch time | Action |
|---|---|---|---|---|---|
| Provider A | Credit memo, chat, search | Yes (chat) | Provider B qualified | 3 weeks | None |
| Provider B | Fraud triage notes | No | Manual process | 8 weeks | Qualify for chat |
| Product C | Claims extraction | Yes | Manual team | 12 weeks | Test exit plan |

## Summary

- A company-wide strategy has an approved catalogue, primary and secondary providers, an intake process, a shared gateway, a review cadence and decision records.
- Two model providers plus a few products is a workable balance for many banks.
- DORA requires concentration risk to be assessed before contracting for critical or important functions.
- The ESAs designated the first critical ICT third-party providers on 18 November 2025; banks keep their own duties.
- Keep intake fast, or teams work around it.
