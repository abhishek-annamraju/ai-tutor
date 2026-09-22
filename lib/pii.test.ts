import { describe, it, expect } from "vitest";
import { redactPII } from "./pii";

describe("redactPII", () => {
  it("redacts emails", () => {
    expect(redactPII("mail me at alice.b+test@example.co.uk please")).toBe(
      "mail me at [redacted email] please"
    );
  });

  it("redacts phone numbers with separators", () => {
    expect(redactPII("call (415) 555-0132")).toContain("[redacted phone]");
    expect(redactPII("call 415-555-0132")).toContain("[redacted phone]");
    expect(redactPII("call +1 415 555 0132")).toContain("[redacted phone]");
  });

  it("redacts SSNs and card-like numbers", () => {
    expect(redactPII("ssn 123-45-6789")).toContain("[redacted id]");
    expect(redactPII("card 4111 1111 1111 1111")).toContain("[redacted number]");
  });

  it("leaves ordinary math and small numbers alone", () => {
    const math = "The gradient is 0.001 and the vector is [3, 4, 5] with norm 7.07";
    expect(redactPII(math)).toBe(math);
    expect(redactPII("learning rate 1e-3, batch size 32")).toBe("learning rate 1e-3, batch size 32");
    expect(redactPII("2 + 2 = 4")).toBe("2 + 2 = 4");
  });

  it("handles empty input", () => {
    expect(redactPII("")).toBe("");
  });
});
