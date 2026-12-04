import tokens from "./tokens.json";

/**
 * The colours for any primary hue. The tokens in `tokens.json` are the palette for the default hue; every other hue
 * keeps each token's saturation and value in HSV and turns its hue by the same amount, so the neutrals stay as
 * faintly tinted as before, the accent keeps its strength, and any hue works. Correct and incorrect stay green and
 * red whatever the hue, because they carry meaning.
 */
export type ColorScheme = "light" | "dark";
export type ColorName = keyof typeof tokens.colors.light;
export type Palette = Record<ColorName, string>;

type Hsv = { readonly h: number; readonly s: number; readonly v: number };

/** Colours that keep their own hue. */
const FIXED: ReadonlySet<ColorName> = new Set([
  "correct",
  "correct-soft",
  "on-correct-soft",
  "incorrect",
  "incorrect-soft",
  "on-incorrect-soft",
]);

export function hexToHsv(hex: string): Hsv {
  const value = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => channel / 255) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta > 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[channel(5), channel(3), channel(1)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** The hue of the default accent, which the tokens were designed around. */
export const DEFAULT_HUE = Math.round(hexToHsv(tokens.colors.light.accent).h);

/** Relative luminance (WCAG), to pick dark or light text on the accent. */
function luminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((c) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Every colour token for a scheme and a primary hue in degrees. */
export function palette(scheme: ColorScheme, hue: number): Palette {
  const shift = hue - DEFAULT_HUE;
  const base = tokens.colors[scheme];
  const entries = Object.entries(base).map(([name, hex]) => {
    if (shift === 0 || FIXED.has(name as ColorName)) return [name, hex];
    const hsv = hexToHsv(hex);
    return [name, hsvToHex({ ...hsv, h: (hsv.h + shift + 360) % 360 })];
  });
  const colors = Object.fromEntries(entries) as Palette;
  // Dark or white text on the accent, whichever contrasts more: they tie at a luminance of about 0.18.
  colors["on-accent"] = luminance(colors.accent) > 0.18 ? tokens.colors.light.ink : "#ffffff";
  return colors;
}
