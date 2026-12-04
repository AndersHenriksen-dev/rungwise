import { DEFAULT_HUE, hexToHsv, hsvToHex, palette } from "./palette";
import tokens from "./tokens.json";

describe("palette", () => {
  it("is exactly the design tokens at the default hue", () => {
    expect(palette("light", DEFAULT_HUE)).toEqual(tokens.colors.light);
    expect(palette("dark", DEFAULT_HUE)).toEqual(tokens.colors.dark);
  });

  it("turns the accent and neutrals to a new hue, keeping saturation and value", () => {
    const blue = palette("light", 220);
    const accent = hexToHsv(blue.accent);
    const original = hexToHsv(tokens.colors.light.accent);
    expect(accent.h).toBeCloseTo(220, -1);
    expect(accent.s).toBeCloseTo(original.s, 1);
    expect(accent.v).toBeCloseTo(original.v, 1);
    expect(hexToHsv(blue.ground).h).not.toBeCloseTo(hexToHsv(tokens.colors.light.ground).h, -1);
  });

  it("keeps correct and incorrect green and red", () => {
    expect(palette("dark", 220).correct).toBe(tokens.colors.dark.correct);
    expect(palette("dark", 220).incorrect).toBe(tokens.colors.dark.incorrect);
  });

  it("puts white text on a dark accent and dark text on a light one", () => {
    expect(palette("light", 240)["on-accent"]).toBe("#ffffff");
    expect(palette("light", 60)["on-accent"]).toBe(tokens.colors.light.ink);
  });

  it("converts HSV both ways", () => {
    for (const hex of ["#e9b949", "#1b1a17", "#ffffff", "#000000", "#15803d"]) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
  });
});
