import { describe, expect, it } from "vitest";
import {
  mathQuestReleaseSchema,
  parseReleaseGradeLevels,
  parseReleaseLessons,
  parseReleaseTopics,
} from "./mathquest-release";
import { integerAceReleaseAssignmentSchema } from "./integer-ace";

describe("MathQuest release validation", () => {
  it("accepts a subject package with topics and lessons", () => {
    const result = mathQuestReleaseSchema.safeParse({
      quizId: "59eda120-1ab0-4dc7-9705-86bbc0ebb967",
      version: "2.0.0",
      title: "Fractions Pack",
      subjectId: "fractions",
      subjectTitle: "Fractions",
      gradeLevels: "5, 6",
      topicsJson: "[{\"id\":\"equivalence\",\"title\":\"Equivalent Fractions\"}]",
      lessonsJson: "[{\"title\":\"Compare Fractions\",\"learningObjectives\":[\"Compare like denominators\"]}]",
    });

    expect(result.success).toBe(true);
  });

  it("rejects unsafe subject ids and invalid versions", () => {
    expect(mathQuestReleaseSchema.safeParse({
      quizId: "59eda120-1ab0-4dc7-9705-86bbc0ebb967",
      version: "v2",
      title: "Fractions Pack",
      subjectId: "Fractions/Grade 5",
    }).success).toBe(false);
  });

  it("normalizes grade levels and injects subject metadata", () => {
    expect(parseReleaseGradeLevels("5, 6, 5")).toEqual([5, 6]);
    expect(parseReleaseTopics("[{\"title\":\"Equivalent Fractions\"}]", "fractions")).toEqual([
      { id: "fractions-topic-1", subjectId: "fractions", title: "Equivalent Fractions", order: 0 },
    ]);
    expect(parseReleaseLessons("[{\"title\":\"Compare Fractions\",\"learningObjectives\":[\"Compare\"]}]", "fractions")).toEqual([
      { id: "lesson-1", subjectId: "fractions", title: "Compare Fractions", learningObjectives: ["Compare"], order: 0 },
    ]);
  });

  it("accepts lesson PDF asset metadata within the upload limit", () => {
    const lessons = parseReleaseLessons(JSON.stringify([{ title: "Number Lines", asset: { path: "teacher-1/lesson.pdf", mimeType: "application/pdf", size: 1024 } }]), "integers");
    expect(lessons[0].asset).toMatchObject({ path: "teacher-1/lesson.pdf", mimeType: "application/pdf", size: 1024 });
  });

  it("rejects an oversized lesson image", () => {
    expect(() => parseReleaseLessons(JSON.stringify([{ title: "Number Lines", asset: { path: "teacher-1/lesson.png", mimeType: "image/png", size: 6 * 1024 * 1024 } }]), "integers")).toThrow("image is too large");
  });

  it("rejects grade levels outside the supported range", () => {
    expect(() => parseReleaseGradeLevels("0, 13")).toThrow("Grade levels");
  });

  it("requires a UUID when assigning a release to a class", () => {
    expect(integerAceReleaseAssignmentSchema.safeParse({ classId: "not-a-uuid" }).success).toBe(false);
    expect(integerAceReleaseAssignmentSchema.safeParse({ classId: "59eda120-1ab0-4dc7-9705-86bbc0ebb967" }).success).toBe(true);
  });
});
