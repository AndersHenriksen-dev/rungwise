Beyond the project management cut list, an AI first release must show whether the model works on real cases at a risk you can carry. Ship the narrowest slice that gives users real value and you real data, with a person between the model and anything that cannot be undone.

## Four cuts lower the risk of a first release

| Line | Narrow first | Widen later |
|---|---|---|
| Segment | One product, one channel, one language | More products, channels, languages |
| Autonomy | The model suggests, a person decides | The model acts, a person samples |
| Cases | Only the easy, frequent cases; the rest go to people | Harder cases as quality is proven |
| Integration | A side panel or a queue | Inside the core system |

Each cut lowers risk and build time. Each widening is a separate decision made on evidence.

## Climb the autonomy ladder one rung at a time

1. **Shadow mode.** The model runs on live cases but nobody sees its output. You compare it with what people did. Cost: run cost only. Risk: almost none.
2. **Suggest.** People see the suggestion and accept, edit or reject it. Their choices give you labelled data for free.
3. **Act with review.** The model acts, and a person checks every case or a high share before it takes effect.
4. **Act with sampling.** The model acts; people check a random sample and every case the model is unsure of.

Move up one rung at a time, with a stated gate: for example, "move from suggest to act with review when 95% of suggestions are accepted unchanged for 4 weeks, with no severe miss". Write the gate before the rung starts.

## Route the hard cases to people

A model does not have to handle every case. Let it take the cases it handles well and route the rest to people, using its confidence score or simple rules (amount over a limit, a vulnerable customer, a language it was not tested on). If 70% of cases are routine and the model handles those at the target quality, the first release can cover 70% of the volume at a fraction of the risk.

## Keep the first slice small enough to roll back in a day

A slice is too big if it needs a new core integration, covers more than one regulated decision, or cannot be rolled back in a day. Each of those turns a failed test into an incident.

## Advisory use keeps the rules lighter

Where a person makes the decision and the model only prepares it, the controls are lighter and GDPR Article 22 on solely automated decisions does not bite, provided the person makes a real decision and does not rubber-stamp. Under the AI Act, an Annex III system is not high-risk if it only performs a narrow procedural task or a preparatory task for a human assessment, unless it profiles people (Article 6(3)). Staying advisory can keep the first release out of the heaviest duties, but document the reasoning; Article 6(4) requires a provider who relies on Article 6(3) to document its assessment before release.

```visual
type: flow
caption: "Climb one rung at a time, each with a written gate."
nodes:
  - { id: shadow, label: Shadow mode, kind: tool }
  - { id: suggest, label: Suggest, kind: human }
  - { id: review, label: Act with review, kind: human }
  - { id: sample, label: Act with sampling, kind: end }
  - { id: gate, label: "Gate met?", kind: gate }
edges:
  - { from: shadow, to: suggest }
  - { from: suggest, to: gate }
  - { from: gate, to: review, label: yes }
  - { from: review, to: sample }
```
