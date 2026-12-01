"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  assignIntegerAceReleaseAction,
  removeIntegerAceReleaseAssignment,
} from "@/server/actions/integer-ace";
import {
  initialIntegerAceReleaseAssignmentState,
  type IntegerAceReleaseAssignmentActionState,
} from "@/lib/validations/integer-ace";

type ClassOption = { id: string; name: string; section: string | null; subject: string | null };
type Assignment = { id: string; class_id: string };

function AssignmentForm({ releaseId, classes, assignedClassIds }: { releaseId: string; classes: ClassOption[]; assignedClassIds: Set<string> }) {
  const [state, formAction, pending] = useActionState<IntegerAceReleaseAssignmentActionState, FormData>(
    assignIntegerAceReleaseAction.bind(null, releaseId),
    initialIntegerAceReleaseAssignmentState,
  );
  const availableClasses = classes.filter((classItem) => !assignedClassIds.has(classItem.id));
  return <form action={formAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
    <label className="block flex-1 text-sm font-medium">Assign to class<select name="classId" required disabled={!availableClasses.length || pending} className="mt-2 h-10 w-full rounded-lg border bg-background px-3"><option value="">{availableClasses.length ? "Select a class" : "All classes assigned"}</option>{availableClasses.map((classItem) => <option key={classItem.id} value={classItem.id}>{classItem.name}{classItem.section ? ` · ${classItem.section}` : ""}</option>)}</select></label>
    <Button type="submit" disabled={!availableClasses.length || pending}>{pending ? "Assigning…" : "Assign release"}</Button>
    {state.message ? <p className={`text-sm ${state.status === "error" ? "text-destructive" : "text-emerald-600"}`}>{state.message}</p> : null}
  </form>;
}

export function ReleaseAssignmentPanel({ releaseId, classes, assignments }: { releaseId: string; classes: ClassOption[]; assignments: Assignment[] }) {
  const assignedClassIds = new Set(assignments.map((assignment) => assignment.class_id));
  return <section className="mt-4 rounded-2xl border bg-muted/20 p-4">
    <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Class access</h3><p className="text-sm text-muted-foreground">Keep this release available to assigned classes until you explicitly remove it.</p></div><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{assignments.length} assigned</span></div>
    {assignments.length ? <ul className="mt-4 space-y-2">{assignments.map((assignment) => { const classItem = classes.find((item) => item.id === assignment.class_id); return <li key={assignment.id} className="flex items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2 text-sm"><span>{classItem?.name ?? "Class"}{classItem?.section ? ` · ${classItem.section}` : ""}</span><form action={removeIntegerAceReleaseAssignment.bind(null, assignment.id)}><Button type="submit" variant="ghost" size="sm">Remove</Button></form></li>; })}</ul> : <p className="mt-4 text-sm text-muted-foreground">No classes assigned yet.</p>}
    {classes.length ? <AssignmentForm releaseId={releaseId} classes={classes} assignedClassIds={assignedClassIds} /> : <p className="mt-4 text-sm text-muted-foreground">Create a class before assigning this release.</p>}
  </section>;
}
