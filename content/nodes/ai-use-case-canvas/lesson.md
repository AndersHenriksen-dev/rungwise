An AI scope must answer questions a normal software project skips: what decision the model touches, what a wrong answer costs, what data it needs, and who checks its work. Answer them on one page, after the adoption area's fit test and before the business case, when changing them is cheap.

## Ten boxes fit on one page

| Box | Question | Example: complaint triage |
|---|---|---|
| User and moment | Who uses it, when, inside which process? | Complaints handlers, when a new complaint arrives |
| Task | What does the model do, in one sentence? | Reads the complaint, suggests a category and urgency |
| Decision | Which decision does the output feed, and who makes it? | The handler confirms or changes the category |
| Today | How is it done now, how long does it take, how often is it wrong? | 6 minutes per complaint, about 8% misrouted |
| Errors | What happens when the model is wrong in each direction? | Urgent case marked normal: late answer, possible regulatory breach |
| Human role | Who checks, and how often? | Handler confirms every suggestion |
| Data | What inputs, from where, of what quality, with what personal data? | Complaint text and product type; contains personal data |
| Outcome metric | Which business number moves if it works? | Time to first response, misrouting rate |
| Rules | Which regulation or policy applies? | GDPR; complaint handling rules; AI Act transparency if customers see it |
| Size | Volume and value range | 40,000 complaints a year |

## Five boxes carry most of the risk

- **Decision** shows whether the model advises a person or acts alone. That single fact changes the risk, the controls and often the legal duties.
- **Today** gives the baseline. Without the current time and error rate, nobody can say the AI is better.
- **Errors** are rarely symmetric. The next lesson turns them into numbers.
- **Data** is where most AI projects stall. A box that says "we will get the data" is a red flag.
- **Rules** flags early whether the use could be high-risk under the AI Act. Creditworthiness checks of people are listed in Annex III, and the high-risk duties apply to them from 2 December 2027. That changes the timeline by months.

## Context comes before risk, in NIST too

NIST's AI Risk Management Framework starts in the same place: its Map function asks teams to establish the context, purpose and expected users of an AI system before measuring and managing its risks.

```visual
type: flow
caption: "The canvas turns an idea into a scope a sponsor can judge."
nodes:
  - { id: idea, label: Candidate use case, kind: data }
  - { id: canvas, label: One-page canvas, kind: tool }
  - { id: gaps, label: "Gaps or red flags?", kind: gate }
  - { id: case, label: Business case, kind: end }
  - { id: fix, label: Fix or drop, kind: human }
edges:
  - { from: idea, to: canvas }
  - { from: canvas, to: gaps }
  - { from: gaps, to: case, label: no }
  - { from: gaps, to: fix, label: yes }
```

## Five red flags send a canvas back

- The task needs more than one sentence.
- Nobody can say how it is done today or how often it goes wrong.
- The model acts alone on something irreversible.
- The data box names a source the team has not seen.
- No business metric, only "productivity".
