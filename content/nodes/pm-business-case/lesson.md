A business case answers one question before money is spent: is this project worth doing compared with not doing it? It puts costs, benefits, payback and net present value on one page. This lesson uses the cost baseline from the last lesson and the cost of delay from the one before, and gives the discounting formula so you do not need a finance course.

## What goes on the page

The Danish state's business case model (Statens business case model, from Digitaliseringsstyrelsen) compares two futures: a 0-scenario without the project and a 1-scenario with it. The case counts only the difference.

- **Project costs:** analysis, project management, implementation, software, hardware, licences and internal staff time (the cost baseline).
- **Operating effects:** running costs with the project minus running costs without it.
- **Benefits:** the model separates budget gains (cash that is freed) from productivity gains (time freed, valued in money). Societal gains are real but sit outside the model.
- **Risk pool:** money for concrete risks, as in the last lesson.

In the model's guide, net gains are measured over the next 3 to 8 years, and depreciation periods are 3, 5 or 8 years.

## Payback and net present value

**Payback** is the time until cumulative net cash flow turns positive. It is easy to read, but it ignores everything after the break-even point and ignores timing.

**Net present value (NPV)** values every cash flow in today's money. A krone received later is worth less than one today, so each year's net cash flow $C_t$ is divided by $(1 + r)^t$, where $r$ is the discount rate and $t$ the year:

$$NPV = \sum_{t=0}^{n} \frac{C_t}{(1 + r)^t}$$

The Danish guide defines the net present value as total costs plus total benefits with future items discounted, and says the business case is positive if the NPV is positive.

### Which rate

The Finance Ministry's socio-economic discount rate has been 3.5% for years 0 to 35 since January 2021 (it was 4% before). The business case guide says future items are discounted, but I could not find the rate in the guide itself, so 3.5% below is an example rate. Use the rate your organisation prescribes. For comparison, the UK Green Book sets 3.0% (in real terms) for years 1 to 30, cut from 3.5% after HM Treasury's 2026 discount rate review.

## Worked example

A Danish state agency plans to replace its case-handling system. The project costs 10,000,000 kr in year 0. The new system saves staff time worth 2,300,000 kr in year 1, 4,300,000 kr in year 2 and 4,800,000 kr a year in years 3 to 5, while adding 800,000 kr a year in running costs. Net cash flow, in kroner:

| Year | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Net cash flow | -10,000,000 | 1,500,000 | 3,500,000 | 4,000,000 | 4,000,000 | 4,000,000 |
| Discounted at 3.5% | -10,000,000 | 1,449,275 | 3,267,287 | 3,607,771 | 3,485,769 | 3,367,893 |

- Sum without discounting: +7,000,000 kr.
- Payback: cumulative flow after year 3 is -1,000,000 kr, and year 4 adds 4,000,000, so payback is 3 + 1/4 = 3.25 years.
- **NPV at 3.5%: 5,177,995 kr**, about 5.18 mio. kr.
- Discounted payback: -1,675,666 kr after year 3, then 1,675,666 / 3,485,769 = 0.48 more, so 3.48 years.

At 7% the NPV is 3,627,622 kr, still positive, so the case does not hinge on the rate.

```visual
type: lines
format: kr
caption: "Cumulative net cash flow, with and without discounting at 3.5%."
xLabels: [Y0, Y1, Y2, Y3, Y4, Y5]
series:
  - { label: Undiscounted, values: [-10000000, -8500000, -5000000, -1000000, 3000000, 7000000], dashed: true }
  - { label: Discounted, values: [-10000000, -8550725, -5283437, -1675666, 1810103, 5177995], highlight: true }
```

### The cost of delay

If the benefits start one year later and the 10,000,000 kr is spent as planned, every benefit is discounted one more year. The benefits' present value falls from about 15.18 to about 14.66 mio. kr, so the NPV falls from 5,177,995 to 4,664,730 kr. One year of delay costs 513,265 kr here, before counting any extra project cost.

## The UK five cases

The UK Green Book organises a business case into five cases:

1. **Strategic:** the case for change and the objectives.
2. **Economic:** the options, and which gives the best value for money.
3. **Commercial:** how the inputs will be bought, and who carries which risk.
4. **Financial:** whether the public bodies can afford it.
5. **Management:** governance, change management, monitoring and contingency plans.

The NPV above belongs to the economic case. A project can have a good NPV and still fail the financial case (no budget this year) or the management case (no one to deliver it).

## Why it matters

A business case is not a sales document. Written before the money, it tells you what you must believe for the project to pay, and which assumption to check first. The Danish model expects it to be updated through the project, so when the cost baseline or the benefits change, the case is re-run and the decision is made again.

## Summary

- A business case compares a world with the project against a world without it, counting costs, operating effects and benefits.
- NPV is the sum of $C_t / (1 + r)^t$ over the years; a positive NPV means the case is positive.
- In the example the NPV at 3.5% is 5,177,995 kr, payback is 3.25 years, and discounted payback is 3.48 years.
- 3.5% is the Finance Ministry's socio-economic rate since 2021; treat it as an example rate for a state business case.
- The UK five cases (strategic, economic, commercial, financial, management) test more than the NPV.
