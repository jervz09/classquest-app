"use server";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { integerAceReleaseSchema, type IntegerAceReleaseActionState } from "@/lib/validations/integer-ace";
import { formValues, logActionError, requireActionUser } from "./shared";

type ReleaseLesson = {
  id: string;
  title: string;
  description?: string;
  content?: string;
  order: number;
};

function parseLessons(value: string | undefined): ReleaseLesson[] {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error("Lessons must be a JSON array");
  return parsed.map((item, index) => {
    if (!item || typeof item !== "object") throw new Error("Each lesson must be an object");
    const lesson = item as Record<string, unknown>;
    if (typeof lesson.title !== "string" || !lesson.title.trim()) throw new Error("Each lesson needs a title");
    return {
      id: typeof lesson.id === "string" && lesson.id.trim() ? lesson.id : `lesson-${index + 1}`,
      title: lesson.title.trim(),
      description: typeof lesson.description === "string" ? lesson.description : undefined,
      content: typeof lesson.content === "string" ? lesson.content : undefined,
      order: index,
    };
  });
}

export async function publishIntegerAceReleaseAction(
  _state: IntegerAceReleaseActionState,
  formData: FormData,
): Promise<IntegerAceReleaseActionState> {
  const fields = formValues(formData);
  const parsed = integerAceReleaseSchema.safeParse(fields);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message, fields };

  let lessons: ReleaseLesson[];
  try {
    lessons = parseLessons(parsed.data.lessonsJson);
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Invalid lessons JSON", fields };
  }

  const { supabase, user } = await requireActionUser();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .select("id, title, description, subject, questions(id, question_text, question_type, choices, correct_answer, points, order_index)")
    .eq("id", parsed.data.quizId)
    .eq("teacher_id", user.id)
    .single();

  if (quizError || !quiz) {
    logActionError("integer-ace.release.lookup", quizError, { quizId: parsed.data.quizId, userId: user.id });
    return { status: "error", message: "We couldn't find that quiz", fields };
  }

  const questions = [...(quiz.questions ?? [])].sort((a, b) => a.order_index - b.order_index).map((question) => {
    const options = Array.isArray(question.choices) ? question.choices : question.question_type === "true_false" ? ["true", "false"] : [];
    return {
      id: question.id,
      question: question.question_text,
      options,
      correctIndex: Math.max(0, options.findIndex((option) => option === question.correct_answer)),
      correctAnswer: question.correct_answer,
      points: question.points,
      order: question.order_index,
    };
  });

  const manifest = {
    schemaVersion: 1,
    appId: "integer_ace",
    teacher: { id: user.id, name: profile?.full_name ?? "Teacher" },
    lessons,
    quizzes: [{
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      subject: quiz.subject,
      questions,
    }],
  };
  const serializedManifest = JSON.stringify(manifest);
  const checksum = createHash("sha256").update(serializedManifest).digest("hex");
  const releaseId = randomUUID();
  const code = `IA-${parsed.data.version.replaceAll(".", "-")}-${randomBytes(5).toString("hex").toUpperCase()}`;
  const db = supabase as any;
  const { error: releaseError } = await db.from("integer_ace_releases").insert({
    id: releaseId,
    teacher_id: user.id,
    version: parsed.data.version,
    title: parsed.data.title,
    manifest,
    checksum,
    status: "published",
  });
  if (releaseError) {
    logActionError("integer-ace.release.create", releaseError, { releaseId, userId: user.id });
    return { status: "error", message: "We couldn't publish the Integer Ace release", fields };
  }
  const { error: codeError } = await db.from("integer_ace_sync_codes").insert({ release_id: releaseId, code });
  if (codeError) {
    logActionError("integer-ace.release.code", codeError, { releaseId, userId: user.id });
    return { status: "error", message: "The release was saved but its sync code could not be created", fields };
  }
  redirect(`/teacher/integer-ace?published=${encodeURIComponent(code)}`);
}
