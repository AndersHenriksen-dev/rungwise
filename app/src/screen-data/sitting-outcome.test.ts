import { sittingMessage } from "./sitting-outcome";

describe("sittingMessage", () => {
  it("counts the steps left after a passed remember sitting", () => {
    expect(sittingMessage("remember", new Set(["remember"]))).toBe(
      "Step 1 of 3 done. 2 more sittings open the next rung.",
    );
  });

  it("says one sitting is left after understand", () => {
    expect(sittingMessage("understand", new Set(["remember", "understand"]))).toBe(
      "Step 2 of 3 done. 1 more sitting opens the next rung.",
    );
  });

  it("says the next rung is open once apply is mastered", () => {
    expect(sittingMessage("apply", new Set(["remember", "understand", "apply"]))).toBe(
      "Rung mastered. The next one on the path is open.",
    );
  });

  it("asks for a retry when the sitting did not pass its step", () => {
    expect(sittingMessage("understand", new Set(["remember"]))).toMatch(/retry/);
  });

  it("calls a passed analyse sitting a deepening, not an unlock", () => {
    expect(sittingMessage("analyse", new Set(["remember", "understand", "apply", "analyse"]))).toMatch(/deepened/);
  });
});
