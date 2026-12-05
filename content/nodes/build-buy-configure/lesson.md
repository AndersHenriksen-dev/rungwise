Once a project is chosen, the next question is how to get it. There are three routes: configure an AI feature in software the company already uses, buy a specialist product, or build on model APIs. Each has a different cost profile, speed, degree of control and regulatory consequence. The right answer differs by project, and a company usually needs all three.

## The three routes

```visual
type: flow
direction: down
caption: "Start with the cheapest route that meets the need; build where it differentiates."
nodes:
  - { id: need, label: Chosen project, kind: data }
  - { id: has, label: "In tools we own?", kind: gate }
  - { id: cfg, label: Configure, kind: tool }
  - { id: mkt, label: "Good product?", kind: gate }
  - { id: buy, label: Buy, kind: tool }
  - { id: build, label: Build on APIs, kind: llm }
edges:
  - { from: need, to: has }
  - { from: has, to: cfg, label: yes }
  - { from: has, to: mkt, label: no }
  - { from: mkt, to: buy, label: yes }
  - { from: mkt, to: build, label: no }
```

- Configure. Many platforms the company already pays for, such as office suites, CRM and service desk tools, now ship AI features: summarising tickets, drafting replies, searching documents. Turning them on is fast and cheap, data stays in a system already assessed, and the vendor maintains it. The limits are control and fit: you get the vendor's prompts, model choices and update schedule.
- Buy. Specialist products for a task, such as document extraction for insurance or AI-assisted coding, bring domain tuning and a ready interface. They cost licence fees, add a vendor to manage, and still need integration.
- Build. Calling model APIs from your own code gives full control over prompts, retrieval, evaluation, versions and the user experience. It also gives full responsibility: the team builds, tests, maintains and migrates it.

## Criteria for choosing

| Criterion | Points toward configure or buy | Points toward build |
|---|---|---|
| Differentiation | Common task, done the same everywhere | Core to how the company competes |
| Fit | Product does 80% of what is needed | Workflow is specific to the company |
| Data | Data can go to the vendor under contract | Data must stay under tight control |
| Control | Vendor's update schedule is acceptable | Model versions and prompts must be pinned and tested |
| Skills | No team to maintain it | A team exists and will stay |
| Time | Needed this quarter | Can take two to three quarters |

## Regulatory consequences

The route changes your role under the law. Under the AI Act, a company that builds a high-risk system becomes its provider, with the full set of provider duties. So does a company that puts its own name on a bought high-risk system, makes a substantial modification the original conformity assessment did not foresee, or changes a bought system's purpose so it becomes high-risk. Buying a high-risk system and using it as instructed leaves the company a deployer, with lighter duties. For a credit scoring tool, that difference can be months of work.

If you are a financial entity under DORA, every route that relies on an outside service is ICT third-party risk: configure and buy add a vendor contract with the required clauses, and build on APIs adds the model provider. Building on a self-hosted open model still relies on the cloud provider. No route avoids third-party management; they differ in how many parties and how much control. Companies outside DORA face the same vendor risks, without the prescribed contract clauses.

## Total cost, not price

Compare routes on total cost over three years, not the first invoice:

- Configure: licence uplift per user, setup, change management.
- Buy: licence, integration, vendor management, exit cost.
- Build: team time to build, run cost per case, yearly maintenance including model migrations, and the evaluation harness.

Building has a low cost per case but high fixed costs, so at small volumes it is usually the most expensive route overall. It often wins at high volume, where per-seat licences add up and the company already has the platform foundations from earlier projects.

## Mixing routes

The routes combine. A company can configure its office suite's assistant for general drafting, buy a specialist extraction product for claims, and build its own credit memo workflow on model APIs, sharing one evaluation harness and one governance process across all three. Revisit the choice as markets move: a build from 2024 may now be a configure, and a weak product may now be worth replacing with a small build.

## Summary

- Configure where your tools already do the job, buy where a good product exists, build where the work differentiates or needs control.
- Score fit, differentiation, data, control, skills and time.
- Building a high-risk system, or changing a bought one's purpose, makes you its AI Act provider.
- For financial entities, every route carries DORA third-party risk; they differ in parties and control.
- Compare three-year total cost, and revisit the choice as products improve.
