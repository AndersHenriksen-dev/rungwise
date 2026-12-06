import { markCleared, rungKey, takeCleared } from "./just-cleared";

describe("just cleared", () => {
  afterEach(() => {
    takeCleared();
  });

  it("hands the cleared rung to the path once", () => {
    markCleared(rungKey("lesson", "percentages"));
    expect(takeCleared()).toBe("lesson:percentages");
    expect(takeCleared()).toBeNull();
  });

  it("tells a lesson and a checkpoint with the same id apart", () => {
    expect(rungKey("lesson", "x")).not.toBe(rungKey("checkpoint", "x"));
  });
});
