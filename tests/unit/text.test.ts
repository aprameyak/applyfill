import { describe, expect, it } from "vitest";
import { normalizeText, questionKey } from "@/shared/text";

describe("normalizeText", () => {
  it("lowercases mixed case", () => {
    expect(normalizeText("Senior Software Engineer")).toBe("senior software engineer");
  });

  it("replaces punctuation used as field separators with spaces", () => {
    expect(normalizeText("First Name: Ada")).toBe("first name ada");
    expect(normalizeText("City (Home)")).toBe("city home");
    expect(normalizeText("Phone?")).toBe("phone");
    expect(normalizeText("A*B•C")).toBe("a b c");
  });

  it("collapses excessive whitespace", () => {
    expect(normalizeText("  lots   of\t\tspaces\n\nhere  ")).toBe("lots of spaces here");
  });

  it("trims leading and trailing whitespace", () => {
    expect(normalizeText("   padded   ")).toBe("padded");
  });

  it("handles empty and whitespace-only strings", () => {
    expect(normalizeText("")).toBe("");
    expect(normalizeText("   ")).toBe("");
  });

  it("keeps other special characters intact", () => {
    expect(normalizeText("C++ Developer")).toBe("c++ developer");
    expect(normalizeText("Node.js & React")).toBe("node.js & react");
    expect(normalizeText("Ada's Résumé")).toBe("ada's résumé");
  });
});

describe("questionKey", () => {
  it("normalizes the question", () => {
    expect(questionKey("First Name:")).toBe("first name");
  });

  it("sorts options so key order does not matter", () => {
    const a = questionKey("Work authorization", ["No", "Yes"]);
    const b = questionKey("Work authorization", ["Yes", "No"]);
    expect(a).toBe(b);
    expect(a).toBe("work authorization::no|yes");
  });

  it("filters out empty and whitespace-only options", () => {
    expect(questionKey("Q", ["A", "", "  ", "B"])).toBe("q::a|b");
  });

  it("omits the options segment when there are no options", () => {
    expect(questionKey("Question")).toBe("question");
    expect(questionKey("Question", [])).toBe("question");
  });
});
