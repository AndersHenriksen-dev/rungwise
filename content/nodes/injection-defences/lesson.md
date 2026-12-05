No single control stops prompt injection. The model's own resistance lowers the success rate, but Anthropic's November 2025 results still show around 1 to 2 attacks in 100 getting through even with its improved safeguards. So the goal shifts from "the model will never be fooled" to "when it is fooled, nothing serious happens". That is defence in depth: several layers, each of which catches some of what the others miss.

## The dangerous combination

An injection does serious harm when three things meet in one system:

1. **Access to private data**: customer records, mailboxes, internal documents.
2. **Exposure to untrusted content**: web pages, emails, uploaded files, supplier documents.
3. **A way to send data out**: email, web requests, posting messages, even rendering an image from an external URL.

With all three, a hidden instruction can read your data and send it to the attacker. Remove any one and the worst case shrinks a lot. This is the first question to ask about any agent design.

## The layers

| Layer | What it does | Example |
|---|---|---|
| Least privilege | Give the model only the tools and data the task needs | A summariser gets read access, no send tool |
| Separate trusted from untrusted | Mark external content as data and keep it apart from instructions | Wrap documents in tags and say they contain no instructions |
| Human approval | A person confirms irreversible or outward actions | Payments, emails to customers, deletions |
| Input screening | Classifiers flag likely injections in incoming content | Anthropic's own defences include classifiers on untrusted content |
| Output checks | Validate what the model produces before it is used | An amount must match the invoice; links must be on an allow list |
| Monitoring | Log inputs, tool calls and outputs and alert on anomalies | A spike in emails sent by an assistant |

Separating content with tags and instructions helps but is not a boundary: the model can still be persuaded. Treat it as one layer, never the only one.

## A pattern that works: split the roles

A stronger design keeps the model that reads untrusted content away from privileged tools. One model reads the supplier's email and returns structured fields, such as amount, date and invoice number, checked against a schema. A separate step, with no exposure to the raw text, decides what to do with those fields. Free text cannot carry instructions through a field that only accepts a number.

```visual
type: flow
caption: "The reader sees untrusted text but cannot act; the actor can act but never sees raw text."
nodes:
  - { id: email, label: Supplier email, kind: data }
  - { id: reader, label: Reader model, kind: llm }
  - { id: fields, label: Checked fields, kind: gate }
  - { id: actor, label: Payment step, kind: tool }
edges:
  - { from: email, to: reader }
  - { from: reader, to: fields }
  - { from: fields, to: actor }
```

## Summary

- No single control stops injection; design so a fooled model cannot do serious harm.
- Danger peaks when private data, untrusted content and a way out meet; remove one.
- Layers: least privilege, separating untrusted content, human approval, input classifiers, output checks, monitoring.
- Tags and instructions help but are not a security boundary.
- Split roles: a reader that sees untrusted text returns checked fields to an actor that never sees it.
