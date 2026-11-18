"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { initialIntegerAceReleaseState, type IntegerAceReleaseActionState } from "@/lib/validations/integer-ace";

type Quiz = { id: string; title: string };

export function IntegerAceReleaseForm({ action, quizzes }: { action: (state: IntegerAceReleaseActionState, formData: FormData) => Promise<IntegerAceReleaseActionState>; quizzes: Quiz[] }) {
  const [state, formAction, pending] = useActionState(action, initialIntegerAceReleaseState);
  return <form action={formAction} className="mt-6 space-y-5">
    {state.message ? <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{state.message}</p> : null}
    <label className="block text-sm font-medium">Source quiz<select name="quizId" required className="mt-2 w-full rounded-lg border bg-background px-3 py-2"><option value="">Select a quiz</option>{quizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.title}</option>)}</select></label>
    <label className="block text-sm font-medium">Release title<input name="title" required placeholder="Integer Ace Mathematics Pack" className="mt-2 w-full rounded-lg border bg-background px-3 py-2" /></label>
    <label className="block text-sm font-medium">Version<input name="version" defaultValue="1.0.0" required pattern="[0-9]+\\.[0-9]+\\.[0-9]+" className="mt-2 w-full rounded-lg border bg-background px-3 py-2" /></label>
    <label className="block text-sm font-medium">Lessons JSON <span className="font-normal text-muted-foreground">(optional)</span><textarea name="lessonsJson" rows={8} placeholder={'[{"id":"lesson-1","title":"Introduction to Integers","description":"...","content":"..."}]'} className="mt-2 w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" /></label>
    <Button type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish Integer Ace release"}</Button>
  </form>;
}
