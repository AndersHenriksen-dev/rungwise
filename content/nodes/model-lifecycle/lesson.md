A model you build on today will be retired. Providers retire older models to free capacity for new ones, on their schedule, not yours. A feature that names a model and forgets about it will one day start failing. Managing the model lifecycle means knowing which model each feature uses, testing replacements before you must, and switching on purpose.

## The lifecycle at Anthropic

Anthropic's model deprecations page (as of 2026-12-05) uses four states:

| State | Meaning |
|---|---|
| Active | Fully supported and recommended |
| Legacy | No longer updated, and may be deprecated later |
| Deprecated | Still works but not recommended; a replacement and a retirement date are announced |
| Retired | No longer available; requests fail, with a 404 error on the Claude API |

For publicly released models Anthropic gives at least 60 days' notice before retirement, and it emails customers with active deployments on the Claude API. Recent examples: Claude Sonnet 4.5 was deprecated on 30 September 2026 and retired on 30 November 2026; Claude Opus 4.5 was deprecated on 23 November 2026 with retirement on 22 January 2027. Each active model also has a tentative retirement date, published as "not sooner than" a given day. Partner platforms, such as cloud marketplaces, may set their own dates, so check the dates that apply to the platform you use.

## Pin the model, on purpose

Name an exact model in configuration, not in scattered code, and record it in your inventory. That way you know which features a retirement notice affects, and a change of model is a deliberate release, not a surprise. Anthropic's console can export usage by API key and model, which helps find forgotten uses of an old model.

## Migrate like any other release

A new model is not a drop-in replacement. It can be better on average and worse on your cases. It can also change behaviour around the edges: tone, length, format, how it uses tools, or which request parameters it accepts. A migration needs the same discipline as a code change:

1. Run your regression suite and evaluation set on the new model.
2. Compare quality, latency and cost per task with the current model.
3. Adjust prompts where the new model behaves differently.
4. Roll out gradually, with the old model still available for rollback until the retirement date.

```visual
type: flow
caption: "Start when the notice arrives, or better, when the replacement launches."
nodes:
  - { id: notice, label: New model or notice, kind: data }
  - { id: eval, label: Run evaluations, kind: tool }
  - { id: tune, label: Adjust prompts, kind: human }
  - { id: roll, label: Staged rollout, kind: gate }
  - { id: done, label: Old model removed, kind: end }
edges:
  - { from: notice, to: eval }
  - { from: eval, to: tune }
  - { from: tune, to: roll }
  - { from: roll, to: done }
```

## Plan the calendar

With 60 days of notice and several features to move, the time is shorter than it looks. Fewer different models also means fewer migrations to plan. A team that evaluates each new model when it launches, rather than when the old one is deprecated, is never in a hurry.

## Summary

- Models move from active to legacy, deprecated and retired; retired models fail, with a 404 on the Claude API.
- Anthropic gives at least 60 days' notice for public models; partner platforms may differ.
- Pin each feature's model in configuration and inventory; export usage to find forgotten uses.
- Migrate like a release: evaluate, compare, adjust prompts, roll out with rollback.
- Evaluate new models when they launch, not when the old one is deprecated.
