# Content style

How a lesson reads. [content-format.md](content-format.md) says what the files may contain; this page says how to
write them. Every new or rewritten lesson follows it.

## The goal

A lesson is lecture notes I come back to when a problem hits at work. I should finish a rung knowing where to look
again, and find the method, the formula or the checklist in under a minute when I do.

## The lesson

- **Open with `useWhen`** in `node.yaml`: one sentence, at most 30 words, naming the work situation the rung is for.
  "you are deciding whether a task needs an agent, or an agent run costs too much". Not "you want to learn about
  agents". The app shows it above the lesson and in the Notes tab.
- **Short bites.** Each `##` section makes one point in at most about 120 words: a claim, the mechanism, and a worked
  example or a number. A reader skimming only the headings should get the outline.
- **Headings say the point, not the topic.** "Input grows with the square of the turns", not "Cost".
- **How to get there.** Prefer steps, rules and thresholds a reader can act on over description. Where the source gives
  a number (a limit, a fine, a deadline, a ratio), state it.
- **Worked examples use real numbers** and show every step, so the reader can redo them with their own.
- **No filler.** No introduction that repeats the title, no closing summary, no "in this lesson we will".

## The reference card

A rung may end with one reference card, kept in `reference.md` next to the lesson and described under `reference:` in
`node.yaml`. It is what I come back for, so it holds no explanation the lesson already gives. Not every rung needs
one: a rung that only builds intuition for the next one goes without. There are two kinds.

### Toolkit

A method, formula, checklist or template that already exists and has a track record. Name it as its source names it
(Eisenhower matrix, earned value management, RICE, the risk register, the NIST AI RMF functions) and cite that source
in `reference.sources`. The checker fails a toolkit with no source.

- **Never invent a framework.** If no named, published method fits, write an overview instead, or no card.
- **Use it as the source states it.** Same steps, same labels, same thresholds. A tool changed into something new no
  longer carries the evidence that made it worth using.
- **Ready to use cold.** The steps in order, the formula with what each symbol means, the checklist as a `-` list,
  the template as a table to copy. At most 200 words.

### Overview

A map of a field I need to find my way in: who has which duties under the AI Act, which DORA articles cover what, how
the cost models compare. Usually a table. It cites the sources the facts come from, at most 200 words.

## Checklist for a reviewer

- `useWhen` names a work situation in one sentence.
- Every `##` section makes one point and could be read alone.
- Numbers, thresholds and dates come from a cited source.
- A toolkit is a named, published method, cited, and used as its source states it.
- The card adds nothing the lesson does not support, and repeats none of its explanation.
