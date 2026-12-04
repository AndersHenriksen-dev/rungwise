A router classifies an input and sends it to the handler built for that kind of input. It is the first pattern where
the path through the system depends on the data, and it is the cheapest way to get both specialisation and lower cost.
Its weakness is that a wrong route fails silently.

## The shape

One classification step, then one of several downstream paths: different prompts, different tools, or different
models. Anthropic's guide gives two uses: separating distinct categories, such as general questions, refunds and
technical support, and sending easy inputs to a small model and hard ones to a large model.

```visual
type: flow
caption: One classification decides the path; an explicit fallback catches what fits no route.
nodes:
  - { id: in, label: Ticket, kind: data }
  - { id: route, label: Router, kind: gate }
  - { id: billing, label: Billing, kind: llm }
  - { id: tech, label: Tech support, kind: llm }
  - { id: other, label: Human queue, kind: human }
  - { id: out, label: Reply, kind: end }
edges:
  - { from: in, to: route }
  - { from: route, to: billing }
  - { from: route, to: tech }
  - { from: route, to: other, label: unsure }
  - { from: billing, to: out }
  - { from: tech, to: out }
```

## Why separate the paths

One prompt that serves every kind of input becomes a compromise. Instructions that make refund handling careful make
technical answers slow; examples that teach the tone for complaints confuse the tone for sales questions. The guide's
point is that without routing, optimising for one kind of input can hurt the others. With routing, each handler has its
own prompt, tools and evals, and a change to one cannot regress another.

## The router itself

The router can be a small model call, an embedding classifier, or plain rules. It should be cheap, because it runs on
every input, and it should return a fixed set of labels. Structured output with an enum is the natural fit; remember
that enum casing is not guaranteed, so compare labels case-insensitively.

Always include a route for "none of these" or "unsure". Without one, every input is forced into some handler, and an
input that fits none is answered by a prompt that was never built for it.

## Routing for cost, worked through

Tickets are 70% easy and 30% hard. A large model costs 0.01 USD per ticket and is right on 97% of easy and 90% of hard
tickets. A small model costs 0.001 USD and is right on 95% of easy tickets but only 50% of hard ones. A small-model
router costs 0.0005 USD and labels 95% of tickets correctly.

All on the large model: cost 0.01 USD, accuracy $0.7 \times 0.97 + 0.3 \times 0.90 = 94.9\%$.

With the router, an easy ticket goes to the small model 95% of the time and a hard ticket to the large model 95% of
the time:

$$\begin{aligned} \text{easy} &: 0.95 \times 0.95 + 0.05 \times 0.97 = 0.951 \\ \text{hard} &: 0.95 \times 0.90 + 0.05 \times 0.50 = 0.880 \\ \text{total} &: 0.7 \times 0.951 + 0.3 \times 0.880 = 0.930 \end{aligned}$$

The cost per ticket is the router plus the expected handler:

$$0.0005 + 0.7 \times (0.95 \times 0.001 + 0.05 \times 0.01) + 0.3 \times (0.95 \times 0.01 + 0.05 \times 0.001) = 0.0044$$

So 56% cheaper for 1.9 points of accuracy. Whether that is a good trade depends on what a wrong answer costs, which is a
business number, not a model number.

## The errors are not symmetric

Look at which mistake hurts. An easy ticket sent to the large model costs a little more and is answered well. A hard
ticket sent to the small model is answered wrongly half the time. So the router's threshold should lean towards the
large model when it is unsure. With a confidence score, send anything below a high threshold to the large model; you
pay for some easy tickets twice over, and you protect the hard ones.

## Silent failure

A misrouted input does not raise an error. The billing handler, given a technical question, answers it as best it
can, often plausibly. Nothing downstream knows the route was wrong. So measure the router on its own, with a labelled
set and a confusion matrix, and log the route taken for every input so a bad answer can be traced to its route.

A related pattern is the cascade: try the small model first, check its answer, and escalate to the large model when the
check fails. A cascade needs a check that works on the answer; a router needs a classifier that works on the input.
Pick whichever signal is more reliable for your task.

## Summary

- A router classifies each input once and sends it to a specialised handler or model.
- Separate paths let each handler have its own prompt, tools and evals.
- Return a fixed label set with an explicit "unsure" route.
- Cost routing trades a little accuracy for a lot of cost; misrouting a hard input is the expensive error, so bias towards the capable path.
- Misroutes are silent: eval the router alone and log every route.
