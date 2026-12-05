The EU Artificial Intelligence Act, Regulation (EU) 2024/1689, is a product safety law for AI. It does not regulate "AI" as a technology. It regulates who puts an AI system or a general-purpose model into the EU, who uses one there, and what each of them must do. Almost every question about the Act starts with two checks: is this in scope, and which role am I playing? This lesson uses the consolidated text as amended by the Digital Omnibus on AI, Regulation (EU) 2026/1744, published on 24 July 2026.

## What counts as an AI system

The Act's definition centres on inference. Recital 12 calls the capability to infer a key characteristic of AI systems: the system works out from its input how to generate outputs such as predictions, content, recommendations or decisions that can influence physical or virtual environments. A spreadsheet formula a person wrote does not infer anything. A credit model trained on past loans does, and so does a chatbot built on a language model.

## Who is in scope

Article 2(1) lists who the Act applies to:

- Providers placing AI systems or general-purpose AI models on the EU market, or putting systems into service, wherever they are established.
- Deployers of AI systems established or located in the EU.
- Providers and deployers in a third country, where the output produced by the system is used in the EU.
- Importers and distributors.
- Product manufacturers that place an AI system on the market with their product under their own name.
- Authorised representatives of providers outside the EU, and affected persons in the EU.

The third point is the long arm. A US vendor scoring Danish loan applicants from a server in Virginia is in scope, because the output is used in the EU.

## The main exclusions

- Systems used exclusively for military, defence or national security purposes.
- Systems and models developed and put into service solely for scientific research and development, and research and testing before market placement. Testing in real-world conditions is not covered by that exclusion.
- People using AI in a purely personal, non-professional activity.
- Free and open-source systems, unless they are placed on the market as high-risk, or fall under the prohibitions or the transparency rules.

## The roles

```visual
type: flow
caption: "Each role carries its own duties; one company can hold several roles at once."
nodes:
  - { id: prov, label: Provider, kind: tool }
  - { id: imp, label: Importer, kind: data }
  - { id: dist, label: Distributor, kind: data }
  - { id: dep, label: Deployer, kind: human }
  - { id: aff, label: Affected person, kind: end }
edges:
  - { from: prov, to: imp, label: outside EU }
  - { from: prov, to: dep, label: direct }
  - { from: imp, to: dist }
  - { from: dist, to: dep }
  - { from: dep, to: aff, label: uses on }
```

- The provider develops the system or model, or has it developed, and places it on the market or puts it into service under its own name. Most obligations for high-risk systems sit here.
- The deployer uses an AI system under its authority, other than for personal non-professional use. A bank running a vendor's credit model is a deployer.
- The importer places a system from a non-EU provider on the EU market. The distributor makes it available further down the chain.
- The authorised representative acts in the EU for a provider established outside it.

## When a deployer becomes a provider

Article 25(1) moves the provider's duties onto a distributor, importer, deployer or other third party in three cases:

1. They put their own name or trademark on a high-risk system already on the market, unless contracts allocate the obligations otherwise.
2. They make a substantial modification to a high-risk system so that it remains high-risk.
3. They change the intended purpose of a system that was not high-risk, including a general-purpose system, so that it becomes high-risk.

The third case is the one AI teams trip over. A bank that licenses a general-purpose model to summarise documents is a deployer. If it then builds a tool on that model to score whether individuals are creditworthy, it has given the system a high-risk purpose, and it is now the provider of a high-risk system, with the full set of provider duties.

## Why the roles matter in practice

Roles decide who writes the technical documentation, who runs the conformity assessment, who keeps the logs and who tells the people affected. Contracts with AI vendors should name the roles explicitly, and the roles should be recorded per use case, not per company. A bank is typically a deployer of a vendor chatbot, a provider of its in-house credit model, and both for a fine-tuned model it sells to a subsidiary.

## Summary

- The Act regulates roles around AI systems and general-purpose models, not the technology as such.
- Inference is the defining feature of an AI system.
- Providers and deployers outside the EU are in scope when the output is used in the EU.
- Exclusions cover military and national security, research before market placement, personal use and most open source.
- Branding, substantial modification or a new high-risk purpose turns a deployer into a provider.
