# Content format

How lessons and questions are written in `content/`, and how they reach the app. The shapes themselves are JSON Schema
in [schema/src/json/](../schema/src/json/); this page explains how to use them.

## From files to the app

```text
content/*.yaml, content/nodes/<id>/*   ──Python checker──>  errors, or a content pack (JSON)
content pack                            ──Zod parse────────>  SQLite on the phone
```

The files in `content/` are what I review in a pull request. A content pack is what the app downloads: one JSON file
per area, shaped by [content-pack.schema.json](../schema/src/json/content-pack.schema.json), listed in a manifest
shaped by [manifest.schema.json](../schema/src/json/manifest.schema.json).

## Layout

```text
content/
|-- areas.yaml              each area: id, title, topic (finance or ai) and its route (node ids in path order)
|-- sources.yaml            every source cited anywhere, with its licence and the day it was checked
`-- nodes/<node-id>/
    |-- node.yaml           title, area, prerequisites (at most 3), sources, validAsOf, optional useWhen and reference
    |-- lesson.md           the lesson, up to about 1,000 words of Markdown
    |-- reference.md        optional: the toolkit or overview card, up to 200 words, when node.yaml has `reference:`
    `-- questions.yaml      the questions, about 18 per node
```

A pack holds the nodes on its area's route. Edges come from `prerequisites`. A lesson's id is its node id. A
question's id in `questions.yaml` is a short slug (`fv-lump-sum`); in the pack it becomes `<node-id>/<slug>` and gets
its `nodeId`.

## Lessons

A lesson is plain Markdown in the small subset the app's lesson reader understands:

