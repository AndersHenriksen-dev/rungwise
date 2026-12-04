import { isDepthMastered } from "./mastery";

describe("isDepthMastered", () => {
  it("is false with fewer than 3 answers", () => {
    expect(isDepthMastered([true, true])).toBe(false);
  });

  it("is true with 3 of the last 4 correct", () => {
    expect(isDepthMastered([true, false, true, true])).toBe(true);
  });

  it("looks only at the last 4 answers", () => {
    expect(isDepthMastered([true, true, true, false, false, true, true])).toBe(false);
  });
});
