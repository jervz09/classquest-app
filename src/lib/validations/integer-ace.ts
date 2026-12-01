import { mathQuestReleaseSchema } from "./mathquest-release";
import { z } from "zod";

// Kept as an alias so existing imports and the legacy route remain stable.
export const integerAceReleaseSchema = mathQuestReleaseSchema;

export type IntegerAceReleaseActionState = {
  status: "idle" | "error";
  message?: string;
  fields?: Record<string, string>;
};

export const initialIntegerAceReleaseState: IntegerAceReleaseActionState = { status: "idle" };

export const integerAceReleaseAssignmentSchema = z.object({
  classId: z.uuid(),
});

export type IntegerAceReleaseAssignmentActionState = {
  status: "idle" | "error";
  message?: string;
};

export const initialIntegerAceReleaseAssignmentState: IntegerAceReleaseAssignmentActionState = { status: "idle" };
