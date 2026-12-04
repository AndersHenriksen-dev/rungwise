import { vars } from "nativewind";
import tokens from "./tokens.json";

export type ColorScheme = "light" | "dark";
export type ColorName = keyof typeof tokens.colors.light;

/** "#1d3b8f" becomes "29 59 143", the form Tailwind's `rgb(var(--x) / <alpha-value>)` needs. */
export function hexToRgbChannels(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(" ");
}

function schemeVariables(scheme: ColorScheme): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens.colors[scheme]).map(([name, hex]) => [`--color-${name}`, hexToRgbChannels(hex)]),
  );
}

const THEMES = { light: vars(schemeVariables("light")), dark: vars(schemeVariables("dark")) };

/** The style that sets every colour variable for a scheme. Put it on the root view. */
export function themeStyle(scheme: ColorScheme) {
  return THEMES[scheme];
}

/** A raw hex colour, for the few places that cannot take a class name (SVG strokes and fills). */
export function color(scheme: ColorScheme, name: ColorName): string {
  return tokens.colors[scheme][name];
}
