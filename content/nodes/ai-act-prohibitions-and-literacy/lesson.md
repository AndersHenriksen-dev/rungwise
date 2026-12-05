The first duties of the AI Act to apply were the two that touch every organisation: do not use AI in the ways Article 5 bans, and make sure the people who build and use AI understand it well enough, under Article 4. Both have applied since 2 February 2025. The bans carry the Act's highest fines: up to EUR 35 million or 7% of worldwide annual turnover, whichever is higher.

## The prohibited practices

Article 5(1) bans placing on the market, putting into service or using AI systems for these purposes:

- Manipulation: subliminal, manipulative or deceptive techniques that materially distort a person's behaviour, impair informed decisions and cause or are likely to cause significant harm.
- Exploiting vulnerabilities linked to age, disability or a specific social or economic situation, in a way that causes or is likely to cause significant harm.
- Social scoring: scoring people over time on social behaviour or personal traits, where the score leads to detrimental treatment in unrelated contexts or out of proportion to the behaviour.
- Predicting criminal offending based solely on profiling or personality traits.
- Building facial recognition databases by untargeted scraping of images from the internet or CCTV.
- Inferring emotions in the workplace or in education, except for medical or safety reasons.
- Biometric categorisation that infers race, political opinions, trade union membership, religious beliefs, sex life or sexual orientation.
- Real-time remote biometric identification in public spaces for law enforcement, except in narrow, listed cases.

Since 2 December 2026, two more apply: systems that generate or manipulate realistic intimate depictions of an identifiable person without their consent, and systems that generate child sexual abuse material. For providers, the ban bites where generation is the intended purpose or a reasonably foreseeable and reproducible outcome without adequate safeguards.

```visual
type: flow
caption: "Most finance uses pass the first test; the conditions, not the topic, decide."
nodes:
  - { id: use, label: Use case, kind: data }
  - { id: list, label: "On the list?", kind: gate }
  - { id: cond, label: "Conditions met?", kind: gate }
  - { id: ban, label: Prohibited, kind: end }
  - { id: next, label: Check tiers, kind: tool }
edges:
  - { from: use, to: list }
  - { from: list, to: cond, label: maybe }
  - { from: list, to: next, label: no }
  - { from: cond, to: ban, label: yes }
  - { from: cond, to: next, label: no }
```

## Where finance can stray

Most bank and insurance uses are nowhere near the list, but three edges deserve a look.

- Manipulation and vulnerability. A sales model that targets people in financial distress with high-cost credit, using techniques that distort their decisions, can meet both conditions. The test is harm and material distortion, not persuasion as such: an ordinary product recommendation is not banned.
- Social scoring. A credit score built from repayment history is used in the context the data came from. A score that pulls in social media behaviour and is then used to deny unrelated services, or to punish out of proportion, moves toward the ban.
- Emotion recognition at work. Inferring call-centre staff emotions from their voices to manage performance is banned. Detecting stress in a customer's voice is not workplace emotion recognition, though it may fall under the transparency rules for emotion recognition.

The conditions matter as much as the topic. Each prohibition has a harm test, a context test or a purpose test, and the analysis should show which one is or is not met.

## The AI literacy duty

Article 4 requires providers and deployers to take measures to support the AI literacy of their staff and others operating or using AI systems on their behalf. The measures take into account people's technical knowledge, experience, education and training, the context of use, and the people on whom the systems are used. As amended by the Omnibus, the duty does not require guaranteeing any specific level of literacy for any individual, and the Commission is to publish practical examples of compliance.

In practice, literacy is role-based:

| Group | What they need |
|---|---|
| Everyone using AI tools | What the tools can and cannot do, what data may go in, how to check outputs |
| Teams building AI | Evaluation, failure modes, the Act's tiers and their duties |
| Human overseers of high-risk systems | The system's limits, when to override, automation bias |
| Leadership | Risk appetite, accountability, what the register shows |

Keep records of what was offered and to whom. A supervisor asking about literacy will want to see that the measures fit the roles and the systems, not a single e-learning module for all staff.

## Why the early dates matter

These two duties applied 34 months before the Annex III high-risk rules. An organisation without an AI inventory cannot show that none of its uses is prohibited, and cannot target literacy at the right people. Both are the practical starting point of any AI Act programme.

## Summary

- Article 5 bans eight practices since February 2025 and two more since 2 December 2026.
- Fines for prohibited practices reach EUR 35 million or 7% of worldwide turnover, whichever is higher.
- Each ban has conditions; ordinary persuasion, credit scoring and customer stress detection are not banned as such.
- Article 4 requires literacy measures fitted to roles and context, without a guaranteed level for each person.
- An AI inventory is the precondition for showing both duties are met.
