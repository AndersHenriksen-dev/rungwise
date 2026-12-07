A bank cannot hire its way to AI skill. There are few experienced AI builders, and they do not know the bank's products, data or rules. The faster path is to hire a few and train many, starting with people who already know the work.

## Article 4 asks for measures, fitted to the role

The AI Act's literacy duty, covered in the AI Act area, has applied since 2 February 2025. Providers and deployers must take measures to support the AI literacy of staff who operate or use AI systems, taking into account their knowledge, the context of use and the people affected. As amended by the Omnibus, it does not require a guaranteed level for each person. So one course for everyone misses the point: the measures should differ by role.

## Four audiences need four different things

- **Everyone:** what AI can and cannot do, which tools are approved, what data may not go in, how to report a problem.
- **Users of a specific system:** when to trust its output, how to check it, what its known failure modes are, and how to override it.
- **Builders:** evaluation, security, data protection, cost and the bank's AI rules.
- **Leaders and approvers:** how to read an AI business case, error costs, risk tiers and when to stop.

## Train users against automation bias

People who review AI output tend to accept it, more so when it is usually right. The AI Act names this for high-risk systems: Article 14 requires that people overseeing them are enabled to remain aware of the tendency to over-rely on output, called automation bias. Training should show real errors the system made, let users practise catching them, and repeat when the model changes.

## Grow builders from inside

An analyst who knows credit and learns to build and evaluate AI systems is often worth more than an external engineer who must learn credit. Pick 2 or 3 people with domain knowledge and some coding, pair them with an experienced builder on a real project for 3 to 6 months, and give them the evaluation work first, since it teaches both the system and the domain.

## Measure behaviour, not attendance

Course completion says little. Measure what changes: share of users who correct a planted error, number of problems reported, share of proposals that include error costs. Keep a short record of the measures taken per role; it is the evidence if a supervisor asks what the bank does under Article 4.

```visual
type: flow
caption: "Different audiences, different measures, one record."
nodes:
  - { id: all, label: Everyone, kind: human }
  - { id: users, label: System users, kind: human }
  - { id: build, label: Builders, kind: tool }
  - { id: lead, label: Leaders, kind: gate }
  - { id: rec, label: Record of measures, kind: end }
edges:
  - { from: all, to: rec }
  - { from: users, to: rec }
  - { from: build, to: rec }
  - { from: lead, to: rec }
```
