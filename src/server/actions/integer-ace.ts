"use server";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { integerAceReleaseAssignmentSchema, type IntegerAceReleaseActionState, type IntegerAceReleaseAssignmentActionState } from "@/lib/validations/integer-ace";
import { mathQuestReleaseSchema, parseReleaseGradeLevels, parseReleaseLessons, parseReleaseTopics } from "@/lib/validations/mathquest-release";
import type { IntegerAceDb } from "@/lib/integer-ace/db";
import { MATHQUEST_ASSET_BUCKET } from "@/lib/integer-ace/assets";
import { formValues, logActionError, requireActionUser } from "./shared";

export async function publishIntegerAceReleaseAction(
  _state: IntegerAceReleaseActionState,
  formData: FormData,
): Promise<IntegerAceReleaseActionState> {
  const fields = formValues(formData);
  const parsed = mathQuestReleaseSchema.safeParse(fields);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message, fields };

  let content: {
    gradeLevels: number[];
    topics: ReturnType<typeof parseReleaseTopics>;
    lessons: ReturnType<typeof parseReleaseLessons>;
  };
  try {
    content = {
      gradeLevels: parseReleaseGradeLevels(parsed.data.gradeLevels),
      topics: parseReleaseTopics(parsed.data.topicsJson, parsed.data.subjectId),
      lessons: parseReleaseLessons(parsed.data.lessonsJson, parsed.data.subjectId),
    };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Invalid release content", fields };
  }

  const { supabase, user } = await requireActionUser();
  const invalidLessonAsset = content.lessons.find((lesson) => lesson.asset && !lesson.asset.path.startsWith(`${user.id}/`));
  if (invalidLessonAsset) return { status: "error", message: "One lesson attachment does not belong to this teacher", fields };
  const lessonContent = content.lessons.map((lesson) => lesson.asset ? {
    ...lesson,
    asset: { ...lesson.asset, url: supabase.storage.from(MATHQUEST_ASSET_BUCKET).getPublicUrl(lesson.asset.path).data.publicUrl },
  } : lesson);
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .select("id, title, description, subject, questions(id, question_text, question_type, choices, correct_answer, points, order_index, image_path)")
    .eq("id", parsed.data.quizId)
    .eq("teacher_id", user.id)
    .single();

  if (quizError || !quiz) {
    logActionError("integer-ace.release.lookup", quizError, { quizId: parsed.data.quizId, userId: user.id });
    return { status: "error", message: "We couldn't find that quiz", fields };
  }

  const invalidQuestionAsset = (quiz.questions ?? []).find((question) => question.image_path && !question.image_path.startsWith(`${user.id}/`));
  if (invalidQuestionAsset) return { status: "error", message: "One questionnaire image does not belong to this teacher", fields };

  const questions = [...(quiz.questions ?? [])].sort((a, b) => a.order_index - b.order_index).map((question) => {
    const options = Array.isArray(question.choices) ? question.choices : question.question_type === "true_false" ? ["true", "false"] : [];
    const imageUrl = question.image_path ? supabase.storage.from(MATHQUEST_ASSET_BUCKET).getPublicUrl(question.image_path).data.publicUrl : undefined;
    return {
      id: question.id,
      question: question.question_text,
      options,
      correctIndex: Math.max(0, options.findIndex((option) => option === question.correct_answer)),
      correctAnswer: question.correct_answer,
      points: question.points,
      order: question.order_index,
      image: imageUrl,
      imageAsset: question.image_path ? { path: question.image_path, url: imageUrl, mimeType: "image/*" } : undefined,
    };
  });

  const manifest = {
    schemaVersion: 2,
    appId: "mathquest",
    teacher: { id: user.id, name: profile?.full_name ?? "Teacher" },
    subjects: [{
      id: parsed.data.subjectId,
      title: parsed.data.subjectTitle,
      description: parsed.data.subjectDescription || undefined,
      gradeLevels: content.gradeLevels,
      available: true,
      order: 0,
    }],
    topics: content.topics,
    lessons: lessonContent,
    quizzes: [{
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      subject: quiz.subject,
      subjectId: parsed.data.subjectId,
      topicId: content.topics[0]?.id,
      questions,
    }],
  };
  const serializedManifest = JSON.stringify(manifest);
  const checksum = createHash("sha256").update(serializedManifest).digest("hex");
  const releaseId = randomUUID();
  const code = `IA-${parsed.data.version.replaceAll(".", "-")}-${randomBytes(5).toString("hex").toUpperCase()}`;
  const db = supabase as unknown as IntegerAceDb;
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

export async function assignIntegerAceReleaseAction(
  releaseId: string,
  _state: IntegerAceReleaseAssignmentActionState,
  formData: FormData,
): Promise<IntegerAceReleaseAssignmentActionState> {
  const parsed = integerAceReleaseAssignmentSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };

  const { supabase, user } = await requireActionUser();
  const db = supabase as unknown as IntegerAceDb;
  const { error } = await db.from("integer_ace_release_assignments").insert({
    release_id: releaseId,
    class_id: parsed.data.classId,
    teacher_id: user.id,
  });
  if (error) {
    const duplicate = error.code === "23505";
    logActionError("integer-ace.release.assign", error, { releaseId, classId: parsed.data.classId, userId: user.id });
    return { status: "error", message: duplicate ? "This release is already assigned to that class" : "We couldn't assign the release" };
  }
  revalidatePath("/teacher/integer-ace");
  return { status: "idle", message: "Release assigned to class" };
}

export async function removeIntegerAceReleaseAssignment(assignmentId: string) {
  const { supabase, user } = await requireActionUser();
  const db = supabase as unknown as IntegerAceDb;
  const { error } = await db.from("integer_ace_release_assignments").delete().eq("id", assignmentId);
  if (error) logActionError("integer-ace.release.unassign", error, { assignmentId, userId: user.id });
  revalidatePath("/teacher/integer-ace");
}
