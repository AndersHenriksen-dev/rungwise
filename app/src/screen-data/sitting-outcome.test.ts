import { sittingMessage } from "./sitting-outcome";

describe("sittingMessage", () => {
  it("counts the steps left after a passed remember sitting", () => {
    expect(sittingMessage("remember", new Set(), 4)).toBe("Step 1 of 3 done. 2 more sittings open the next rung.");
  });

  it("says one sitting is left after understand", () => {
    expect(sittingMessage("understand", new Set(["remember"]), 3)).toBe(
      "Step 2 of 3 done. 1 more sitting opens the next rung.",
    );
  });

  it("says the next rung is open once apply is mastered", () => {
    expect(sittingMessage("apply", new Set(["remember", "understand", "apply"]), 4)).toBe(
      "Rung mastered. The next one on the path is open.",
    );
  });

  it("asks for a retry on 2 of 4, even when the step was mastered before", () => {
    expect(sittingMessage("understand", new Set(["remember", "understand"]), 2)).toMatch(/retry/);
  });

  it("calls a passed analyse sitting a deepening, not an unlock", () => {
    expect(sittingMessage("analyse", new Set(["remember", "understand", "apply"]), 3)).toMatch(/deepened/);
  });
});
