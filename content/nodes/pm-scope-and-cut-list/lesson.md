Time and money are usually fixed on day one. What can move is scope. If you wait until the budget is nearly gone to decide what to drop, the decision is made in a panic and the wrong things go. A cut list written on day one makes the same decision calmly, while it is still cheap and nobody is attached to the features.

## Scope is what you give up

Scope is the list of things the project will deliver. Two tools keep it honest: MoSCoW ranking, and a list of what you are not doing.

MoSCoW comes from the DSDM project method, published by the Agile Business Consortium. It sorts every requirement into one of four groups:

- **Must have:** the minimum usable set. The test is: what happens if this is missing? If the answer is "we cancel the project", it is a must.
- **Should have:** important, but the solution still works without it. Leaving it out may hurt, and a workaround may be needed.
- **Could have:** wanted, but with less impact if left out. These are the first to go when the deadline is at risk.
- **Won't have this time:** agreed not to be delivered in this period. They are written down so nobody quietly brings them back.

The same source gives a rule of thumb for effort on a typical project: no more than about 60% on must haves, and around 20% on could haves. The could haves act as a built-in contingency, since they can be dropped without breaking the minimum. A plan that is 100% must haves has no room to move, so any overrun threatens the project itself.

A **non-goal** goes one step further than "won't have this time". It says: this project is not trying to do this, and nobody should expect it. In the previous lesson this was the out-of-scope list. Non-goals prevent expectations, while the won't haves list records items that may come later.

## Worked example: a bike-hire app in Copenhagen

A Copenhagen bike-hire company has a budget of 120 person-days for a booking app. At 8,000 kr per person-day that is 960,000 kr. The team estimates six features:

```visual
type: bars
format: int
caption: "Person-days per feature. The three must haves (accent) total 70 of the 120."
bars:
  - { label: Booking, value: 35, highlight: true }
  - { label: Payment, value: 25, highlight: true }
  - { label: Login, value: 10, highlight: true }
  - { label: Reminders, value: 30 }
  - { label: Dashboard, value: 12 }
  - { label: Export, value: 8 }
  - { label: Budget, value: 120 }
```

The ranking:

| Feature | Group | Person-days |
|---|---|---|
| Booking | Must | 35 |
| Payment | Must | 25 |
| Login | Must | 10 |
| Reminders by text message | Should | 30 |
| Manager dashboard | Could | 12 |
| Export to accounts | Could | 8 |

Musts are 70 days, or $70 \div 120 = 58\%$ of the budget, inside the 60% rule of thumb. Shoulds are 30 days (25%). Coulds are 20 days (17%). All six fit the budget exactly, at 120 days and 960,000 kr.

The cut list is agreed before the first line of code: if the work runs over, drop Export first, then the Dashboard, and only then talk about Reminders. Loyalty points go on the won't have list, and "no web version" goes on the non-goals.

Now the plan meets reality. Estimates turn out 15% too low, so the full scope needs $120 \times 1.15 = 138$ days, or 1,104,000 kr. That is 144,000 kr over the budget. Because the list was agreed in advance, the team drops both coulds (20 days) at once: $138 - 20 = 118$ days, or 944,000 kr. The app ships on budget with every must and the reminders. Nobody had to argue about which feature to lose, because the order was already agreed.

## Why do it on day one

Late in a project, every feature has someone who has worked on it and someone who asked for it. Cutting then feels like a loss. On day one, each item is just a line on a list, and ranking costs nothing but an honest conversation with the sponsor.

The Danish state IT project model points the same way. Its guide says projects should be delimited by minimising scope and complexity, with the focus on the business goals. A cut list is that principle applied to a single page.

Three habits make the list work:

1. **Rank against the goal.** A must is something without which the day-one goal fails. "The sponsor likes it" does not make a feature a must.
2. **Keep musts under about 60%.** If everything is a must, the plan has no slack, and the first overrun forces a bad choice.
3. **Agree the order of cuts with the sponsor.** A cut list the sponsor has not seen is a private opinion.

## Summary

- Time and money are fixed first, so scope is the thing that gives; decide what goes first on day one.
- MoSCoW sorts work into must, should, could and won't have this time, using the test "what if this is missing?".
- DSDM's rule of thumb is no more than about 60% of effort on musts and around 20% on coulds, which acts as contingency.
- Non-goals state what the project is not doing, so that nobody expects it.
- In the example, a 15% underestimate (120 to 138 days, 144,000 kr over) is absorbed by dropping 20 days of coulds, ending at 118 days and 944,000 kr.
