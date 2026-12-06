import { applyKey, MAX_ENTRY_LENGTH } from "./number-pad";

describe("applyKey", () => {
  it("appends digits", () => {
    expect(applyKey("12", "3")).toBe("123");
  });

  it("replaces a lone zero instead of leading with it", () => {
    expect(applyKey("0", "7")).toBe("7");
  });

  it("starts a decimal with a zero and allows only one point", () => {
    expect(applyKey("", ".")).toBe("0.");
    expect(applyKey("1.5", ".")).toBe("1.5");
  });

  it("deletes the last character", () => {
    expect(applyKey("123", "delete")).toBe("12");
  });

  it("stops at the maximum length", () => {
    const full = "9".repeat(MAX_ENTRY_LENGTH);
    expect(applyKey(full, "1")).toBe(full);
  });

  it("adds and removes a leading minus with the sign key", () => {
    expect(applyKey("12", "sign")).toBe("-12");
    expect(applyKey("-12", "sign")).toBe("12");
    expect(applyKey("", "sign")).toBe("-");
  });

  it("types digits after the minus as it would without it", () => {
    expect(applyKey("-", "5")).toBe("-5");
    expect(applyKey("-0", "7")).toBe("-7");
    expect(applyKey("-", ".")).toBe("-0.");
    expect(applyKey("-12", "delete")).toBe("-1");
  });

  it("does not count the minus towards the maximum length", () => {
    const full = `-${"9".repeat(MAX_ENTRY_LENGTH - 1)}`;
    expect(applyKey(full, "1")).toBe(`${full}1`);
  });
});
