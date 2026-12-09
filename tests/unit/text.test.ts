import { describe, expect, it } from "vitest";
import { normalizeText, questionKey } from "@/shared/text";

describe("normalizeText", () => {
  it("returns an empty string for empty input", () => {
    expect(normalizeText("")).toBe("");
    expect(normalizeText("   ")).toBe("");
    expect(normalizeText("\t\n  ")).toBe("");
  });

  it("collapses excessive whitespace", () => {
    expect(normalizeText("  work   authorization  ")).toBe("work authorization");
    expect(normalizeText("first\nsecond\t third")).toBe("first second third");
  });

  it("lowercases mixed case", () => {
    expect(normalizeText("Work Authorization")).toBe("work authorization");
    expect(normalizeText("UPPER lower MiXeD")).toBe("upper lower mixed");
  });

  it("replaces special characters with spaces", () => {
    expect(normalizeText("work*authorization")).toBe("work authorization");
    expect(normalizeText("have you (ever) been?")).toBe("have you ever been");
    expect(normalizeText("level:•senior")).toBe("level senior");
    expect(normalizeText("a**b::c")).toBe("a b c");
  });

  it("handles strings with only special characters", () => {
    expect(normalizeText("*:()?•")).toBe("");
  });
});

describe("questionKey", () => {
  it("returns the normalized question when there are no options", () => {
    expect(questionKey("  Work Authorization? ")).toBe("work authorization");
  });

  it("includes normalized, sorted, deduplicated options", () => {
    expect(questionKey("Auth", ["Yes ", "NO"])).toBe("auth::no|yes");
    expect(questionKey("Auth", ["B", "a", "A"])).toBe("auth::a|a|b");
  });

  it("filters out blank options", () => {
    expect(questionKey("Auth", ["", "  "])).toBe("auth");
    expect(questionKey("Auth", [])).toBe("auth");
  });

  it("normalizes the question the same way as the options", () => {
    expect(questionKey("  Have you (ever) been? ", ["Yes", "No"])).toBe(
      "have you ever been::no|yes"
    );
  });
});
