Article 50 is the AI Act duty most AI teams meet first, because it covers the systems most companies actually ship: chatbots, assistants and anything that generates text, images, audio or video. It has applied since 2 August 2026. It splits the duties between the provider, who must build disclosure and marking into the system, and the deployer, who must tell people in specific situations.

## Four duties

```visual
type: flow
caption: "Providers build disclosure in; deployers tell people in specific cases."
nodes:
  - { id: sys, label: AI system, kind: llm }
  - { id: chat, label: "Interacts?", kind: gate }
  - { id: gen, label: "Generates?", kind: gate }
  - { id: tell, label: Say it is AI, kind: human }
  - { id: mark, label: Machine mark, kind: data }
  - { id: dep, label: Deployer labels, kind: human }
edges:
  - { from: sys, to: chat }
  - { from: sys, to: gen }
  - { from: chat, to: tell, label: yes }
  - { from: gen, to: mark, label: yes }
  - { from: mark, to: dep, label: deepfake }
```

1. Interaction, for providers. Systems meant to interact directly with people must be designed so the people concerned are informed they are dealing with an AI system, unless that is obvious to a reasonably well-informed, observant and circumspect person.
2. Marking, for providers. Systems, including general-purpose systems, that generate synthetic audio, image, video or text must mark their outputs in a machine-readable format, detectable as artificially generated or manipulated. The solutions must be effective, interoperable, robust and reliable as far as technically feasible. Assistive functions for standard editing, and tools that do not substantially alter the input or its meaning, are exempt.
3. Emotion recognition and biometric categorisation, for deployers. People exposed to such a system must be informed of its operation.
4. Deepfakes and public-interest text, for deployers. Deployers must disclose that image, audio or video deepfakes are artificially generated or manipulated. For evidently artistic, satirical or fictional work, the disclosure must not hamper the work. Deployers publishing generated text to inform the public on matters of public interest must disclose it, unless the text has had human review or editorial control and someone holds editorial responsibility.

The information must be given in a clear and distinguishable manner, at the latest at the first interaction or exposure, and meet accessibility requirements.

## Dates

The duties apply from 2 August 2026. Generative systems placed on the market before that date had until 2 December 2026 to add machine-readable marking. The Commission encourages codes of practice on detecting and labelling generated content, and may set common rules by implementing act if a code is inadequate.

## What this means for a bank

| System | Duty | Who |
|---|---|---|
| Customer service chatbot | Tell users they are talking to an AI | Provider builds it; the bank deploys it as built |
| Voice assistant on the phone line | Same, at the start of the call | Provider and bank |
| Tool that drafts customer letters, reviewed by staff | Marking if the tool generates text; no public-interest disclosure for private letters | Tool provider |
| Synthetic video of the CEO for an internal campaign | Disclose it is a deepfake | Bank as deployer |
| Customer voice stress detection | Inform customers of the emotion recognition | Bank as deployer |
| AI-written market commentary published on the website | Disclose, unless edited under someone's editorial responsibility | Bank as deployer |

Two practical points. The "obvious" exception for chatbots is narrow: a well-designed assistant that writes fluent, personal replies is exactly the case where users may not realise. And when a bank builds its own chatbot on a vendor model, the bank is the provider of that chatbot system, so the interaction duty is its own.

## How marking works

The Act sets the outcome, not the technique. Approaches include metadata, cryptographic provenance records attached to files, and watermarks embedded in the content itself. Each has limits: metadata is stripped by a screenshot, and text watermarks weaken when text is paraphrased. That is why the duty is "as far as technically feasible" and why the codes of practice matter. For text, marking is hardest, and many providers combine provenance records for files with model-side watermarking where available.

## Transparency stacks with other duties

A chatbot that prices life insurance is high-risk and must also tell users it is an AI. A credit decision assisted by a high-risk system carries the deployer's Article 26 duty to inform the applicant, on top of any Article 50 duty for the chat in which it was delivered. Treat Article 50 as a floor that every customer-facing AI system meets, then add what its tier requires.

## Summary

- Providers must make chatbots disclose that they are AI and mark generated content in machine-readable form.
- Deployers must inform people about emotion recognition and biometric categorisation, label deepfakes, and disclose generated public-interest text unless it is edited under someone's responsibility.
- Duties apply from 2 August 2026; older generative systems had until 2 December 2026 to mark output.
- A bank that builds a chatbot on a vendor model is the provider of that chatbot.
- Transparency is a floor that stacks with high-risk duties.
