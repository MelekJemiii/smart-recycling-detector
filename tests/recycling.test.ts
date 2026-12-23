import { describe, expect, it } from "vitest";
import { classifyText, detectRecyclingCategory, getRecyclingInfo } from "../lib/recycling-data";

describe("classifyText", () => {
  it.each([
    ["Glass bottle", "glass"], // not plastic, although "bottle" alone is
    ["bottle", "plastic"],
    ["Crushed soda cans", "metal"], // regression: only exact labels used to match
    ["AA batteries", "hazardous"],
    ["cardboard boxes", "paper"],
    ["old mobile phone", "electronics"],
    ["Toucan", "unknown"], // contains "can"
    ["", "unknown"],
  ])("%s -> %s", (text, category) => {
    expect(classifyText(text)).toBe(category);
  });
});

describe("detectRecyclingCategory", () => {
  it("adds up the confidence of every label", () => {
    const labels = [
      { description: "Bottle", score: 90 },
      { description: "Glass", score: 60 },
      { description: "Wine bottle", score: 55 },
    ];
    expect(detectRecyclingCategory(labels)).toBe("glass");
  });

  it("says unknown when nothing matches", () => {
    expect(detectRecyclingCategory([{ description: "Sky", score: 99 }])).toBe("unknown");
    expect(getRecyclingInfo("unknown").instructions.length).toBeGreaterThan(0);
  });
});
