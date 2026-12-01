"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Upload } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { uploadMathQuestAsset } from "@/lib/integer-ace/client-assets";
import { initialQuizState, type QuizActionState } from "@/lib/validations/quiz";

type Action = (state: QuizActionState, formData: FormData) => Promise<QuizActionState>;
const input = "h-11 w-full rounded-xl border bg-background px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring";
function Submit({ children }: { children: React.ReactNode }) { const { pending } = useFormStatus(); return <Button disabled={pending}>{pending ? "Saving…" : children}</Button>; }
function Message({ state }: { state: QuizActionState }) { return state.message ? <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{state.message}</p> : null; }

type QuizDefaults = { title?: string; description?: string | null; subject?: string | null; difficulty?: string; game_mode?: string };
export function QuizForm({ action, defaults = {}, submitLabel }: { action: Action; defaults?: QuizDefaults; submitLabel: string }) {
  const [state, formAction] = useActionState(action, initialQuizState); const value = (key: string, fallback = "") => state.fields?.[key] ?? fallback;
  return <form action={formAction} className="space-y-5"><Message state={state} /><label className="block space-y-2"><span className="text-sm font-medium">Title</span><input className={input} name="title" required maxLength={150} defaultValue={value("title", defaults.title)} /></label><label className="block space-y-2"><span className="text-sm font-medium">Description <span className="text-muted-foreground">(optional)</span></span><textarea className="min-h-24 w-full rounded-xl border bg-background p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" name="description" maxLength={2000} defaultValue={value("description", defaults.description ?? "")} /></label><label className="block space-y-2"><span className="text-sm font-medium">Subject <span className="text-muted-foreground">(optional)</span></span><input className={input} name="subject" maxLength={100} defaultValue={value("subject", defaults.subject ?? "")} /></label><div className="grid gap-5 sm:grid-cols-2"><label className="block space-y-2"><span className="text-sm font-medium">Difficulty</span><select className={input} name="difficulty" defaultValue={value("difficulty", defaults.difficulty ?? "medium")}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label><label className="block space-y-2"><span className="text-sm font-medium">Game mode</span><select className={input} name="gameMode" defaultValue={value("gameMode", defaults.game_mode ?? "classic")}><option value="classic">Classic</option><option value="time_attack">Time Attack</option><option value="survival">Survival</option></select></label></div><Submit>{submitLabel}</Submit></form>;
}

