import { describe, expect, it } from "vitest";
import { normalizeMathQuestScore, summarizeMathQuestAttempts } from "./analytics";

describe("MathQuest analytics", () => {
  it("summarizes completions, students, average score, and support needs", () => {
    expect(summarizeMathQuestAttempts([
      { score: 80, studentId: "student-1" },
      { score: 40, studentId: "student-1" },
      { score: 60, studentId: "student-2" },
    ])).toEqual({ completions: 3, averageScore: 60, activeStudents: 2, needsSupport: 1 });
  });

  it("returns an empty summary without inventing activity", () => {
    expect(summarizeMathQuestAttempts([])).toEqual({ completions: 0, averageScore: 0, activeStudents: 0, needsSupport: 0 });
  });

  it("normalizes legacy correct-answer counts to percentages", () => {
    expect(normalizeMathQuestScore(1, 1)).toBe(100);
    expect(normalizeMathQuestScore(3, 4)).toBe(75);
    expect(normalizeMathQuestScore(40, 1)).toBe(40);
  });
});
