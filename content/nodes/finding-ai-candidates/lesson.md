Most companies start AI with a list of ideas from whoever shouted loudest. The result is a portfolio of demos chosen for novelty, not value. A better pipeline comes from three sources used together: what the systems record, what people say, and what people already do. Each finds candidates the others miss.

## Three sources

```visual
type: flow
caption: "Data shows volume, interviews show pain, usage shows demand; merge them into one list."
nodes:
  - { id: data, label: Process data, kind: data }
  - { id: talk, label: Interviews, kind: human }
  - { id: use, label: Current usage, kind: tool }
  - { id: list, label: Candidate list, kind: data }
  - { id: fit, label: Fit test, kind: gate }
edges:
  - { from: data, to: list }
  - { from: talk, to: list }
  - { from: use, to: list }
  - { from: list, to: fit }
```

### Process data

Case management, ticketing, email and workflow systems already record what work happens, how often and how long it takes. Pull, for each workflow:

- Volume per week, by case type.
- Handling time per step, and waiting time between steps.
- Rework rates: how often cases bounce back.
- The share of inputs that are unstructured text, documents or calls.

High volume, long handling time and unstructured inputs together mark a strong candidate. Rework points to error-prone steps where AI checking can help. Long waits point to workflow problems AI alone will not fix.

### Interviews

Data shows volume but not pain. Short interviews with front-line staff and their managers find the tasks people hate, the knowledge only one person has, and the steps where mistakes cause trouble later. Ask concrete questions: what did you do in the last hour; what did you copy from one system to another; where did you search for an answer; what would you stop doing tomorrow if you could. Avoid asking "where could AI help?", which invites guesses about technology instead of descriptions of work.

### What people already do

Staff in most companies already use AI tools, approved or not. Where an approved assistant is rolled out, its usage logs, aggregated and privacy-safe, show which tasks people bring to it. Shadow usage, found through surveys or expense data, shows demand the company has not met. Anthropic's Economic Index shows that usage concentrates in a few task types, with coding the largest; a company's own data will show its own concentration. A task many people already take to a chat assistant is a candidate for a properly built and governed workflow.

## Writing a candidate down

Each candidate goes into one list with the same fields, so they can be compared:

| Field | Example |
|---|---|
| Workflow and task | Mortgage applications: extract income from payslips |
| Volume | 1,800 a week |
| Current time | 12 minutes each, plus 6% rework |
| Input type | PDF and photo documents |
| Output and who checks it | Structured fields, checked by the case officer |
| Cost of an error | Wrong affordability figure, caught at officer review |
| Owner | Head of mortgage operations |

The last field matters most. A candidate without a business owner who wants it is not a candidate; it is an idea.

## Framing for risk early

NIST's AI Risk Management Framework, a voluntary framework first released in January 2023, organises AI risk work into four functions: Govern, Map, Measure and Manage. Map is the stage where context is established: the purpose, the people affected, the setting and the potential harms. Doing a light version of it while collecting candidates costs little and prevents surprises: note who is affected by each task's output, whether it touches decisions about people, and which rules apply. A candidate that scores customers for credit will need the high-risk path; better to know at the list stage than after the pilot.

## How many candidates

A mid-sized business unit typically surfaces dozens of candidates in a few weeks. That is the point: a long list lets the next steps, the fit test and the value sizing, discard most of them for good reasons. A short list chosen by enthusiasm leaves nothing to discard.

## Summary

- Combine process data, interviews and current usage; each finds candidates the others miss.
- Process data shows volume, time, rework and input types; interviews show pain and hidden knowledge; usage shows demand.
- Ask people about their work, not about AI.
- Record every candidate in the same fields, including the cost of an error and a named owner.
- Map the context and the people affected early, so regulated uses are spotted at the list stage.
