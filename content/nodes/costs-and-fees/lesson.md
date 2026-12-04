Returns are uncertain; costs are not. A fund that charges 1% a year takes it every year, in good markets and bad, and
the amount it takes compounds just like a return. This lesson shows the size of that drag, the kinds of cost a Danish
investor meets, and how to compare them on one scale.

## The kinds of cost

- **Running costs** (*løbende omkostninger*): the fund's yearly charge for management and administration, taken from the fund's value. You never see a bill; the return you see is already net of it.
- **Trading costs inside the fund**: what the fund pays to buy and sell its holdings, also taken from its value.
- **Kurtage** (brokerage commission): what your bank or broker charges each time you buy or sell, often a minimum fee plus a percentage.
- **Currency costs** (*valutaveksling*): a spread or fee when you buy a fund or share priced in another currency.
- **Custody fees** (*depotgebyr*): a charge for holding the account, which some banks still take.

For many years Danish funds reported one figure, *ÅOP* (*årlige omkostninger i procent*, yearly costs in percent),
calculated assuming you held for 7 years. According to Finans Danmark's guide, it has been replaced since 2023 by the
common European cost disclosures under MiFID II and PRIIPs: a product's costs are shown in its key information
document, and your bank sends a yearly statement of all costs you paid, in kroner and percent.

## Why a small percentage is a large number

A yearly cost $c$ turns a gross return $r$ into roughly $r - c$. Over long periods, the gap compounds. 100,000 kr for 30
years at 7% gross:

| Yearly cost | End value | Share of the end value lost |
|---|---|---|
| 0.1% | 740,169 kr | 2.8% |
| 0.5% | 661,437 kr | 13.1% |
| 1.0% | 574,349 kr | 24.5% |
| 1.5% | 498,395 kr | 34.5% |

A 1.5% fund costs a third of the end value. The share lost is $1 - \left(\frac{1 + r - c}{1 + r}\right)^n$, which grows with both the
cost and the time.

```visual
type: bars
format: kr
caption: 100,000 kr for 30 years at 7% a year before costs.
bars:
  - { label: 0.1% a year, value: 740169, highlight: true }
  - { label: 0.5% a year, value: 661437 }
  - { label: 1.0% a year, value: 574349 }
  - { label: 1.5% a year, value: 498395 }
```

The same holds for saving. 2,000 kr a month (24,000 kr a year) for 30 years grows to 2,267,059 kr at 7% and 1,897,396
kr at 6%: one percentage point of cost takes 369,663 kr.

## Fixed fees and small amounts

Kurtage is often a minimum fee per trade. Take a minimum of 29 kr, as an example. On a monthly purchase of 1,000 kr it
is 2.9% of the money invested, before the fund has earned anything. On 3,000 kr it is 0.97%. A one-off 2.9% hurts less
than a yearly 1%, but paid on every monthly purchase it adds up: the fix is fewer, larger purchases, or a monthly
savings plan (*månedsopsparing*) at a broker that charges little or nothing for it.

Currency costs work the same way: a 0.25% spread paid on the way in and again on the way out is 0.5% per round trip.

## Comparing on one scale

To compare two ways of investing, turn every cost into a yearly percentage over your holding period:

$$\text{yearly cost} \approx \text{running costs} + \frac{\text{one-off costs}}{\text{years held}}$$

A fund with 0.2% running costs and 0.5% of one-off costs held for 10 years costs about 0.25% a year. Held for one
year, the same fund costs 0.7%. This is why the old ÅOP had to assume a holding period.

## Summary

- Costs compound like returns: 1% a year takes about a quarter of a 30-year end value.
- Running costs are invisible but continuous; kurtage and currency costs are paid per trade.
- Minimum fees make small, frequent purchases expensive.
- Compare costs as a yearly percentage over your own holding period.
