"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { initialIntegerAceReleaseState, type IntegerAceReleaseActionState } from "@/lib/validations/integer-ace";

type Quiz = { id: string; title: string };

const inputClass = "mt-2 w-full rounded-xl border bg-background px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring";
const defaultTopics = JSON.stringify([
  { id: "integer-operations", title: "Integer Operations", description: "Add, subtract, multiply, and divide integers" },
], null, 2);
const defaultLessons = JSON.stringify([
  {
    id: "lesson-1",
    topicId: "integer-operations",
    title: "Introduction to Integers",
    description: "Represent, compare, and order positive and negative numbers.",
    learningObjectives: ["Represent integers on a number line", "Compare and order integers"],
  },
], null, 2);

function previewValue(value: string) {
  if (!value.trim()) return [];
  try {
    return JSON.parse(value);
  } catch {
    return "Invalid JSON — fix this field before publishing";
  }
}

export function IntegerAceReleaseForm({
  action,
  quizzes,
}: {
  action: (state: IntegerAceReleaseActionState, formData: FormData) => Promise<IntegerAceReleaseActionState>;
  quizzes: Quiz[];
}) {
  const [state, formAction, pending] = useActionState(action, initialIntegerAceReleaseState);
  const [subjectId, setSubjectId] = useState("integers");
  const [subjectTitle, setSubjectTitle] = useState("Integers");
  const [subjectDescription, setSubjectDescription] = useState("Positive and negative numbers");
  const [gradeLevels, setGradeLevels] = useState("7");
  const [topicsJson, setTopicsJson] = useState(defaultTopics);
  const [lessonsJson, setLessonsJson] = useState(defaultLessons);
  const [releaseTitle, setReleaseTitle] = useState("MathQuest Mathematics Pack");
  const [version, setVersion] = useState("2.0.0");
  const [quizId, setQuizId] = useState("");
  const preview = useMemo(() => JSON.stringify({
    schemaVersion: 2,
    appId: "mathquest",
    subjects: [{ id: subjectId, title: subjectTitle, description: subjectDescription, gradeLevels: gradeLevels.split(",").map((level) => Number(level.trim())).filter(Boolean) }],
    topics: previewValue(topicsJson),
    lessons: previewValue(lessonsJson),
    quiz: quizzes.find((quiz) => quiz.id === quizId)?.title ?? "Select a source quiz",
  }, null, 2), [gradeLevels, lessonsJson, quizzes, quizId, subjectDescription, subjectId, subjectTitle, topicsJson]);

  return <form action={formAction} className="mt-6 space-y-6">
    {state.message ? <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{state.message}</p> : null}

    <section className="space-y-5 rounded-2xl border bg-muted/20 p-5">
      <div><h3 className="font-semibold">Release details</h3><p className="mt-1 text-sm text-muted-foreground">A release is a versioned package that students can download and use offline.</p></div>
      <label className="block text-sm font-medium">Source quiz<select name="quizId" required value={quizId} onChange={(event) => setQuizId(event.target.value)} className={inputClass}><option value="">Select a quiz</option>{quizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.title}</option>)}</select></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">Release title<input name="title" required value={releaseTitle} onChange={(event) => setReleaseTitle(event.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-medium">Version<input name="version" required pattern="[0-9]+\.[0-9]+\.[0-9]+" value={version} onChange={(event) => setVersion(event.target.value)} className={inputClass} /></label>
      </div>
    </section>

    <section className="space-y-5 rounded-2xl border bg-muted/20 p-5">
      <div><h3 className="font-semibold">Subject metadata</h3><p className="mt-1 text-sm text-muted-foreground">This catalog entry tells MathQuest which subject the release contains.</p></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">Subject id<input name="subjectId" required value={subjectId} onChange={(event) => setSubjectId(event.target.value)} placeholder="fractions" className={inputClass} /><span className="mt-1 block text-xs font-normal text-muted-foreground">Lowercase letters and hyphens only.</span></label>
        <label className="block text-sm font-medium">Subject title<input name="subjectTitle" required value={subjectTitle} onChange={(event) => setSubjectTitle(event.target.value)} placeholder="Fractions" className={inputClass} /></label>
      </div>
      <label className="block text-sm font-medium">Description<textarea name="subjectDescription" rows={2} value={subjectDescription} onChange={(event) => setSubjectDescription(event.target.value)} className={inputClass} /></label>
      <label className="block text-sm font-medium">Grade levels<input name="gradeLevels" required value={gradeLevels} onChange={(event) => setGradeLevels(event.target.value)} placeholder="5, 6" className={inputClass} /><span className="mt-1 block text-xs font-normal text-muted-foreground">Comma-separated values from 1 to 12.</span></label>
    </section>

    <label className="block text-sm font-medium">Topics JSON<textarea name="topicsJson" rows={7} value={topicsJson} onChange={(event) => setTopicsJson(event.target.value)} className={`${inputClass} font-mono text-sm`} /><span className="mt-1 block text-xs font-normal text-muted-foreground">Each topic needs a title. IDs are optional and will be generated when omitted.</span></label>
    <label className="block text-sm font-medium">Lessons JSON<textarea name="lessonsJson" rows={10} value={lessonsJson} onChange={(event) => setLessonsJson(event.target.value)} className={`${inputClass} font-mono text-sm`} /><span className="mt-1 block text-xs font-normal text-muted-foreground">Use topicId to connect a lesson and learningObjectives for teacher-facing goals.</span></label>

    <section className="rounded-2xl border bg-muted/20 p-5">
      <div className="flex items-start justify-between gap-4"><div><h3 className="font-semibold">Manifest preview</h3><p className="mt-1 text-sm text-muted-foreground">Review the package structure before publishing.</p></div><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">schema v2</span></div>
      <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-background p-4 text-xs leading-5">{preview}</pre>
    </section>

    <Button type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish MathQuest release"}</Button>
  </form>;
}
