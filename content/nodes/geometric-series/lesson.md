Regular saving produces a sum whose terms each grow by the same factor: the last deposit has had no time to grow, the
one before it one period, and so on. Such a sum is a *geometric series*. Its closed formula, derived below in four
lines, is the engine behind every savings, loan and pension formula in the personal finance ladder.

## The pattern

A geometric series starts at a first term $a$ and multiplies by a common ratio $q$ at each step:

$$S = a + aq + aq^2 + \cdots + aq^{n-1}$$

There are $n$ terms, and the last one has exponent $n - 1$ because the first has exponent 0. Off-by-one mistakes here
are the most common error in the whole topic, so count terms, not exponents.

## Deriving the sum

Write the sum, then multiply every term by $q$:

$$\begin{aligned} S &= a + aq + aq^2 + \cdots + aq^{n-1} \\ qS &= aq + aq^2 + \cdots + aq^{n-1} + aq^n \end{aligned}$$

Every term except the first of $S$ and the last of $qS$ appears in both lines. Subtract the first line from the second:

$$\begin{aligned} qS - S &= aq^n - a \\ S(q - 1) &= a(q^n - 1) \\ S &= \frac{a(q^n - 1)}{q - 1} \quad \text{for } q \neq 1 \end{aligned}$$

If $q = 1$, every term equals $a$ and the sum is simply $n \times a$. The trick of multiplying and subtracting so that a long
middle cancels is worth remembering: it is how most closed formulas in finance are found.

## Worked example: saving every year

You save 1,000 kr at the end of each year for 10 years, and the money earns 5% a year. The deposit made at the end of
year 10 has not grown at all. The one from year 9 has grown once, to $1{,}000 \times 1.05$. The first deposit has grown nine
times. Read from the last deposit to the first, the balance is

$$1{,}000 + 1{,}000 \times 1.05 + 1{,}000 \times 1.05^2 + \cdots + 1{,}000 \times 1.05^9$$

This is a geometric series with $a = 1{,}000$, $q = 1.05$ and $n = 10$ terms. So

$$S = \frac{1{,}000 \times (1.05^{10} - 1)}{1.05 - 1} = \frac{1{,}000 \times 0.6289}{0.05} = 12{,}578 \text{ kr}$$

You paid in 10,000 kr; the other 2,578 kr is growth. Note that $q - 1 = 0.05$ is just the interest rate. With
$q = 1 + r$, the formula becomes $\mathrm{PMT} \times ((1 + r)^n - 1) \div r$, the future value of regular deposits that the ladder will
derive in full.

## Ratios below 1 and infinite series

When $q$ is between 0 and 1, each term is smaller than the one before. Rewrite the sum as

$$S = \frac{a(1 - q^n)}{1 - q}$$

As $n$ grows, $q^n$ shrinks towards 0, so the sum approaches a limit:

$$S_\infty = \frac{a}{1 - q} \quad \text{for } 0 \le q < 1$$

Example: $1 + 0.9 + 0.81 + 0.729 + \cdots$ never stops adding, yet never passes $1 \div (1 - 0.9) = 10$. After 20 terms it is
already at 8.78, and after 50 terms at 9.95.

In finance, $q$ below 1 appears when future amounts are *discounted*: 100 kr a year forever, each year worth $1 \div 1.04$
of the year before, is a series with $q = 1 \div 1.04$. That a series of infinitely many payments has a finite value is
the idea behind a perpetuity, and behind "living off the growth".

## Checking a series before using the formula

Before you use the formula, confirm three things:

1. The ratio between neighbouring terms is the same everywhere. Deposits that change size break this.
2. You know the number of terms $n$, counted, not guessed from the largest exponent.
3. You know the first term $a$, which may not be the term with exponent 0 in a finance problem. If deposits are made at the start of each year, every deposit grows one period longer, and the whole sum is multiplied by $q$.

## Summary

- A geometric series has $n$ terms, each $q$ times the one before: $a + aq + \cdots + aq^{n-1}$.
- Multiply by $q$ and subtract to get $S = a(q^n - 1) \div (q - 1)$; if $q = 1$, $S = na$.
- For $0 \le q < 1$ the infinite series sums to $a \div (1 - q)$.
- With $q = 1 + r$, the sum becomes the savings formula $\mathrm{PMT} \times ((1 + r)^n - 1) \div r$.
