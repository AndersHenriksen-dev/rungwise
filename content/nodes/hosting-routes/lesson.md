The same model can often be reached by several routes: the model provider's own API, a cloud platform the company already uses, or, for open-weight models, your own servers. The model is the same; the contract, data location, limits, billing and dates are not. For a bank, the route often matters more to risk and procurement than the model choice itself.

## The routes for a proprietary model

Using Claude as the example, Anthropic's documentation (as of 2026-12-07) distinguishes:

- **Anthropic-operated:** the Claude API, Claude Platform on AWS, Claude Models on Google Cloud (Anthropic managed), and Microsoft Foundry.
- **Partner-operated:** Amazon Bedrock and Claude Models on Google Cloud (Google managed), where the cloud provider runs the service.

Practical differences between routes:

| Topic | What changes by route |
|---|---|
| Contract | Who you contract with: the model provider, or a cloud provider you already have terms with |
| Billing | Direct invoice, or through the cloud marketplace and existing cloud commitments |
| Retirement dates | Partner-operated platforms set their own retirement schedules, so dates can differ |
| Rate limits | Limits and how to raise them differ; some features of the direct API are not offered on every platform |
| Data location | Which regions the model runs in, and where logs and data are held |
| Features | New models and features may not reach every platform at the same time |

## Why companies pick a cloud platform

Procurement is the usual reason. If the bank already has a cloud contract that passed DORA due diligence, with data location, audit rights and exit terms agreed, adding a model through that platform can be much faster than onboarding a new provider. Spend may count toward an existing cloud commitment: if the bank has committed to 2,000,000 kr a year and uses 1,500,000 kr, up to 500,000 kr of model spend fills the gap at no extra cost. Identity, logging and network controls are already in place.

## Why companies go direct

The direct API usually gets new models and features first, with the provider's own documentation and support. For a team that wants the newest capabilities, or that builds on provider-specific features, direct is simpler.

## Self-hosting an open model

The third route, covered in the previous lesson, puts the model in your own cloud account or data centre. It gives the most control over location and versions, and the most operating work.

```visual
type: flow
caption: "Same model, three routes; the contract and controls differ."
nodes:
  - { id: app, label: Your application, kind: data }
  - { id: direct, label: Provider API, kind: llm }
  - { id: cloud, label: Cloud platform, kind: llm }
  - { id: self, label: Self-hosted open model, kind: tool }
edges:
  - { from: app, to: direct }
  - { from: app, to: cloud }
  - { from: app, to: self }
```

## Under DORA

Each route is an ICT third-party arrangement. Going through a cloud platform does not remove the model provider from the picture: the chain of subcontractors still needs to be visible, and the concentration question gets sharper if the same cloud provider already runs most of the bank's systems.

## Toolkit: route comparison checklist

For each candidate route, write down:

1. Who is the contracting party, and is there an existing contract that passed due diligence?
2. In which regions does the model run, and where are prompts and logs stored?
3. What are the rate limits, and how fast can they be raised?
4. What are the retirement dates for the models you need on this route?
5. Which features you plan to use are available on this route today?
6. How is it billed, and does it count toward existing commitments?
7. What does it add to concentration on one provider?

## Summary

- The same model can be reached directly, through cloud platforms, or self-hosted for open models.
- Routes differ in contract, billing, retirement dates, limits, data location and features.
- Cloud platforms often win on procurement and existing controls; direct often wins on new features.
- Partner-operated platforms set their own retirement dates; check the dates for your route.
- Every route is DORA third-party risk; the subcontractor chain and concentration still count.
