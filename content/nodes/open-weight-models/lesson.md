An open-weight model is one whose trained weights you can download and run yourself. A model API is one you call over the internet, where the provider runs the model. Many teams frame the choice as "open is cheaper and safer, closed is better". The real trade-off is more specific: control and data location against operating effort, capability and total cost.

## What you get and what you take on

| | Model API | Open-weight, self-run |
|---|---|---|
| Capability | Usually the strongest models | Often a step behind the best APIs, close on many tasks |
| Cost shape | Per token, no fixed cost | GPUs or cloud instances, paid whether used or not |
| Operations | Provider runs, scales and patches | You run, scale, patch and monitor |
| Versions | Provider retires models on its schedule | You keep a version as long as you like |
| Data | Leaves your systems under contract | Can stay inside your own environment |
| Customisation | Prompts, some fine-tuning | Full fine-tuning, inspection of weights |

## Licences are not all open

"Open weights" does not mean open source. Licences vary: some are permissive, such as Apache 2.0, and allow commercial use with few conditions. Others restrict use by field, by company size or by requiring attribution, or forbid using outputs to train other models. Read the licence before building, and have legal check it like any software licence.

## The AI Act angle

If you fine-tune a general-purpose model and place it on the market or use it in a high-risk system, your role and duties under the AI Act may change. The regulation area covers provider and deployer roles; the point here is that running and modifying a model yourself can move duties onto you that an API customer would not carry.

## When self-running pays

- **Data cannot leave:** a legal or contractual rule keeps certain data inside your environment and no API offers a compliant region.
- **Very high, steady volume:** fixed GPU cost spread over many calls can beat per-token prices, if the hardware stays busy.
- **Long-lived, stable task:** you want the same model for years without forced migrations.
- **Deep customisation:** you need full fine-tuning or to inspect the model.

For most bank use cases none of these hold at the start, and an API with the right contract is simpler. Self-running is a platform commitment: a team, on-call, security patching and capacity planning.

```visual
type: flow
caption: "Default to an API; self-run only when a specific reason holds."
nodes:
  - { id: q1, label: "Data must stay in?", kind: gate }
  - { id: q2, label: "High steady volume?", kind: gate }
  - { id: api, label: Model API, kind: llm }
  - { id: self, label: Consider self-running, kind: tool }
edges:
  - { from: q1, to: self, label: yes }
  - { from: q1, to: q2, label: no }
  - { from: q2, to: self, label: yes }
  - { from: q2, to: api, label: no }
```

## Utilisation decides the cost

A self-run model costs the same whether it handles 100 or 100,000 requests an hour. If a GPU server costs 30,000 kr a month and is busy 20% of the time, you pay for 80% idle. API prices already include the provider's utilisation, which is high because it serves many customers.

## Toolkit: questions before self-running

1. Which specific reason from the list above applies, and is it a hard rule or a preference?
2. What is the expected volume by hour, and what utilisation does that give the hardware?
3. Which open model clears the quality bar on our evaluation set, and by how much does it trail the API?
4. What does the licence allow: commercial use, fine-tuning, outputs used for training?
5. Who runs it: patching, scaling, on-call, security reviews?
6. What does a full year cost, including the team, compared with API spend at the same volume?

## Summary

- Open weights give control, data location and stable versions; APIs give capability and no operations.
- Open-weight licences vary; read them before building.
- Running or modifying a model yourself can change your AI Act role.
- Self-run when data must stay in, volume is high and steady, the task is long-lived, or deep customisation is needed.
- Utilisation decides self-run cost; idle hardware is paid for anyway.
