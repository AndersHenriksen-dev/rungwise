# MathJax

## What problem it solves

Lessons are full of formulas. Written as plain text, `FV = P × (1 + r)^n` is hard to read: no real exponents, no
fractions, no difference between a variable and a word. MathJax reads TeX, the standard notation for maths, and lays it
out the way a textbook would.

## Mental model

MathJax is a TeX typesetter written in JavaScript. It has an input side (TeX), an output side (SVG here) and an
adaptor that stands in for the browser's DOM. With the `liteAdaptor` it needs no browser at all, so the same code runs
in Hermes on Android, in the browser and in Jest. Each formula becomes an SVG string; `react-native-svg` draws it.

MathJax measures its output in `ex`, which in its TeX fonts is 0.442 of the font size, and its `viewBox` in
thousandths of an em. React Native only knows pixels, so the renderer takes the width and height from the `viewBox` and
the baseline offset from the `ex` value, scaled to the font size of the text around the formula.

## How this repo uses it

- Lesson Markdown marks inline math with `$...$` and display math with a paragraph that is only `$$...$$`. A literal
  dollar sign is `\$`. The full rules are in `docs/content-format.md`, and the content checker enforces them.
- `app/src/lesson/markdown.ts` finds the math; `app/src/lesson/math.ts` turns TeX into SVG with the `base` and `ams`
  packages and caches each result; `app/src/lesson/formula.tsx` draws an inline formula on the text's baseline and a
  display formula centred on its own line, scrolling sideways when it is wider than the screen.
- TeX that does not parse is shown as written, so a typo never hides the sentence around it. So is TeX over 500
  characters, a formula over 2000 by 400 pixels, and TeX that uses commands no lesson needs and that could define
  macros, draw arbitrary space or link out (`\def`, `\rule`, `\hspace`, `\href`, `\require` and a few more).
- `fontCache: "none"` writes every glyph as its own path instead of shared `<use>` references, which keeps the SVG
  simple enough for every platform `react-native-svg` supports.
- The package is `mathjax-full` 3.2.2, which is CommonJS and known to run under Metro and Hermes. MathJax 4 moved to
  `@mathjax/src` and marks `mathjax-full` as deprecated; moving is a separate change once v4 is checked on Hermes.

## Commands I will use most

```bash
pnpm --filter @rungwise/app test -- src/lesson   # the parser and renderer tests
```

## Common mistakes

- Writing `1,000` inside math: TeX treats the comma as punctuation and adds a space. Write `1{,}000`.
- Writing `%` inside math: it starts a TeX comment. Write `\%`.
- Splitting a formula over two lines in the Markdown: math never spans lines.
- Putting units in math as plain letters: `kr` becomes the variables k and r in italics. Write `\text{kr}`.

## Where to read more

- MathJax documentation: https://docs.mathjax.org/en/v3.2-latest/
- Supported TeX commands: https://docs.mathjax.org/en/v3.2-latest/input/tex/macros/index.html
