import { z } from "zod";

export const integerAceReleaseSchema = z.object({
  quizId: z.uuid(),
  version: z.string().trim().regex(/^\d+\.\d+\.\d+$/, "Use semantic versioning such as 1.0.0"),
  title: z.string().trim().min(1).max(160),
  lessonsJson: z.string().trim().optional(),
});

export type IntegerAceReleaseActionState = {
  status: "idle" | "error";
  message?: string;
  fields?: Record<string, string>;
};

export const initialIntegerAceReleaseState: IntegerAceReleaseActionState = { status: "idle" };
