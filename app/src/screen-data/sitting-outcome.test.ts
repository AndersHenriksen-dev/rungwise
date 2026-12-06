import { sittingBanner, sittingMessage } from "./sitting-outcome";

describe("sittingMessage", () => {
  it("says the next rung is open after the first passed sitting", () => {
    expect(sittingMessage("remember", new Set(), 3)).toBe("Rung passed. The next one on the path is open.");
  });

  it("says the same when the log already holds this sitting's answers", () => {
    expect(sittingMessage("remember", new Set(["remember"]), 4)).toBe("Rung passed. The next one on the path is open.");
  });

  it("calls a later passed sitting a deepening", () => {
    expect(sittingMessage("understand", new Set(["remember"]), 4)).toBe("Rung deepened to level 2 of 5.");
  });

  it("asks for a retry on 2 of 4", () => {
    expect(sittingMessage("remember", new Set(["remember"]), 2)).toMatch(/retry/);
  });
});

describe("sittingBanner", () => {
  it("clears the rung on the first pass", () => {
    expect(sittingBanner("remember", new Set(), 3)).toBe("Rung cleared!");
    expect(sittingBanner("remember", new Set(["remember"]), 4)).toBe("Rung cleared!");
  });

  it("levels up a rung already passed at another depth", () => {
    expect(sittingBanner("understand", new Set(["remember"]), 4)).toBe("Level up!");
  });

  it("has no banner for a failed sitting", () => {
    expect(sittingBanner("remember", new Set(), 2)).toBeUndefined();
  });
});
