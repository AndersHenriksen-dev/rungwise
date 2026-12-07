import type { ContentPack } from "@rungwise/schema";

/**
 * A small sample pack for the web demo and the tests, until the real Personal finance pack is published. Maths only,
 * so nothing here goes stale; Danish rules arrive with the cited content.
 */
export const SAMPLE_PACK: ContentPack = {
  area: "sample-maths",
  version: 1,
  validAsOf: "2026-12-04",
  route: [
    "percentages",
    "growth-rates",
    "compound-interest",
    "rule-of-72",
    "effective-rate",
    "inflation",
    "real-return",
    "debt-interest",
  ],
  nodes: [
    {
      id: "percentages",
      title: "Percentages",
      area: "sample-maths",
    },
    {
      id: "growth-rates",
      title: "Growth rates",
      area: "sample-maths",
    },
    {
      id: "compound-interest",
      title: "Compound interest",
      area: "sample-maths",
    },
    {
      id: "rule-of-72",
      title: "The rule of 72",
      area: "sample-maths",
    },
    {
      id: "effective-rate",
      title: "Effective annual rate",
      area: "sample-maths",
    },
    {
      id: "inflation",
      title: "Inflation",
      area: "sample-maths",
    },
    {
      id: "real-return",
      title: "Real return",
      area: "sample-maths",
    },
    {
      id: "debt-interest",
      title: "Interest on debt",
      area: "sample-maths",
    },
  ],
  edges: [
    {
      from: "percentages",
      to: "growth-rates",
    },
    {
      from: "growth-rates",
      to: "compound-interest",
    },
    {
      from: "compound-interest",
      to: "rule-of-72",
    },
    {
      from: "compound-interest",
      to: "effective-rate",
    },
    {
      from: "percentages",
      to: "inflation",
    },
    {
      from: "inflation",
      to: "real-return",
    },
    {
      from: "growth-rates",
      to: "real-return",
    },
    {
      from: "effective-rate",
      to: "debt-interest",
    },
  ],
  lessons: [
    {
      id: "percentages",
      nodeId: "percentages",
      title: "Percentages",
      body: "## The idea\n\nA percentage is a fraction of 100. 5% means 5 out of 100, or 0.05 as a decimal.\n\n## Finding a share\n\nTo find p% of an amount, multiply by p / 100. 12% of 2,500 kr is 2,500 × 0.12 = 300 kr.\n\n## Changing by a percentage\n\nTo add p%, multiply by (1 + p/100). To take p% off, multiply by (1 − p/100). A 20% rise on 400 kr gives 400 × 1.2 = 480 kr.",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "growth-rates",
      nodeId: "growth-rates",
      title: "Growth rates",
      body: "## The idea\n\nA growth rate says how much something changes per period, as a share of where it started.\n\n## Working it out\n\nGrowth rate = (new − old) / old. From 800 kr to 860 kr is (860 − 800) / 800 = 7.5%.\n\n## Rises and falls are not symmetric\n\nA 50% fall followed by a 50% rise does not get you back: 100 × 0.5 × 1.5 = 75.\n\n## Worked example\n\nYour fund holds 100,000 kr and falls 30% in a bad year, to 70,000 kr. To get back to 100,000 kr it must gain 30,000 kr, and 30,000 is 42.9% of 70,000. In general, after a loss l you need a gain of 1 / (1 − l) − 1.\n\n```visual\ntype: lossRecovery\nloss: 0.3\nstart: 100000\ninteractive: true\n```",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "compound-interest",
      nodeId: "compound-interest",
      title: "Compound interest",
      useWhen: "you compare savings or loan rates, or ask how long money takes to grow.",
      body: "## The idea\n\nWhen interest stays in the account, next year's interest is paid on it too. Growth builds on growth. This is *compound interest*, and it is the single most important idea in personal finance: it works for you when you save and against you when you borrow.\n\nSimple interest is the opposite case. With simple interest, you earn the same amount every year, because the rate is only ever applied to the amount you started with. Compound interest applies the rate to the whole balance, including the interest that has already been added.\n\n## The formula\n\nAfter $n$ years at a yearly rate $r$, a starting amount $P$ becomes\n\n$$FV = P \\times (1 + r)^n$$\n\nEach part has a job:\n\n- P is the starting amount, sometimes called the principal.\n- r is the rate per period, written as a decimal: 5% is 0.05.\n- (1 + r) is the growth factor. Multiplying by it adds one year of interest.\n- n is the number of periods. Raising the factor to the power n applies it n times.\n\n## Worked example\n\nYou put 10,000 kr in an account that pays 5% a year and leave it alone.\n\n| Year | Start | Interest | End |\n|---|---:|---:|---:|\n| 1 | 10,000 | 500 | 10,500 |\n| 2 | 10,500 | 525 | 11,025 |\n| 3 | 11,025 | 551.25 | 11,576.25 |\n\nThe formula gives the same answer in one step: $10{,}000 \\times 1.05^3 = 11{,}576.25$ kr. With simple interest you would have 11,500 kr after three years, so compounding has earned an extra 76.25 kr. That gap looks small at first. It does not stay small.\n\n## Why time matters most\n\nThe exponent is where the power sits. Doubling the rate roughly doubles the growth in the first few years, but adding years makes the growth curve bend upwards.\n\nTake the same 10,000 kr at 5%:\n\n- After 10 years: 10,000 × 1.05¹⁰ = 16,289 kr.\n- After 20 years: 10,000 × 1.05²⁰ = 26,533 kr.\n- After 40 years: 10,000 × 1.05⁴⁰ = 70,400 kr.\n\nThe second 20 years add more than four times as much as the first 20. Nothing about the rate changed; the balance it was applied to simply grew.\n\n```visual\ntype: bars\nformat: kr\ncaption: 10,000 kr at 5% a year. The same rate every year; only the time changes.\nbars:\n  - { label: Start, value: 10000 }\n  - { label: 10 years, value: 16289 }\n  - { label: 20 years, value: 26533 }\n  - { label: 40 years, value: 70400, highlight: true }\n```\n\nSet against simple interest on the same 10,000 kr, most of the 40-year balance is interest earned on earlier interest:\n\n```visual\ntype: growth\nprincipal: 10000\nrate: 0.05\nyears: 40\n```\n\n## The rule of 72\n\nA quick way to estimate how long money takes to double: divide 72 by the rate in percent. At 6%, money doubles in about 72 / 6 = 12 years. At 9%, about 8 years.\n\nThe rule is an approximation. The exact doubling time is $\\dfrac{\\ln 2}{\\ln(1 + r)}$. At 6% that is 11.9 years, so the rule is close for rates between about 4% and 12%, and drifts further out at very low or very high rates.\n\n## Compounding more often\n\nInterest is not always added once a year. A savings account may add it monthly, and a loan may charge it monthly. With a yearly rate r added m times a year, the balance after one year is **P × (1 + r/m)ᵐ**.\n\nAt 6% a year added monthly, the growth factor is 1.005¹² = 1.0617, so the effective yearly rate is 6.17%, not 6%. The more often interest is added, the higher the effective rate, though the gain shrinks quickly: daily compounding at 6% gives 6.18%.\n\nThis is why two rates are not comparable until they are converted to the same compounding period. A loan at 6.0% added monthly costs more than one at 6.1% added once a year.\n\n## The same maths on debt\n\nCompound interest does not care which side of the account you are on. Unpaid interest on a credit card is added to the balance, and next month's interest is charged on it. A balance of 10,000 kr at 2% a month, left unpaid, becomes 10,000 × 1.02¹² = 12,682 kr after a year. That is an effective yearly rate of almost 27%.\n\n## Common mistakes\n\n- Multiplying the rate by the number of years (5% × 3 = 15%) instead of compounding it. That is simple interest.\n- Writing the rate as 5 instead of 0.05 in the formula.\n- Comparing rates with different compounding periods without converting them first.\n- Forgetting that a rate per month and a rate per year need n counted in the same unit.\n\n## What to remember\n\nCompound growth is P × (1 + r)ⁿ. Time in the exponent matters more than small differences in the rate, and the same rule that grows savings grows debt.",
      reference: {
        kind: "toolkit",
        title: "Compound growth and the rule of 72",
        body: "$$FV = P \\times (1 + r)^n$$\n\n- Doubling time: about 72 ÷ rate in percent, close from 4% to 12%.\n- Effective yearly rate: (1 + r/m)ᵐ − 1 for m additions a year.",
        sources: ["wikipedia-compound-interest"],
      },
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "rule-of-72",
      nodeId: "rule-of-72",
      title: "The rule of 72",
      body: "## The idea\n\nDivide 72 by the yearly rate in percent to estimate how many years money takes to double.\n\n## How good is it\n\nAt 8%, the rule says 9 years; the exact answer is ln 2 / ln 1.08 = 9.0 years. The rule is close between about 4% and 12%.",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "effective-rate",
      nodeId: "effective-rate",
      title: "Effective annual rate",
      body: "## The idea\n\nA yearly rate added m times a year grows money by (1 + r/m)ᵐ in a year. The effective annual rate is that factor minus 1.\n\n## Example\n\n6% added monthly: 1.005¹² − 1 = 6.17%. Compare rates only after converting them to effective annual rates.",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "inflation",
      nodeId: "inflation",
      title: "Inflation",
      body: "## The idea\n\nInflation is the rise in the general price level. With 3% inflation, what cost 100 kr last year costs 103 kr now.\n\n## Buying power\n\nMoney kept as cash loses buying power at the inflation rate: 1,000 kr buys what 1,000 / 1.03 = 971 kr bought a year earlier.\n\n## Worked example\n\nYou plan to spend 10,000 kr on a trip in 10 years. With 3% inflation a year, each year back divides by 1.03, so in today's money that sum buys what 7,441 kr buys now.\n\n```visual\ntype: discount\namount: 10000\nrate: 0.03\nyears: 10\ncaption: Each bar is one more year of 3% inflation taken off.\n```",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "real-return",
      nodeId: "real-return",
      title: "Real return",
      body: "## The idea\n\nThe real return is growth after inflation: how much more you can buy, not how many more kroner you have.\n\n## The formula\n\nReal return = (1 + nominal) / (1 + inflation) − 1. A 7% return with 3% inflation is 1.07 / 1.03 − 1 = 3.9%, a little under the 4% you get by subtracting.",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
    {
      id: "debt-interest",
      nodeId: "debt-interest",
      title: "Interest on debt",
      body: "## The idea\n\nInterest on debt compounds the same way savings do, but against you. Unpaid interest is added to the balance and charged interest itself.\n\n## Example\n\n10,000 kr at 2% a month, unpaid for a year, grows to 10,000 × 1.02¹² = 12,682 kr: an effective rate of almost 27% a year.",
      sources: ["wikipedia-compound-interest"],
      validAsOf: "2026-12-04",
    },
  ],
  questions: [
    {
      id: "percentages/share",
      nodeId: "percentages",
      depth: "remember",
      format: "multipleChoice",
      prompt: "What is 12% of 2,500 kr?",
      explanation: "2,500 × 0.12 = 300 kr.",
      options: [
        {
          text: "300 kr",
          correct: true,
        },
        {
          text: "120 kr",
          correct: false,
        },
        {
          text: "3,000 kr",
          correct: false,
        },
        {
          text: "250 kr",
          correct: false,
        },
      ],
    },
    {
      id: "percentages/rise",
      nodeId: "percentages",
      depth: "apply",
      format: "numeric",
      prompt: "A price of {p:kr} rises by {r:pct}. What is the new price in kr?",
      explanation: "{p:kr} × (1 + {r:pct}) = {new:kr}.",
      params: {
        p: {
          min: 200,
          max: 2000,
          step: 100,
        },
        r: {
          values: [0.05, 0.1, 0.2, 0.25],
        },
      },
      derived: {
        "new": "p * (1 + r)",
      },
      answer: {
        expression: "new",
        unit: "kr",
        tolerance: {
          absolute: 1,
        },
      },
    },
    {
      id: "percentages/decimal",
      nodeId: "percentages",
      depth: "understand",
      format: "multipleChoice",
      prompt: "Which decimal is the same as 4.5%?",
      explanation: "Divide by 100: 4.5 / 100 = 0.045.",
      options: [
        {
          text: "0.045",
          correct: true,
        },
        {
          text: "0.45",
          correct: false,
        },
        {
          text: "4.5",
          correct: false,
        },
        {
          text: "0.0045",
          correct: false,
        },
      ],
    },
    {
      id: "growth-rates/rate",
      nodeId: "growth-rates",
      depth: "apply",
      format: "numeric",
      prompt: "Your savings go from {a:kr} to {b:kr} in a year. What was the growth rate, in percent?",
      explanation: "({b:kr} − {a:kr}) / {a:kr} = {g:pct1}.",
      params: {
        a: {
          min: 800,
          max: 1200,
          step: 100,
        },
        g0: {
          values: [0.05, 0.075, 0.1],
        },
      },
      derived: {
        b: "a * (1 + g0)",
        g: "(b - a) / a",
        gp: "g * 100",
      },
      answer: {
        expression: "gp",
        unit: "%",
        tolerance: {
          absolute: 0.1,
        },
      },
    },
    {
      id: "growth-rates/asymmetric",
      nodeId: "growth-rates",
      depth: "understand",
      format: "multipleChoice",
      prompt: "A share falls 50% and then rises 50%. Where does it end, compared with the start?",
      explanation: "100 × 0.5 × 1.5 = 75, so 25% below the start.",
      options: [
        {
          text: "25% lower",
          correct: true,
        },
        {
          text: "Back where it started",
          correct: false,
        },
        {
          text: "25% higher",
          correct: false,
        },
        {
          text: "50% lower",
          correct: false,
        },
      ],
    },
    {
      id: "growth-rates/steps",
      nodeId: "growth-rates",
      depth: "remember",
      format: "ordering",
      prompt: "Put the steps for working out a growth rate in order.",
      explanation: "Difference first, then divide by the starting value, then turn it into a percent.",
      steps: [
        "Subtract the old value from the new one",
        "Divide the difference by the old value",
        "Multiply by 100 to get a percent",
      ],
    },
    {
      id: "compound-interest/why-bigger",
      nodeId: "compound-interest",
      depth: "understand",
      format: "multipleChoice",
      prompt:
        "You save 10,000 kr at 5% a year and leave the interest in. Why is year 2's interest bigger than year 1's?",
      explanation: "Year 2 earns 5% on 10,500 kr, so 525 kr instead of 500 kr.",
      options: [
        {
          text: "Interest is paid on last year's interest too",
          correct: true,
        },
        {
          text: "The rate goes up in year 2",
          correct: false,
        },
        {
          text: "Banks add a loyalty bonus",
          correct: false,
        },
        {
          text: "Inflation increases the balance",
          correct: false,
        },
      ],
    },
    {
      id: "compound-interest/two-years",
      nodeId: "compound-interest",
      depth: "apply",
      format: "numeric",
      prompt: "You save {pv:kr} at {r:pct} a year, interest left in. What is the balance after {n} years, in kr?",
      explanation: "{pv:kr} × (1 + {r:pct})^{n} = {fv:kr}.",
      params: {
        pv: {
          min: 5000,
          max: 50000,
          step: 5000,
        },
        r: {
          values: [0.03, 0.04, 0.05, 0.06],
        },
        n: {
          min: 2,
          max: 5,
          step: 1,
        },
      },
      derived: {
        fv: "pv * (1 + r) ** n",
      },
      answer: {
        expression: "fv",
        unit: "kr",
        tolerance: {
          relative: 0.005,
        },
      },
    },
    {
      id: "compound-interest/steps",
      nodeId: "compound-interest",
      depth: "apply",
      format: "ordering",
      prompt: "Put the steps for working out 3 years of compound growth in order.",
      explanation: "Rate, factor, power, then scale by the starting amount.",
      steps: [
        "Write the rate as a decimal: 4% is 0.04",
        "Add 1 to get the growth factor: 1.04",
        "Raise the factor to the number of years: 1.04³",
        "Multiply by the starting amount",
      ],
    },
    {
      id: "compound-interest/wrong-line",
      nodeId: "compound-interest",
      depth: "analyse",
      format: "spotTheError",
      prompt: "This working for 2 years at 10% on 1,000 kr has one wrong line. Tap it.",
      explanation: "Year 2 earns 10% of 1,100, which is 110, so the balance is 1,210 kr.",
      lines: [
        "Growth factor: 1 + 0.10 = 1.10",
        "After year 1: 1,000 × 1.10 = 1,100",
        "After year 2: 1,100 + 100 = 1,200",
      ],
      errorLine: 2,
    },
    {
      id: "compound-interest/two-loans",
      nodeId: "compound-interest",
      depth: "evaluate",
      format: "scenario",
      prompt:
        "Two loans of 100,000 kr, no fees. Loan A charges 6.0% added monthly; loan B 6.1% added once a year. Which costs less over a year?",
      explanation: "Monthly compounding turns 6.0% into 1.005¹² − 1 = 6.17% a year, which is more than 6.1%.",
      options: [
        {
          text: "Loan B: 6.1%, added yearly",
          correct: true,
        },
        {
          text: "Loan A: 6.0%, added monthly",
          correct: false,
        },
      ],
      reasons: [
        {
          text: "Monthly compounding makes A's yearly rate about 6.17%",
          correct: true,
        },
        {
          text: "A lower headline rate always costs less",
          correct: false,
        },
        {
          text: "Yearly interest is paid later, so it is cheaper in itself",
          correct: false,
        },
      ],
    },
    {
      id: "rule-of-72/estimate",
      nodeId: "rule-of-72",
      depth: "apply",
      format: "numeric",
      prompt: "Using the rule of 72, about how many years does money take to double at {r}% a year?",
      explanation: "72 / {r} = {t:d1} years.",
      params: {
        r: {
          values: [4, 6, 8, 9, 12],
        },
      },
      derived: {
        t: "72 / r",
      },
      answer: {
        expression: "t",
        unit: "years",
        tolerance: {
          absolute: 0.5,
        },
      },
    },
    {
      id: "rule-of-72/limits",
      nodeId: "rule-of-72",
      depth: "understand",
      format: "multipleChoice",
      prompt: "Where is the rule of 72 least accurate?",
      explanation: "It is close between about 4% and 12% and drifts at very low or very high rates.",
      options: [
        {
          text: "At very high rates, such as 50%",
          correct: true,
        },
        {
          text: "At 6%",
          correct: false,
        },
        {
          text: "At 8%",
          correct: false,
        },
        {
          text: "At 10%",
          correct: false,
        },
      ],
    },
    {
      id: "effective-rate/monthly",
      nodeId: "effective-rate",
      depth: "apply",
      format: "numeric",
      prompt: "A loan charges {r:pct} a year, added monthly. What is the effective annual rate, in percent?",
      explanation: "(1 + {r:pct} / 12)^12 − 1 = {e:pct2}.",
      params: {
        r: {
          values: [0.03, 0.06, 0.09, 0.12],
        },
      },
      derived: {
        e: "(1 + r / 12) ** 12 - 1",
        ep: "e * 100",
      },
      answer: {
        expression: "ep",
        unit: "%",
        tolerance: {
          absolute: 0.02,
        },
      },
    },
    {
      id: "effective-rate/compare",
      nodeId: "effective-rate",
      depth: "analyse",
      format: "multipleChoice",
      prompt: "Why can't you compare 6.0% added monthly with 6.1% added yearly directly?",
      explanation: "The compounding periods differ, so convert both to effective annual rates first.",
      options: [
        {
          text: "They compound over different periods",
          correct: true,
        },
        {
          text: "One of them is a nominal rate after tax",
          correct: false,
        },
        {
          text: "Monthly rates are always lower",
          correct: false,
        },
        {
          text: "They can be compared directly",
          correct: false,
        },
      ],
    },
    {
      id: "inflation/buying-power",
      nodeId: "inflation",
      depth: "apply",
      format: "numeric",
      prompt: "Prices rise {i:pct} in a year. What does 1,000 kr buy now, in last year's kroner?",
      explanation: "1,000 / (1 + {i:pct}) = {v:kr}.",
      params: {
        i: {
          values: [0.02, 0.03, 0.04, 0.05],
        },
      },
      derived: {
        v: "1000 / (1 + i)",
      },
      answer: {
        expression: "v",
        unit: "kr",
        tolerance: {
          absolute: 1,
        },
      },
    },
    {
      id: "inflation/meaning",
      nodeId: "inflation",
      depth: "remember",
      format: "multipleChoice",
      prompt: "What does 3% inflation mean?",
      explanation: "The general price level rises 3% in a year.",
      options: [
        {
          text: "Prices in general are 3% higher than a year ago",
          correct: true,
        },
        {
          text: "Your salary rises 3%",
          correct: false,
        },
        {
          text: "Interest rates are 3%",
          correct: false,
        },
        {
          text: "Every price rises exactly 3%",
          correct: false,
        },
      ],
    },
    {
      id: "real-return/formula",
      nodeId: "real-return",
      depth: "apply",
      format: "numeric",
      prompt: "Your savings earn {n:pct} and inflation is {i:pct}. What is the real return, in percent?",
      explanation: "(1 + {n:pct}) / (1 + {i:pct}) − 1 = {r:pct2}.",
      params: {
        n: {
          values: [0.05, 0.07, 0.09],
        },
        i: {
          values: [0.02, 0.03],
        },
      },
      derived: {
        r: "(1 + n) / (1 + i) - 1",
        rp: "r * 100",
      },
      answer: {
        expression: "rp",
        unit: "%",
        tolerance: {
          absolute: 0.05,
        },
      },
    },
    {
      id: "real-return/wrong-line",
      nodeId: "real-return",
      depth: "analyse",
      format: "spotTheError",
      prompt: "This working for the real return at 7% nominal and 3% inflation has one wrong line. Tap it.",
      explanation: "The real return is 1.07 / 1.03 − 1 = 3.9%, not 1.07 × 1.03 − 1.",
      lines: [
        "Nominal growth factor: 1.07",
        "Inflation factor: 1.03",
        "Real factor: 1.07 × 1.03 = 1.102",
        "Real return: 10.2%",
      ],
      errorLine: 2,
    },
    {
      id: "debt-interest/card",
      nodeId: "debt-interest",
      depth: "apply",
      format: "numeric",
      prompt: "A card balance of {b:kr} is charged {m:pct} a month and left unpaid. What is it after 12 months, in kr?",
      explanation: "{b:kr} × (1 + {m:pct})^12 = {f:kr}.",
      params: {
        b: {
          min: 5000,
          max: 20000,
          step: 5000,
        },
        m: {
          values: [0.01, 0.015, 0.02],
        },
      },
      derived: {
        f: "b * (1 + m) ** 12",
      },
      answer: {
        expression: "f",
        unit: "kr",
        tolerance: {
          relative: 0.005,
        },
      },
    },
    {
      id: "debt-interest/which",
      nodeId: "debt-interest",
      depth: "evaluate",
      format: "scenario",
      prompt: "You have 10,000 kr spare. Pay off a card at 2% a month, or save at 4% a year?",
      explanation: "Paying off the card saves about 27% a year, far more than the 4% the savings earn.",
      options: [
        {
          text: "Pay off the card",
          correct: true,
        },
        {
          text: "Put it in savings",
          correct: false,
        },
      ],
      reasons: [
        {
          text: "2% a month is about 27% a year, far above 4%",
          correct: true,
        },
        {
          text: "Savings are always safer than paying debt",
          correct: false,
        },
        {
          text: "Card interest is not compounded",
          correct: false,
        },
      ],
    },
  ],
  sources: [
    {
      id: "wikipedia-compound-interest",
      title: "Compound interest",
      publisher: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Compound_interest",
      licence: "CC BY-SA 4.0",
      accessedOn: "2026-12-04",
    },
  ],
};
