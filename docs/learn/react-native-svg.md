# react-native-svg

## What problem it solves

React Native has no `<svg>` element, so lines, curves and charts need a library. `react-native-svg` gives the SVG
elements (`Svg`, `Path`, `Polyline`, `Circle`) as native components on Android and real SVG on the web.

## Mental model

Same as SVG in a browser: a coordinate box (`width`, `height`) and shapes drawn in it. Colours are plain strings, not
class names, so they come from [theme.ts](../../app/src/theme/theme.ts)'s `color(scheme, name)`. The tech spec pairs
it with d3 helpers for scales and shapes; the stats screen does not need them yet, because a seven-point sparkline is a
few lines of arithmetic. d3 comes in when a chart needs axes or curves.

## How this repo uses it

- [app/src/stats/sparkline.tsx](../../app/src/stats/sparkline.tsx) draws the rank trend. `sparklinePoints` is a pure
  function that maps values into the box, lowest at the bottom.
- Bar charts on the stats screen are plain Views with percentage widths
  ([bar-row.tsx](../../app/src/stats/bar-row.tsx)), which need no SVG at all.

## Commands and APIs I will use most

```tsx
import Svg, { Polyline } from "react-native-svg";
<Svg width={120} height={36} accessibilityRole="image" accessibilityLabel="Rank over 7 days">
  <Polyline points="3,33 20,20 ..." fill="none" stroke={color(scheme, "ink")} strokeWidth={2.5} />
</Svg>
```

```bash
cd app && pnpm exec expo install react-native-svg   # the version that matches the SDK
```

## Common mistakes

- Using `className` for a stroke colour: SVG props take values, not classes.
- Forgetting the y axis points down: a higher value needs a smaller y.
- A chart with no `accessibilityLabel`, which a screen reader skips entirely.

## Read more

- [react-native-svg](https://github.com/software-mansion/react-native-svg)
- [Expo: react-native-svg](https://docs.expo.dev/versions/latest/sdk/svg/)
