"use client";

import { useActionState, useMemo, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadMathQuestAsset } from "@/lib/integer-ace/client-assets";
import type { MathQuestAsset } from "@/lib/integer-ace/assets";
import { initialIntegerAceReleaseState, type IntegerAceReleaseActionState } from "@/lib/validations/integer-ace";

type Quiz = { id: string; title: string };
type TopicDraft = { title: string; description: string };
type LessonDraft = { title: string; topicIndex: string; description: string; content: string; objectives: string[]; asset?: MathQuestAsset };

const inputClass = "mt-2 w-full rounded-xl border bg-background px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring";
const sectionClass = "space-y-5 rounded-2xl border bg-muted/20 p-5 sm:p-6";
const grades = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

const defaultTopics: TopicDraft[] = [{ title: "Integer Operations", description: "Add, subtract, multiply, and divide integers" }];
const defaultLessons: LessonDraft[] = [{
  title: "Introduction to Integers",
  topicIndex: "0",
  description: "Represent, compare, and order positive and negative numbers.",
  content: "",
  objectives: ["Represent integers on a number line", "Compare and order integers"],
}];

function slugify(value: string, fallback: string) {
  const slug = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || fallback;
}

export function IntegerAceReleaseForm({ action, quizzes }: {
  action: (state: IntegerAceReleaseActionState, formData: FormData) => Promise<IntegerAceReleaseActionState>;
  quizzes: Quiz[];
}) {
  const [state, formAction, pending] = useActionState(action, initialIntegerAceReleaseState);
  const [subjectTitle, setSubjectTitle] = useState("Integers");
  const [subjectDescription, setSubjectDescription] = useState("Positive and negative numbers");
  const [selectedGrades, setSelectedGrades] = useState(["7"]);
  const [topics, setTopics] = useState<TopicDraft[]>(defaultTopics);
  const [lessons, setLessons] = useState<LessonDraft[]>(defaultLessons);
  const [releaseTitle, setReleaseTitle] = useState("MathQuest Mathematics Pack");
  const [version, setVersion] = useState("1.0.0");
  const [quizId, setQuizId] = useState("");

  const subjectId = slugify(subjectTitle, "math");
  const topicsJson = useMemo(() => JSON.stringify(topics.map((topic, index) => ({
    id: slugify(topic.title, `${subjectId}-topic-${index + 1}`), title: topic.title, description: topic.description,
  }))), [subjectId, topics]);
  const lessonsJson = useMemo(() => JSON.stringify(lessons.map((lesson, index) => ({
    id: `lesson-${index + 1}`,
    topicId: topics[Number(lesson.topicIndex)] ? slugify(topics[Number(lesson.topicIndex)].title, `${subjectId}-topic-${Number(lesson.topicIndex) + 1}`) : undefined,
    title: lesson.title, description: lesson.description, content: lesson.content,
    learningObjectives: lesson.objectives.filter((objective) => objective.trim()),
    asset: lesson.asset ? { path: lesson.asset.path, mimeType: lesson.asset.mimeType, size: lesson.asset.size, name: lesson.asset.name } : undefined,
  }))), [lessons, subjectId, topics]);

  function updateTopic(index: number, patch: Partial<TopicDraft>) {
    setTopics((current) => current.map((topic, topicIndex) => topicIndex === index ? { ...topic, ...patch } : topic));
  }
  function updateLesson(index: number, patch: Partial<LessonDraft>) {
    setLessons((current) => current.map((lesson, lessonIndex) => lessonIndex === index ? { ...lesson, ...patch } : lesson));
  }
  function addLesson() {
    setLessons((current) => [...current, { title: "", topicIndex: topics.length ? "0" : "", description: "", content: "", objectives: [""] }]);
  }
  function uploadLessonNotes(index: number, file: File | undefined) {
    if (!file) return;
    if (!file.name.match(/\.(txt|md)$/i)) {
      setStateMessage("Please upload a plain text (.txt) or Markdown (.md) lesson file.");
      return;
    }
    setStateMessage(null);
    const reader = new FileReader();
    reader.onload = () => updateLesson(index, { content: typeof reader.result === "string" ? reader.result : "" });
    reader.readAsText(file);
  }
  async function uploadLessonMedia(index: number, file: File | undefined) {
    if (!file) return;
    setStateMessage(null);
    try {
      const asset = await uploadMathQuestAsset(file, "lesson");
      updateLesson(index, { asset });
    } catch (error) {
      setStateMessage(error instanceof Error ? error.message : "The lesson file could not be uploaded.");
    }
  }
  const [stateMessage, setStateMessage] = useState<string | null>(null);

  return <form action={formAction} className="mt-6 space-y-6">
    {state.message ? <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{state.message}</p> : null}
    {stateMessage ? <p role="alert" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">{stateMessage}</p> : null}

    <input type="hidden" name="subjectId" value={subjectId} />
    <input type="hidden" name="gradeLevels" value={selectedGrades.join(",")} />
    <input type="hidden" name="topicsJson" value={topicsJson} />
    <input type="hidden" name="lessonsJson" value={lessonsJson} />

    <section className={sectionClass}>
      <div><p className="font-semibold">Step 1 of 4</p><h3 className="mt-1 text-lg font-semibold">Name your learning pack</h3><p className="mt-1 text-sm text-muted-foreground">This is the title teachers and students will see. No technical setup is needed.</p></div>
      <label className="block text-sm font-medium" htmlFor="release-title">Pack name<input id="release-title" name="title" required value={releaseTitle} onChange={(event) => setReleaseTitle(event.target.value)} className={inputClass} placeholder="Grade 7 Mathematics Pack" /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium" htmlFor="release-version">Version<input id="release-version" name="version" required pattern="[0-9]+\.[0-9]+\.[0-9]+" value={version} onChange={(event) => setVersion(event.target.value)} className={inputClass} /><span className="mt-1 block text-xs font-normal text-muted-foreground">Keep 1.0.0 for your first release.</span></label>
        <label className="block text-sm font-medium" htmlFor="source-quiz">Questionnaire<select id="source-quiz" name="quizId" required value={quizId} onChange={(event) => setQuizId(event.target.value)} className={inputClass}><option value="">Choose a questionnaire</option>{quizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.title}</option>)}</select><span className="mt-1 block text-xs font-normal text-muted-foreground">Create a questionnaire first if you do not have one yet.</span></label>
      </div>
    </section>

    <section className={sectionClass}>
      <div><p className="font-semibold">Step 2 of 4</p><h3 className="mt-1 text-lg font-semibold">What subject are you teaching?</h3><p className="mt-1 text-sm text-muted-foreground">Use words your students already know. We create the technical subject code automatically.</p></div>
      <label className="block text-sm font-medium" htmlFor="subject-title">Subject name<input id="subject-title" name="subjectTitle" required value={subjectTitle} onChange={(event) => setSubjectTitle(event.target.value)} className={inputClass} placeholder="Fractions" /></label>
      <label className="block text-sm font-medium" htmlFor="subject-description">Short description<textarea id="subject-description" name="subjectDescription" rows={2} value={subjectDescription} onChange={(event) => setSubjectDescription(event.target.value)} className={inputClass} placeholder="What will students learn?" /></label>
      <fieldset><legend className="text-sm font-medium">Grade levels</legend><div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">{grades.map((grade) => <label key={grade} className={`flex cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-sm transition ${selectedGrades.includes(grade) ? "border-primary bg-primary/10 font-semibold text-primary" : "bg-background hover:border-primary/50"}`}><input className="sr-only" type="checkbox" checked={selectedGrades.includes(grade)} onChange={() => setSelectedGrades((current) => current.includes(grade) ? current.filter((item) => item !== grade) : [...current, grade])} />Grade {grade}</label>)}</div><p className="mt-2 text-xs text-muted-foreground">Choose every grade that should receive this pack.</p></fieldset>
    </section>

    <section className={sectionClass}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="font-semibold">Step 3 of 4</p><h3 className="mt-1 text-lg font-semibold">Add your topics</h3><p className="mt-1 text-sm text-muted-foreground">A topic is a big idea, such as “Fractions” or “Integer Operations”.</p></div><Button type="button" variant="outline" onClick={() => setTopics((current) => [...current, { title: "", description: "" }])}><Plus />Add topic</Button></div>
      <div className="space-y-4">{topics.map((topic, index) => <div key={`topic-${index}`} className="rounded-2xl border bg-background p-4"><div className="flex items-start justify-between gap-3"><p className="font-medium">Topic {index + 1}</p>{topics.length > 1 ? <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove topic ${index + 1}`} onClick={() => setTopics((current) => current.filter((_, topicIndex) => topicIndex !== index))}><Trash2 /></Button> : null}</div><label className="mt-3 block text-sm font-medium" htmlFor={`topic-title-${index}`}>Topic name<input id={`topic-title-${index}`} required value={topic.title} onChange={(event) => updateTopic(index, { title: event.target.value })} className={inputClass} placeholder="Integer Operations" /></label><label className="mt-3 block text-sm font-medium" htmlFor={`topic-description-${index}`}>What is this topic about? <span className="font-normal text-muted-foreground">(optional)</span><textarea id={`topic-description-${index}`} rows={2} value={topic.description} onChange={(event) => updateTopic(index, { description: event.target.value })} className={inputClass} placeholder="Add, subtract, multiply, and divide integers" /></label></div>)}</div>
    </section>

    <section className={sectionClass}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="font-semibold">Step 4 of 4</p><h3 className="mt-1 text-lg font-semibold">Add your lessons</h3><p className="mt-1 text-sm text-muted-foreground">Create a lesson from scratch or upload simple lesson notes.</p></div><Button type="button" variant="outline" onClick={addLesson}><Plus />Add lesson</Button></div>
      <div className="rounded-xl border border-dashed bg-background p-4 text-sm"><p className="font-medium">Have lesson notes already?</p><p className="mt-1 text-muted-foreground">Upload a plain text or Markdown file into a lesson. You can edit it before publishing.</p></div>
      <div className="space-y-5">{lessons.map((lesson, index) => <article key={`lesson-${index}`} className="rounded-2xl border bg-background p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-medium">Lesson {index + 1}</p><p className="mt-1 text-xs text-muted-foreground">Students see this title in the MathQuest app.</p></div>{lessons.length > 1 ? <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove lesson ${index + 1}`} onClick={() => setLessons((current) => current.filter((_, lessonIndex) => lessonIndex !== index))}><Trash2 /></Button> : null}</div>
        <label className="mt-4 block text-sm font-medium" htmlFor={`lesson-title-${index}`}>Lesson title<input id={`lesson-title-${index}`} required value={lesson.title} onChange={(event) => updateLesson(index, { title: event.target.value })} className={inputClass} placeholder="Adding Integers on a Number Line" /></label>
        <label className="mt-4 block text-sm font-medium" htmlFor={`lesson-topic-${index}`}>Topic<select id={`lesson-topic-${index}`} value={lesson.topicIndex} onChange={(event) => updateLesson(index, { topicIndex: event.target.value })} className={inputClass}><option value="">Choose a topic</option>{topics.map((topic, topicIndex) => <option key={`lesson-${index}-topic-${topicIndex}`} value={topicIndex}>{topic.title || `Topic ${topicIndex + 1}`}</option>)}</select></label>
        <label className="mt-4 block text-sm font-medium" htmlFor={`lesson-description-${index}`}>Short explanation<textarea id={`lesson-description-${index}`} required rows={3} value={lesson.description} onChange={(event) => updateLesson(index, { description: event.target.value })} className={inputClass} placeholder="Explain what students will understand after this lesson." /></label>
        <label className="mt-4 block text-sm font-medium" htmlFor={`lesson-content-${index}`}>Lesson notes <span className="font-normal text-muted-foreground">(optional)</span><textarea id={`lesson-content-${index}`} rows={4} value={lesson.content} onChange={(event) => updateLesson(index, { content: event.target.value })} className={inputClass} placeholder="Add examples, reminders, or a short teaching story." /></label>
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-primary"><Upload className="size-4" />Upload lesson notes<input type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange={(event) => { uploadLessonNotes(index, event.target.files?.[0]); event.currentTarget.value = ""; }} /><span className="font-normal text-muted-foreground">(.txt or .md)</span></label>
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium text-primary"><Upload className="size-4" />Attach PDF or lesson image<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf" className="sr-only" onChange={(event) => { void uploadLessonMedia(index, event.target.files?.[0]); event.currentTarget.value = ""; }} /><span className="font-normal text-muted-foreground">PDF up to 20 MB, image up to 5 MB</span></label>
        {lesson.asset ? <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm"><span className="truncate"><span className="font-medium">Attached:</span> {lesson.asset.name ?? lesson.asset.mimeType}</span><Button type="button" variant="ghost" size="sm" onClick={() => updateLesson(index, { asset: undefined })}>Remove</Button></div> : null}
        <fieldset className="mt-4"><legend className="text-sm font-medium">What should students be able to do?</legend><div className="mt-2 space-y-2">{lesson.objectives.map((objective, objectiveIndex) => <div key={`objective-${index}-${objectiveIndex}`} className="flex items-center gap-2"><label className="sr-only" htmlFor={`objective-${index}-${objectiveIndex}`}>Learning goal {objectiveIndex + 1}</label><input id={`objective-${index}-${objectiveIndex}`} value={objective} onChange={(event) => updateLesson(index, { objectives: lesson.objectives.map((item, itemIndex) => itemIndex === objectiveIndex ? event.target.value : item) })} className={inputClass.replace("mt-2 ", "flex-1 ")} placeholder="Compare positive and negative numbers" />{lesson.objectives.length > 1 ? <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove learning goal ${objectiveIndex + 1}`} onClick={() => updateLesson(index, { objectives: lesson.objectives.filter((_, itemIndex) => itemIndex !== objectiveIndex) })}><Trash2 /></Button> : null}</div>)}</div><Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => updateLesson(index, { objectives: [...lesson.objectives, ""] })}><Plus />Add learning goal</Button></fieldset>
      </article>)}</div>
    </section>

    <section className="rounded-2xl border bg-muted/20 p-5 sm:p-6"><div><h3 className="font-semibold">Ready to publish?</h3><p className="mt-1 text-sm text-muted-foreground">Students will receive the pack through a QR code or manual sync code.</p></div><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3"><div className="rounded-xl bg-background p-3"><dt className="text-muted-foreground">Subject</dt><dd className="mt-1 font-semibold">{subjectTitle || "Not named yet"}</dd></div><div className="rounded-xl bg-background p-3"><dt className="text-muted-foreground">Topics</dt><dd className="mt-1 font-semibold">{topics.length}</dd></div><div className="rounded-xl bg-background p-3"><dt className="text-muted-foreground">Lessons</dt><dd className="mt-1 font-semibold">{lessons.length}</dd></div></dl></section>
    <Button type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish MathQuest pack"}</Button>
  </form>;
}
