The last lesson showed that a chain of changes is a product of growth factors. When the factor is the same every
period, that product has a shorter name: a power. Exponents are how finance writes "the same growth, $n$ times", and
roots are how it answers "what growth, repeated $n$ times, gives this total?"

## Repeated multiplication

For a whole number $n$,

$$a^n = a \times a \times \cdots \times a \quad (n \text{ factors})$$

A deposit growing 7% a year for 10 years is multiplied by 1.07 ten times:

$$1.07^{10} = 1.967$$

So 10,000 kr becomes 19,672 kr. Notice what the exponent does: it does not multiply the 7% by 10 (that would give
1.70). Each year's growth is earned on everything earned before, and the exponent keeps track of that.

## The three rules

Every exponent rule follows from counting factors.

1. **Product:** $a^m \times a^n = a^{m+n}$. Three years then five years of the same growth is eight years: $1.07^3 \times 1.07^5 = 1.07^8$.
2. **Power of a power:** $(a^m)^n = a^{mn}$. Two years of growth, repeated five times, is ten years.
3. **Quotient:** $a^m \div a^n = a^{m-n}$. Dividing removes factors: $1.07^{10} \div 1.07^4 = 1.07^6$.

## Zero and negative exponents

The quotient rule decides what $a^0$ and $a^{-n}$ must mean. Since $a^n \div a^n = 1$ and also $a^{n-n} = a^0$, we need

$$a^0 = 1$$

Zero years of growth leaves the money unchanged. In the same way, $a^0 \div a^n = a^{-n}$, so

$$a^{-n} = \frac{1}{a^n}$$

A negative exponent runs growth backwards. This is exactly what *discounting* does later in the ladder: an amount due
in 5 years at 5% is worth $1.05^{-5} = 0.7835$ of its face value today.

## Fractional exponents are roots

What should $a^{1/2}$ mean? The power rule says $(a^{1/2})^2 = a^1 = a$, so $a^{1/2}$ is the number that gives $a$ when squared:
the square root. In general

$$a^{1/n} = \sqrt[n]{a}$$

It is the number whose $n$-th power is $a$. In finance a fractional exponent answers "what is the growth per period?"

**From annual to monthly.** If money grows 6% a year, the monthly factor $m$ must satisfy $m^{12} = 1.06$, so

$$m = 1.06^{1/12} = 1.004868$$

That is a monthly rate of 0.4868%.

Dividing 6% by 12 gives 0.5%, which is too high: compounded over 12 months, 0.5% a month gives $1.005^{12} = 1.0617$, a
year of 6.17%, not 6%.

**From a total to a yearly rate.** A fund turned 100,000 kr into 150,000 kr over 7 years. The total factor is 1.5,
and the steady yearly factor that gives it is

$$1.5^{1/7} = 1.0596$$

That is about 5.96% a year.

Dividing the 50% total gain by 7 years gives 7.1%, which is too high for the same reason: it ignores compounding.

## Exponential versus linear

A quantity that adds the same amount each period grows *linearly*: 10,000 kr plus 700 kr a year is 17,000 kr after
10 years. One that multiplies by the same factor grows *exponentially*: 19,672 kr. The gap widens every year, because
the exponential path adds its growth to an ever larger base. After 40 years the linear path reaches 38,000 kr and the
exponential one 149,745 kr.

## Two traps

- **The exponent applies only to what it touches.** In $10{,}000 \times 1.07^{10}$, only 1.07 is raised to the power. Writing $(10{,}000 \times 1.07)^{10}$ is a different and absurd number.
- **Rates do not scale, factors do.** Never multiply or divide a rate by the number of periods to change the period. Raise the factor to the power instead, then subtract 1.

## Summary

- $a^n$ is $n$ factors of $a$; exponents add when you multiply powers of the same base.
- $a^0 = 1$ and $a^{-n} = 1 \div a^n$: a negative exponent undoes growth.
- a^(1/n) is the n-th root: the per-period factor that compounds to a over n periods.
- Change the length of a period by raising the factor to a power, never by scaling the rate.
