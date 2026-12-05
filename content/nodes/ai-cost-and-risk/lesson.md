A value estimate without a cost and risk estimate is half a business case. AI projects have the usual build costs, plus three that teams underestimate: the running cost per case, the cost of keeping quality up as models and data change, and the expected cost of errors. Regulation adds a fourth for some uses.

## Four cost lines and one risk line

```visual
type: flow
caption: "Net value is what is left after every line, including expected errors."
nodes:
  - { id: val, label: Gross value, kind: data }
  - { id: build, label: Build, kind: tool }
  - { id: run, label: Run, kind: llm }
  - { id: keep, label: Maintain, kind: tool }
  - { id: comp, label: Compliance, kind: human }
  - { id: err, label: Expected errors, kind: gate }
  - { id: net, label: Net value, kind: end }
edges:
  - { from: val, to: build }
  - { from: build, to: run }
  - { from: run, to: keep }
  - { from: keep, to: comp }
  - { from: comp, to: err }
  - { from: err, to: net }
```

### Build

People time for discovery, data preparation, building, the evaluation set, integration with existing systems, security review and training users. Integration is usually the largest and least predictable part: getting documents out of a legacy system and results back in costs more than the model work.

### Run

Model usage is priced per million input and output tokens, with discounts for cached input and for batch processing. The running cost per case is roughly

$$c = \frac{t_{in} \times p_{in} + t_{out} \times p_{out}}{10^{6}}$$

for input and output tokens $t$ and prices $p$ per million. A case with 6,000 input tokens and 800 output tokens, at 2 USD and 10 USD per million, costs about 0.02 USD. At 100,000 cases a year that is about 2,000 USD, usually small next to the value. Agents are different: a loop that resends a growing context can cost tens or hundreds of times more per case, which is why the agent area's cost lesson matters here. Add hosting, monitoring and logging.

### Maintain

Models are retired and replaced on the provider's schedule, often within one to two years. Each migration needs the evaluation set re-run, prompts adjusted and a release approved. Data and business rules drift too. Budget a steady share of the build cost every year, and a named owner, or the system will degrade quietly.

### Compliance

Where the use is regulated, compliance work is a real cost line. A high-risk use under the AI Act, such as credit scoring of individuals, brings risk management, documentation, oversight design and a fundamental rights impact assessment. A GDPR DPIA may be needed for many more uses. These add weeks to months and specialist time; they are cheapest when planned from the start.

### Expected errors

Every AI system makes errors. The expected cost per year is

$$E = N \times r \times d \times k$$

for volume $N$, error rate $r$, the share $d$ of errors that are not caught before they cause harm, and the cost $k$ of each harmful error. Review steps lower $d$ but cost time, which reduces the saving. That trade-off is the core design decision of most AI projects: how much checking buys how much safety.

## Net value and payback

Net annual value is gross value minus run, maintenance, any yearly compliance and expected error costs. The payback period is the build cost divided by net annual value. A project with EUR 300,000 gross value, EUR 20,000 run cost, EUR 60,000 maintenance and EUR 40,000 expected errors nets EUR 180,000 a year; with a EUR 270,000 build, it pays back in 1.5 years.

## Risks that are not costs

Some risks do not fit a number well but must be on the page:

- Concentration: depending on one model provider for many processes.
- Reputation: a visible error, such as a chatbot giving wrong advice, costs more than its direct loss.
- Skills: if a task is fully automated, staff may lose the skill needed to catch the system's mistakes.
- Lock-in: data, prompts and evaluation sets held only in a vendor's platform.

Name them, rate them, and say what mitigates each.

## Summary

- Cost lines are build, run, maintain and compliance; integration and maintenance are the most underestimated.
- Run cost per case follows from tokens and prices, and agents can multiply it.
- Expected error cost is volume times error rate times the uncaught share times cost per error.
- Net value funds the build; payback is build cost over net annual value.
- Name non-numeric risks such as concentration, reputation, skills and lock-in, with mitigations.
