# NativeWind and Tailwind

## What problem it solves

React Native has no CSS. Every style is a JavaScript object passed to `style`, usually built with
`StyleSheet.create` far from the element it styles. That works, but changing a spacing or colour means jumping between
the markup and a style block, and a design system ends up as scattered numbers. NativeWind lets me write Tailwind class
names (`className="rounded-lg bg-surface px-4"`) on React Native components, so the style sits on the element and every
value comes from one theme.

## Mental model

Tailwind is a fixed vocabulary of small classes, each setting one or two properties (`px-4` is horizontal padding of
16 px). The theme in `tailwind.config.js` decides what the names mean. NativeWind does the rest at build time:

```text
className="bg-ink px-4"  ──Babel (jsxImportSource)──>  component wrapped to read className
global.css + config      ──Metro (withNativeWind)───>  a table: class name -> React Native style object
at runtime               ──────────────────────────>  className looked up, style passed on
```

Colours here are CSS variables (`rgb(var(--color-ink) / <alpha-value>)`). The root view sets the variables for the light
or dark scheme with NativeWind's `vars()`, so one class name gives the right colour in both.

## How this repo uses it

- [app/src/theme/tokens.json](../../app/src/theme/tokens.json) is the one token file: colours for light and dark,
  radii and type sizes.
- [app/tailwind.config.js](../../app/tailwind.config.js) builds the Tailwind theme from the tokens.
- [app/src/theme/theme.ts](../../app/src/theme/theme.ts) turns the tokens into the variables the root view sets, and
  gives raw hex colours to the few places that cannot take a class (SVG strokes).
- [app/babel.config.js](../../app/babel.config.js) and [app/metro.config.js](../../app/metro.config.js) wire NativeWind
  into the build; [app/src/global.css](../../app/src/global.css) holds the three Tailwind directives.
- [app/src/app/_layout.tsx](../../app/src/app/_layout.tsx) imports `global.css` once and sets the theme on the root.

## Commands and APIs I will use most

```tsx
<View className="flex-1 gap-3 bg-ground px-5" />              // layout, spacing, colour
<Text className={`text-base ${done ? "text-muted" : "text-ink"}`} />  // conditional classes
<View style={themeStyle("dark")} />                            // switch every colour variable
```

```bash
pnpm --filter @rungwise/app start --clear   # restart Metro after a tailwind.config.js change
```

## Common mistakes

- A token name that is also a Tailwind utility. A colour called `right` makes `text-right` set the colour as well as
  the alignment, which is why the answer colours are `correct` and `incorrect`.
- Building class names from parts (`"bg-" + name`). Tailwind finds classes by scanning the source for whole names, so
  a built name never gets generated. Write the full class in a lookup table instead.
- Expecting `className` on third-party components. NativeWind wraps React Native's own components; others, such as
  `SafeAreaView` from `react-native-safe-area-context`, need `cssInterop` or a styled inner `View`.
- Changing `tailwind.config.js` and wondering why nothing changed: Metro caches the compiled styles, so restart with
  `--clear`.

## Read more

- [NativeWind installation for Expo](https://www.nativewind.dev/docs/getting-started/installation) (v4, the stable line)
- [Tailwind CSS v3 docs](https://v3.tailwindcss.com/docs/utility-first)
