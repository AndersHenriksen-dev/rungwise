The AI Act entered into force on 1 August 2024, but it switches on in phases. The Digital Omnibus on AI, Regulation (EU) 2026/1744, published on 24 July 2026, moved the high-risk dates back and added two new deadlines. Many articles, slides and vendor decks still show the original dates, so the first job with any AI Act claim is to check which timeline it uses. This lesson gives the timeline as it stands on 5 December 2026, from Article 113 and Article 111 of the consolidated text.

## The dates

| Date | What applies |
|---|---|
| 1 Aug 2024 | Entry into force; nothing applies yet |
| 2 Feb 2025 | General provisions, including AI literacy, and the prohibitions |
| 2 Aug 2025 | General-purpose model duties, governance, notified bodies, penalties |
| 2 Aug 2026 | General application, including transparency duties and fines on model providers |
| 2 Dec 2026 | Two new prohibitions on sexual deepfakes and abuse material; marking duty for older generative systems |
| 2 Aug 2027 | General-purpose models placed on the market before 2 Aug 2025 must comply |
| 2 Dec 2027 | High-risk rules for Annex III systems, such as credit and insurance |
| 2 Aug 2028 | High-risk rules for Annex I systems, the safety components of regulated products |
| 2 Aug 2030 | High-risk systems already used by public authorities must comply |

Two narrower dates are left out of the table: components of the EU's large-scale IT systems, such as border databases, have until 31 December 2030, and Articles 102 to 110, which amend other EU laws, apply from 27 July 2026.

```visual
type: flow
caption: "The Omnibus moved the high-risk dates; everything before August 2026 already applies."
nodes:
  - { id: a, label: Feb 2025, kind: data }
  - { id: b, label: Aug 2025, kind: data }
  - { id: c, label: Aug 2026, kind: data }
  - { id: d, label: Dec 2026, kind: data }
  - { id: e, label: Dec 2027, kind: gate }
  - { id: f, label: Aug 2028, kind: end }
edges:
  - { from: a, to: b, label: models }
  - { from: b, to: c, label: general }
  - { from: c, to: d, label: new bans }
  - { from: d, to: e, label: Annex III }
  - { from: e, to: f, label: Annex I }
```

## What the Omnibus changed

Before the Omnibus, Annex III high-risk rules were due on 2 August 2026 and Annex I rules on 2 August 2027. The Omnibus moved them to 2 December 2027 and 2 August 2028. The stated reason was that the harmonised standards and guidance that providers need to show conformity were not ready in time.

It also added prohibitions on systems that generate non-consensual intimate depictions of identifiable people or child sexual abuse material, applying from 2 December 2026. And it gave providers of generative systems already on the market before 2 August 2026 until 2 December 2026 to mark their output as machine-detectable under Article 50(2).

## What already applies today

On 5 December 2026, an AI team in the EU is already bound by:

- The prohibitions, since February 2025, now including the two added on 2 December 2026.
- The AI literacy duty, since February 2025.
- General-purpose model duties for new models, since August 2025.
- The transparency duties in Article 50, since August 2026, including disclosure for chatbots and deepfakes and marking of synthetic content.
- National authorities and fines, since August 2025, and Commission fines on model providers since August 2026.

What does not yet apply is the high-risk regime. A bank building a credit scoring tool today has until 2 December 2027 before the provider duties bind.

## The legacy rule for high-risk systems

Article 111(2) adds a twist. A high-risk system already placed on the market or put into service before its high-risk date is covered only if, from that date, it undergoes significant changes in its design. A credit model launched in November 2027 and left alone is outside the high-risk duties, until it is significantly redesigned. Systems intended for use by public authorities get no such pass: they must comply by 2 August 2030.

That looks like a loophole, but it is a weak strategy for a bank. Credit models are retrained and redesigned often, each significant change brings the system in, and a supervisor will ask why a model was rushed out weeks before the deadline.

## Reading a date claim

When someone states an AI Act deadline, check three things:

1. Which tier or chapter is the claim about? Prohibitions, models, transparency and high-risk all have different dates.
2. Is the source dated after 24 July 2026? Earlier sources show the pre-Omnibus high-risk dates.
3. Does a transitional rule apply? Models before August 2025, generative systems before August 2026 and high-risk systems before their date each have their own.

## Summary

- The Act entered into force on 1 August 2024 and applies in phases.
- Prohibitions and AI literacy since February 2025; model duties since August 2025; general application since August 2026.
- After the Omnibus, Annex III high-risk rules apply from 2 December 2027 and Annex I from 2 August 2028.
- New prohibitions on sexual deepfakes and abuse material apply from 2 December 2026.
- High-risk systems already on the market are covered once significantly redesigned; public-authority systems by 2 August 2030.
