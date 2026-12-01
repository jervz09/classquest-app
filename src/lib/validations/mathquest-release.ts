import { z } from "zod";
import { MAX_IMAGE_BYTES, MAX_PDF_BYTES } from "../integer-ace/assets";

const assetSchema = z.object({
  path: z.string().trim().min(1).max(500),
  mimeType: z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]),
  size: z.coerce.number().int().positive().max(20 * 1024 * 1024),
  name: z.string().trim().max(255).optional(),
}).superRefine((asset, context) => {
  const limit = asset.mimeType === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (asset.size > limit) context.addIssue({ code: "custom", message: `The ${asset.mimeType === "application/pdf" ? "PDF" : "image"} is too large` });
});

const subjectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase subject id such as fractions");

export const mathQuestReleaseSchema = z.object({
  quizId: z.uuid(),
  version: z.string().trim().regex(/^\d+\.\d+\.\d+$/, "Use semantic versioning such as 1.0.0"),
  title: z.string().trim().min(1).max(160),
  subjectId: subjectIdSchema.default("integers"),
  subjectTitle: z.string().trim().min(1).max(120).default("Integers"),
  subjectDescription: z.string().trim().max(500).default(""),
  gradeLevels: z.string().trim().default("7"),
  topicsJson: z.string().trim().optional(),
  lessonsJson: z.string().trim().optional(),
});

export type MathQuestReleaseFields = z.infer<typeof mathQuestReleaseSchema>;

export type ReleaseTopic = {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  order: number;
};

export type ReleaseLesson = {
  id: string;
  subjectId: string;
  topicId?: string;
  title: string;
  description?: string;
  content?: string;
  learningObjectives: string[];
  asset?: z.infer<typeof assetSchema>;
  order: number;
};

function slug(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function parseJsonArray(value: string | undefined, label: string): Record<string, unknown>[] {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error(`${label} must be a JSON array`);
  return parsed.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Each ${label.toLowerCase().replace(/s$/, "")} must be an object`);
    }
    return item as Record<string, unknown>;
  });
}

export function parseReleaseGradeLevels(value: string): number[] {
  const levels = value
    .split(",")
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isInteger(item));
  if (!levels.length || levels.some((level) => level < 1 || level > 12)) {
    throw new Error("Grade levels must be comma-separated numbers from 1 to 12");
  }
  return [...new Set(levels)];
}

export function parseReleaseTopics(value: string | undefined, subjectId: string): ReleaseTopic[] {
  return parseJsonArray(value, "Topics").map((item, index) => {
    if (typeof item.title !== "string" || !item.title.trim()) {
      throw new Error("Each topic needs a title");
    }
    return {
      id: slug(item.id, `${subjectId}-topic-${index + 1}`),
      subjectId,
      title: item.title.trim(),
      description: typeof item.description === "string" ? item.description.trim() : undefined,
      order: index,
    };
  });
}

export function parseReleaseLessons(value: string | undefined, subjectId: string): ReleaseLesson[] {
  return parseJsonArray(value, "Lessons").map((item, index) => {
    if (typeof item.title !== "string" || !item.title.trim()) {
      throw new Error("Each lesson needs a title");
    }
    const rawObjectives = item.learningObjectives;
    const learningObjectives = Array.isArray(rawObjectives)
      ? rawObjectives.filter((objective): objective is string => typeof objective === "string" && objective.trim().length > 0).map((objective) => objective.trim())
      : [];
    return {
      id: slug(item.id, `lesson-${index + 1}`),
      subjectId,
      topicId: typeof item.topicId === "string" && item.topicId.trim() ? item.topicId.trim() : undefined,
      title: item.title.trim(),
      description: typeof item.description === "string" ? item.description.trim() : undefined,
      content: typeof item.content === "string" ? item.content : undefined,
      learningObjectives,
      asset: item.asset && typeof item.asset === "object" && !Array.isArray(item.asset) ? assetSchema.parse(item.asset) : undefined,
      order: index,
    };
  });
}