type QuestionDefaults = { question_text?: string; question_type?: "multiple_choice" | "true_false"; choices?: unknown; correct_answer?: string; points?: number; image_path?: string | null };
export function QuestionForm({ action, defaults = {}, submitLabel }: { action: Action; defaults?: QuestionDefaults; submitLabel: string }) {
  const [state, formAction] = useActionState(action, initialQuizState);
  const [type, setType] = useState(state.fields?.questionType ?? defaults.question_type ?? "multiple_choice");
  const defaultChoices = Array.isArray(defaults.choices) ? defaults.choices.filter((item): item is string => typeof item === "string") : [];
  const [choices, setChoices] = useState([0, 1, 2, 3].map((index) => defaultChoices[index] ?? ""));
  const [correctAnswer, setCorrectAnswer] = useState(defaults.correct_answer ?? "");
  const [imagePath, setImagePath] = useState(defaults.image_path ?? "");
  const [imageName, setImageName] = useState(defaults.image_path ? "Existing question image" : "");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const value = (key: string, fallback = "") => state.fields?.[key] ?? fallback;

  function updateChoice(index: number, choice: string) {
    setChoices((current) => current.map((item, choiceIndex) => choiceIndex === index ? choice : item));
    if (correctAnswer === choices[index]) setCorrectAnswer(choice);
  }
  async function uploadQuestionImage(file: File | undefined) {
    if (!file) return;
    setUploadingImage(true);
    try {
      const asset = await uploadMathQuestAsset(file, "question");
      setImagePath(asset.path);
      setImageName(asset.name ?? "Question image");
      setImageUrl(asset.url ?? "");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "The question image could not be uploaded.");
    } finally {
      setUploadingImage(false);
    }
  }

  return <form action={formAction} className="space-y-5"><Message state={state} />
    <input type="hidden" name="imagePath" value={imagePath} />
    <label className="block space-y-2"><span className="text-sm font-medium">Write the question</span><textarea className="min-h-28 w-full rounded-xl border bg-background p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" name="questionText" required maxLength={2000} defaultValue={value("questionText", defaults.question_text)} placeholder="Example: Which number is greater, -3 or -8?" /><span className="block text-xs text-muted-foreground">Use a complete sentence so students know exactly what to answer.</span></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block space-y-2"><span className="text-sm font-medium">Answer type</span><select className={input} name="questionType" value={type} onChange={(event) => { const nextType = event.target.value as "multiple_choice" | "true_false"; setType(nextType); setCorrectAnswer(nextType === "true_false" ? "true" : ""); }}><option value="multiple_choice">Multiple choice</option><option value="true_false">True or False</option></select></label><label className="block space-y-2"><span className="text-sm font-medium">Points</span><input className={input} name="points" type="number" min={1} max={100} defaultValue={value("points", String(defaults.points ?? 10))} required /></label></div>
    {type === "multiple_choice" ? <fieldset className="space-y-3"><legend className="text-sm font-medium">Answer choices <span className="font-normal text-muted-foreground">Choose the circle beside the correct answer.</span></legend>{[0, 1, 2, 3].map((index) => <div key={index} className="flex items-center gap-2"><label className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border bg-background has-[:checked]:border-primary has-[:checked]:bg-primary/10" title={`Mark choice ${index + 1} as correct`}><span className="sr-only">Mark choice {index + 1} as correct</span><input type="radio" name="correctAnswer" value={choices[index]} checked={Boolean(choices[index]) && correctAnswer === choices[index]} onChange={(event) => setCorrectAnswer(event.target.value)} required={index === 0} disabled={!choices[index]} /></label><label className="flex-1"><span className="sr-only">Choice {index + 1}{index > 1 ? " optional" : ""}</span><input className={input} name={`choice${index + 1}`} required={index < 2} value={choices[index]} onChange={(event) => updateChoice(index, event.target.value)} placeholder={`Choice ${index + 1}${index > 1 ? " (optional)" : ""}`} /></label></div>)}</fieldset> : <label className="block space-y-2"><span className="text-sm font-medium">Correct answer</span><select className={input} name="correctAnswer" value={correctAnswer || "true"} onChange={(event) => setCorrectAnswer(event.target.value)}><option value="true">True</option><option value="false">False</option></select></label>}
    <section className="rounded-xl border border-dashed bg-muted/20 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-medium">Question image <span className="font-normal text-muted-foreground">(optional)</span></p><p className="mt-1 text-xs text-muted-foreground">Add a diagram, number line, or visual clue. JPG, PNG, or WebP up to 5 MB.</p></div><label className="flex cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium"><Upload className="size-4" />{uploadingImage ? "Uploading…" : "Choose image"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploadingImage} onChange={(event) => { void uploadQuestionImage(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label></div>{imageName ? <div className="mt-3 flex items-center gap-3 text-sm"><span className="truncate">Attached: {imageName}</span>{imageUrl ? <Image src={imageUrl} alt="Question preview" width={48} height={48} unoptimized className="size-12 rounded-lg border object-cover" /> : null}<Button type="button" variant="ghost" size="sm" onClick={() => { setImagePath(""); setImageName(""); setImageUrl(""); }}>Remove</Button></div> : null}</section>
    <Submit>{submitLabel}</Submit>
  </form>;
}

export function AssignmentForm({ action, classes }: { action: Action; classes: { id: string; name: string }[] }) {
  const [state, formAction] = useActionState(action, initialQuizState);
  return <form action={formAction} className="space-y-4"><Message state={state} /><label className="block space-y-2"><span className="text-sm font-medium">Class</span><select className={input} name="classId" required defaultValue={state.fields?.classId ?? ""}><option value="" disabled>Select a class</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="block space-y-2"><span className="text-sm font-medium">Due date <span className="text-muted-foreground">(optional)</span></span><input className={input} name="dueAt" type="datetime-local" defaultValue={state.fields?.dueAt} /></label><Submit>Assign quiz</Submit></form>;
}