- headings `##` and `###` (no `#`: the lesson screen shows the node's title above the body);
- paragraphs, which may wrap across lines;
- `-` and `1.` lists, one line per item, never nested;
- `**bold**` and `*italic*`;
- pipe tables with a header row and a `|---|` separator row;
- math in TeX: `$...$` inside a line, and `$$...$$` as a paragraph of its own for a displayed formula.

Nothing else: no links, images, code, block quotes or indented lines.

Math follows the markup agreed with the app's renderer (MathJax to SVG, on the device):

- `$...$` never spans lines and never nests; a literal dollar sign is `\$`.
- `$$...$$` is the whole paragraph, on one line. Use `\begin{aligned}...\end{aligned}` inside it for working over
  several steps.
- Only the TeX commands listed under `tex_commands` in `src/app/config/content/check.yaml`, with `\text{...}` for
  words such as `\text{kr}`.
- Formulas and worked arithmetic go in math; amounts in prose stay prose (10,000 kr).

Questions stay in plain text with Unicode (`(1 + r)ⁿ`, `÷`), because TeX braces would clash with their `{name}`
placeholders.

## Use-when line and reference card

How to write them is in [content-style.md](content-style.md). The shape, in `node.yaml`:

```yaml
useWhen: someone reports budget spent and you need to know whether the project is on cost and on time.
reference:
  kind: toolkit                # toolkit (a named, published method) or overview (a map of a field)
  title: Earned value management (EVM)
  sources: [nasa-evm-glossary, gao-cost-guide-evm]
```

The card's body is `reference.md`, in the same Markdown subset as the lesson. Both land in the pack's lesson entry as
`useWhen` and `reference`. The app shows the use-when line above the lesson and the card below it, and lists the cards
of studied rungs in the Notes tab.

## Questions

Every question has `id`, `depth` (`remember`, `understand`, `apply`, `analyse`, `evaluate`), `format`, `prompt` and
`explanation`. The rest depends on the format:

| `format` | Fields | The app |
|---|---|---|
| `multipleChoice` | `options`: 3 to 5 of `{ text, correct }`, exactly one correct | shuffles the options |
| `numeric` | `answer`: `{ expression, unit?, tolerance: { absolute } or { relative } }` | shows a number pad |
| `ordering` | `steps`: 3 to 7 strings in the correct order | shuffles the steps |
| `spotTheError` | `lines`: 3 to 8 strings, `errorLine`: zero-based index | the learner taps the wrong line |
| `scenario` | `options`: 2 to 4 choices, `reasons`: 3 to 4 choices, one correct in each | pick the winner, then why |

### Templates: fresh numbers on every attempt

Any question can be a template. `params` are drawn fresh on every attempt, `derived` values are computed from them in
the order written, and text fields use placeholders.

```yaml
- id: fv-lump-sum
  depth: apply
  format: numeric
  params:
    pv: { min: 10000, max: 100000, step: 5000 }
    r: { values: [0.03, 0.04, 0.05, 0.06, 0.07] }
    n: { min: 5, max: 30, step: 1 }
  derived:
    fv: pv * (1 + r) ** n
  prompt: You invest {pv:kr} at {r:pct} a year, compounded yearly. What is it worth after {n} years?
  answer: { expression: fv, unit: kr, tolerance: { relative: 0.005 } }
  explanation: FV = {pv:kr} × (1 + {r:pct})^{n} = {fv:kr}.
```

**Parameters.** `{ min, max, step }` draws `min + k × step` for a whole `k` chosen uniformly, rounded to the decimals of
`step`. `{ values: [...] }` picks one value uniformly. Rates are written as fractions (`0.05`), never as percent.

**Expressions** are the subset of arithmetic that Python and JavaScript read the same way:

- numbers, names of params and earlier derived values, `+ - * /`, `**` for powers, parentheses;
- unary minus, but never directly as the base of `**` (write `(-x) ** 2` or `-(x ** 2)`);
- functions `ln`, `log10`, `exp`, `sqrt`, `abs`, `min`, `max`, `floor`, `ceil`, `round(x, n)`.

`round` rounds half away from zero, which is neither Python's `round` (half to even) nor JavaScript's `Math.round`
(half up, so -2.5 becomes -2). The Python checker in `src/app/lib/content/` is the reference implementation; the
TypeScript evaluator in `engine/` is tested against the cases in `schema/fixtures/expression-cases.json`.

**Placeholders** are `{name}` or `{name:format}`:

| Format | Value | Shows |
|---|---|---|
| none | 12345.678 | `12,345.68` (integers without decimals, others with up to 2) |
| `kr` | 12345.678 | `12,346 kr` |
| `int` | 12345.678 | `12,346` |
| `pct`, `pct1`, `pct2` | 0.0525 | `5%` (whole percent, see below), `5.3%`, `5.25%` |
| `d1` to `d4` | 3.14159 | `3.1` to `3.1416` |

`pct` without a number shows up to 2 decimals and drops trailing zeros, so 0.05 shows `5%` and 0.0525 shows `5.25%`.

**Numeric answers** are typed in the unit the prompt asks for. A percent answer's expression is in percent
(`(fv / pv) ** (1 / n) * 100 - 100`) with `unit: "%"`. The tolerance should accept a sensibly rounded answer: whole
kroner on a five-figure amount needs `relative: 0.005` or `absolute: 1`.

**Multiple choice distractors** can be templates too, and the best ones are the results of real mistakes: simple
instead of compound interest, the nominal instead of the real rate, end-of-period instead of start-of-period deposits.

## Answers that give themselves away

A learner who has never read the lesson should do no better than chance on a choice list. Writers tend to make the
right option the longest, the most careful ("usually", "can") or the only one without an "always" or "never", and a
learner soon learns to pick it without reading the question. So:

- Shorten the right option to its point and put the detail in the explanation.
- Give the wrong options the same shape, length and level of detail: real mistakes, related ideas from the lesson
  used in the wrong place, or the right idea with one part wrong. They must stay clearly wrong to someone who knows.
- Spread hedges and absolutes over right and wrong options alike.
- Vary which option is longest. The right one should be the longest in about one list in four, and the shortest in
  about as many.

The checker fails a list whose right option is more than 1.25 times as long as the longest wrong one (or more than 12
characters longer, whichever allows more), and an area where picking the longest option, the shortest, the only
hedged one or the only one without an absolute word is right more than 15 percentage points above blind guessing,
over at least 20 lists. The numbers are in `src/app/config/content/cues.yaml`.

## Visuals

A lesson can draw its worked example. Write a fenced block with the info string `visual` and a YAML body between the
paragraphs of `lesson.md`; the shape is [visual.schema.json](../schema/src/json/visual.schema.json).

```visual
type: lossRecovery
loss: 0.3
start: 100000
```

| `type` | Fields | Draws |
|---|---|---|
| `lossRecovery` | `loss` (0.05 to 0.8), `start` (kr, optional) | the start, the loss and the climb back as bars, then the gain needed for every loss as a curve |
| `growth` | `principal`, `rate`, `years` (5 to 40) | compound against simple growth, with interest on interest shaded |
| `discount` | `amount`, `rate`, `years` (2 to 12) | the amount stepped back to today, one bar per year |
| `bars` | `bars`: 2 to 12 of `{ label, value, highlight? }` (labels up to 12 characters), `format` (`kr`, `int`, `pct`, `pct1`) | the example's numbers as labelled bars |
| `flow` | `nodes`: `{ id, label, kind }`, `edges`: `{ from, to, label? }`, `direction` (`right` or `down`) | boxes and arrows, laid out automatically; an edge back to an earlier box draws a loop |

Every type takes an optional `caption`. Rates are fractions, as in templates. Flow kinds are `llm`, `tool`, `gate`,
`human`, `data` and `end`; keep labels to about 14 characters. A flow to the right that would not fit the phone is
drawn downwards instead, so use `direction: down` for more than four steps.

**Pick the numbers from the lesson's worked example**, so the picture shows the case the text just worked through.
The visual states the result in a sentence above the picture, so the picture is never the only way to the finding.

Visuals are still pictures. `interactive: true` adds sliders to `lossRecovery`, `growth` and `discount`; use it only
where moving a number teaches something a still picture cannot, such as watching the gain needed bend upwards as the
loss grows.

YAML values must not contain `$`, which the lesson checker reads as maths. The check reads blocks as YAML 1.2, like
the app, so `yes`, `10_000` and `1:30` are text, not a boolean or numbers. A block is at most 4,000 characters.

## What the checker enforces

`uv run content-check` reads `content/`, parses every file through the generated Pydantic models,
and fails on:

- a broken reference: an unknown prerequisite, area, route entry or source;
- a cycle in the graph, more than 3 prerequisites, or a node on no route;
- a lesson over the word limit, or using Markdown outside the subset above;
- a `useWhen` over 30 words, or a reference card over 200 words or outside the same subset;
- question counts per depth level that differ from the spec (4, 4, 4, 3, 3);
- a choice list without exactly one correct entry, or an `errorLine` outside `lines`;
- a template that fails on any of a few hundred draws: an unknown name, an unknown placeholder or format, a division by
  zero, a non-finite value, two options that render the same text, or a bare `{name}` whose value has more than 2
  decimals (it would show rounded, so give it a format such as `d3`);
- a Danish fact without a source checked within the last year;
- a choice list that gives its answer away by length, or an area where a naive strategy such as "pick the longest
  option" beats guessing (see above);
- a visual block that is not valid YAML, does not match the schema, or has a flow edge to an unknown node
  (`app.lib.content.visuals.check_visuals`).

## Danish facts

Every Danish rule or amount in a lesson cites an official source in `sources.yaml` (skat.dk, retsinformation.dk,
borger.dk and similar), with its licence and the day it was checked. A node whose content depends on the year's rules
sets `validAsOf`, so it can be found and rechecked when the rules change.

My own numbers never go in `content/`.
