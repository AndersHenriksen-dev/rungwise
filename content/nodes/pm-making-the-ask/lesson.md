A decision that blocks your project usually belongs to someone else. Getting it made is part of the work. This lesson covers the one-page memo that makes a decision easy to take, the conversations that happen before the meeting, and the daily habits that keep work moving through people: one-to-ones, feedback, delegation and a team where people say what is wrong.

## The one-page decision memo

A decision-maker has little time and several other asks. Write the memo so that they can decide from the first page. The order matters:

1. **The ask.** One sentence: what you want decided, by whom and by when.
2. **Options.** Two or three, always including doing nothing.
3. **Cost.** For each option, the total over a stated period, in kroner.
4. **Recommendation.** One option, with the main reason.
5. **If no decision.** What happens, and what it costs, if the date passes.

```visual
type: flow
direction: down
caption: "The memo's order: the ask comes first, and the cost of no decision comes last."
nodes:
  - { id: ask, label: The ask, kind: step, highlight: true }
  - { id: opt, label: Options, kind: step }
  - { id: cost, label: Cost, kind: data }
  - { id: rec, label: Recommendation, kind: decision }
  - { id: none, label: If no decision, kind: step }
  - { id: dec, label: Decision, kind: end, highlight: true }
edges:
  - { from: ask, to: opt }
  - { from: opt, to: cost }
  - { from: cost, to: rec }
  - { from: rec, to: none }
  - { from: none, to: dec, highlight: true }
```

Here is a worked example. A Danish kommune must decide how to host its case system. The memo goes to the IT-chef, who is the accountable person for this decision (see the RACI lesson).

**The ask:** "Decide by 15 January between three hosting options."

**Options and three-year cost:**

- A, keep the old servers: 900,000 kr to replace hardware in year 2, plus 620,000 kr a year to run. Total: 900,000 + 3 × 620,000 = 2,760,000 kr.
- B, migrate fully: 1,400,000 kr once, plus 380,000 kr a year. Total: 1,400,000 + 3 × 380,000 = 2,540,000 kr.
- C, migrate part: 1,000,000 kr once, plus 560,000 kr a year. Total: 1,000,000 + 3 × 560,000 = 2,680,000 kr.

```visual
type: bars
format: kr
caption: "Three-year cost of the three hosting options."
bars:
  - { label: A, value: 2760000 }
  - { label: B, value: 2540000, highlight: true }
  - { label: C, value: 2680000 }
```

**Recommendation:** B. It costs 220,000 kr less than A and 140,000 kr less than C, and it leaves one system to run, not two.

**If no decision:** A happens by default, with the cost above. And the team of 5 cannot start: one month of waiting is 5 × 20 × 4,800 = 480,000 kr at an assumed loaded rate of 4,800 kr per person-day.

## Pre-wire the decision

The meeting should confirm a decision that is already mostly made. Before it, meet each key stakeholder from your map (the top row) for 15 to 30 minutes, one by one. Show them the memo and ask what would make them say no. Change the memo where they are right. This is practical advice, not a finding from a study, but it follows from the stakeholder map: the people with the power to stop you should hear it from you first, with time to change it.

## Keeping work moving through people

A memo gets one decision made. Day-to-day progress depends on the habits below.

- **One-to-ones.** A short, regular, private meeting with each person who reports to you or depends on you. Ask what is blocking them before you ask for status.
- **Feedback.** OpenStax Organizational Behavior notes that people judge feedback on accuracy, the credibility of the source, fairness, whether it matches their own expectations and whether the standard is reasonable. If they judge it negatively, they dismiss it and effort may fall. So give feedback on specific work, from knowledge of that work, against a standard they know.
- **Delegation.** Authority and responsibility move down, while accountability stays with you (OpenStax Introduction to Business). Hand over a whole outcome with the authority needed to deliver it, and set a date to check in.
- **Psychological safety.** Edmondson defined it as a shared belief that the team is safe for interpersonal risk taking. In her study of 51 teams (427 members) at a furniture manufacturer, it was associated with learning behaviour. Google's team research on 180+ teams found it the most important of five dynamics. For a project, it means a person can say "we are late" in week 4, not week 14.

## Why it matters

Late news is expensive news: a hosting decision left open costs 480,000 kr a month in the example. The memo asks for a decision with the price on it. The habits keep problems visible while they are small.

## Summary

- A decision memo puts the ask first, then options, cost, recommendation and what happens if no decision.
- Always include doing nothing as an option, with its cost.
- In the example, B costs 2,540,000 kr over three years against 2,760,000 kr for A and 2,680,000 kr for C.
- Pre-wire: meet each key stakeholder before the meeting and change the memo where they are right.
- Keep work moving with one-to-ones, specific feedback, delegation with authority and a team where bad news can be said early.
