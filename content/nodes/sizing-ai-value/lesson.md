Every AI business case contains a value number, and most are wrong in the same direction. They multiply the time a model saves in a demo by every case in the company, and call the result savings. Real value is smaller and depends on four things the demo does not show: how many cases the tool actually handles, how much time it really saves after checking, how many people use it, and whether the freed time turns into anything.

## The value equation

For a time-saving project, the annual value is roughly

$$V = N \times s \times a \times c \times w$$

where $N$ is the yearly volume of the task, $s$ the hours saved per case after checking and fixing, $a$ the adoption rate, $c$ the capture rate, the share of freed time that turns into value, and $w$ the cost of an hour of the people doing the work.

```visual
type: flow
caption: "Each factor shrinks the demo number; all four need evidence."
nodes:
  - { id: demo, label: Demo saving, kind: llm }
  - { id: net, label: Net of checks, kind: gate }
  - { id: adopt, label: Adoption, kind: human }
  - { id: cap, label: Capture, kind: gate }
  - { id: val, label: Value, kind: end }
edges:
  - { from: demo, to: net }
  - { from: net, to: adopt }
  - { from: adopt, to: cap }
  - { from: cap, to: val }
```

## Each factor, honestly

- Volume. Count the cases the tool can handle, not all cases. If 30% of documents are handwritten and the tool cannot read them, they stay manual.
- Saving per case. Measure net time: the old time minus the new time including reviewing, correcting and handling the tool's failures. A draft that takes 2 minutes to generate and 6 to fix saves less than it seems.

Published estimates show why net time matters. Anthropic's November 2025 study of Claude conversations estimated that AI cut the time individual tasks took by about 80%, but it states plainly that it cannot count the time people spend outside the conversation validating and refining the output, so the savings may be overstated. Treat any per-task figure from a demo or study as a ceiling, and measure your own net time in the pilot.
- Adoption. People keep old habits, distrust new tools, or find edge cases where the tool slows them down. Early adoption of 40% to 70% is common; plan for a ramp, not day-one 100%.
- Capture. Freed minutes scattered across a day rarely become value on their own. They become value when the business reduces hiring, absorbs growth without new staff, cuts backlogs, or moves people to higher-value work. If none of that is planned, capture is close to zero.
- Hourly cost. Use the fully loaded cost of the role, including overheads, not salary alone, and only for hours that are actually captured.

## A worked example

A mortgage team processes 90,000 applications a year. The tool can read 85% of them. Extraction took 12 minutes and now takes 4 including checks, a saving of 8 minutes. Adoption is planned at 70% in year one. The team is growing, and the business plans to absorb 60% of the freed time instead of hiring. Fully loaded cost is EUR 60 an hour.

$$V = 76{,}500 \times \frac{8}{60} \times 0.7 \times 0.6 \times 60 = 257{,}040$$

So about EUR 257,000 in year one. The naive number, all 90,000 cases at 12 minutes saved and full adoption and capture, would be EUR 1,080,000: more than four times higher.

## Value that is not time

Some projects create value through quality, speed or revenue instead:

- Fewer errors: errors avoided per year times the cost of each error, such as rework, refunds or losses.
- Faster cycle time: worth something only if it changes an outcome, such as fewer customers abandoning an application.
- Revenue: more conversions or retained customers, best measured in a controlled pilot.

Write these as separate lines with their own evidence, rather than folding them into one figure. Quality and revenue claims are the hardest to prove and the easiest to inflate.

## Ranges, not points

Each factor is uncertain, so give a low, middle and high case. The hourly cost is usually known, but the product of the other four factors is very uncertain: if each could be 30% lower than planned, the total could be about 76% lower, since $0.7^{4} \approx 0.24$. That is why the pilot's job, later in this area, is to measure the factors, not just to show the tool works.

## Summary

- Value is volume times net saving times adoption times capture times hourly cost.
- Use only the cases the tool can handle, net time after checks, a realistic adoption ramp and a planned capture.
- Without a plan to use freed time, capture and value are near zero.
- Keep quality, speed and revenue as separate lines with their own evidence.
- Give ranges; four uncertain factors multiply into a wide range.
