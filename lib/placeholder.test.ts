import { describe, expect, it } from "vitest";
import { isPlaceholder, real } from "./placeholder";

describe("placeholder guard", () => {
  it("detects bracketed tokens", () => {
    expect(isPlaceholder("[LOGPORT_REPO]")).toBe(true);
    expect(isPlaceholder(" [DARWIX_DATES] ")).toBe(true);
  });
  it("leaves real values alone", () => {
    expect(isPlaceholder("[ VIEW WORK ↗ ]")).toBe(false);
    expect(isPlaceholder("https://github.com/siddhanth-sethi")).toBe(false);
    expect(real("LogPort")).toBe("LogPort");
    expect(real("[X_URL]")).toBeUndefined();
  });
});
