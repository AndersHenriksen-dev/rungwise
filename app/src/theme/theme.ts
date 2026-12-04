import { vars } from "nativewind";
import { useColorScheme } from "react-native";
import { usePreferences } from "@/settings/preferences";
import { type ColorName, type ColorScheme, type Palette, palette } from "./palette";

export type { ColorName, ColorScheme } from "./palette";

/** "#1d3b8f" becomes "29 59 143", the form Tailwind's `rgb(var(--x) / <alpha-value>)` needs. */
export function hexToRgbChannels(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(" ");
}

export type Theme = {
  readonly scheme: ColorScheme;
  readonly colors: Palette;
  /** Sets every colour variable. Put it on the root view, and on anything drawn outside it, such as a Modal. */
  readonly style: ReturnType<typeof vars>;
};

const themes = new Map<string, Theme>();

/** The theme for a scheme and hue, built once and reused, so the root view's style keeps its identity. */
export function themeFor(scheme: ColorScheme, hue: number): Theme {
  const key = `${scheme}:${hue}`;
  let theme = themes.get(key);
  if (theme === undefined) {
    const colors = palette(scheme, hue);
    const variables = Object.fromEntries(
      Object.entries(colors).map(([name, hex]) => [`--color-${name}`, hexToRgbChannels(hex)]),
    );
    theme = { scheme, colors, style: vars(variables) };
    themes.set(key, theme);
  }
  return theme;
}

/** The theme my settings ask for: light, dark or the system's, in my primary hue. */
export function useTheme(): Theme {
  const system = useColorScheme() === "dark" ? "dark" : "light";
  const { scheme, hue } = usePreferences();
  return themeFor(scheme === "system" ? system : scheme, hue);
}

/** One colour as hex, for the few places that cannot take a class name (SVG strokes and fills, a Switch's track). */
export function useColor(name: ColorName): string {
  return useTheme().colors[name];
}
