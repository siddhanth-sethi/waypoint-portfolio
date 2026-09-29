import { describe, expect, it } from "vitest";
import { commissionInput, createLimiter, renderEmail } from "./commission";

const valid = {
  name: "Ada",
  email: "ada@example.com",
  type: "UI/UX design",
  budget: "Not sure yet",
  timeline: "Flexible",
  message: "A dashboard redesign for an internal analytics tool, about six screens.",
  company: "",
};

describe("commission input", () => {
  it("accepts a real submission", () => {
    expect(commissionInput.safeParse(valid).success).toBe(true);
  });
  it("rejects a filled honeypot", () => {
    const r = commissionInput.safeParse({ ...valid, company: "Spam Inc" });
    expect(r.success).toBe(false);
  });
  it("rejects a bad email and a thin message", () => {
    const r = commissionInput.safeParse({ ...valid, email: "nope", message: "hi" });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(r.error.issues.map((i) => i.path[0]).sort()).toEqual(["email", "message"]);
  });
  it("renders a plain-text email with every field", () => {
    const text = renderEmail(commissionInput.parse(valid));
    for (const v of ["Ada", "ada@example.com", "UI/UX design", "Not sure yet", "Flexible"])
      expect(text).toContain(v);
  });
});

describe("limiter", () => {
  it("allows max hits per window, then blocks, then recovers", () => {
    const allow = createLimiter(2, 1000);
    expect(allow("ip", 0)).toBe(true);
    expect(allow("ip", 10)).toBe(true);
    expect(allow("ip", 20)).toBe(false);
    expect(allow("other", 20)).toBe(true);
    expect(allow("ip", 1011)).toBe(true);
  });
});
