import { describe, expect, it } from "vitest";
import { isPlaceholder, real } from "./placeholder";

describe("placeholder guard", () => {
  it("detects bracketed tokens", () => {
    expect(isPlaceholder("[LOGSTREAM_REPO]")).toBe(true);
    expect(isPlaceholder(" [DARWIX_DATES] ")).toBe(true);
  });
  it("leaves real values alone", () => {
    expect(isPlaceholder("[ VIEW MISSIONS ↗ ]")).toBe(false);
    expect(isPlaceholder("https://github.com/siddhanth-sethi")).toBe(false);
    expect(real("LogStream")).toBe("LogStream");
    expect(real("[X_URL]")).toBeUndefined();
  });
});
