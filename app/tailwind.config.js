/**
 * Tailwind config for NativeWind. Every colour, radius and type size comes from src/theme/tokens.json, so the token
 * file is the single place to change the look. Colours resolve through CSS variables, which theme.ts sets per scheme.
 */
const tokens = require("./src/theme/tokens.json");

const colorNames = Object.keys(tokens.colors.light);
const colors = Object.fromEntries(colorNames.map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`]));
const px = (scale) => Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, `${value}px`]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors,
      borderRadius: px(tokens.radius),
      fontSize: px(tokens.fontSize),
    },
  },
  plugins: [],
};
