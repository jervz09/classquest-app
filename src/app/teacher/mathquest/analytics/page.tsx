import Link from "next/link";
import { ArrowLeft, BarChart3, BookOpen, Filter, HeartPulse, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { normalizeMathQuestScore, summarizeMathQuestAttempts } from "@/lib/integer-ace/analytics";
import type { IntegerAceAttemptRow, IntegerAceDb, IntegerAceReleaseAssignmentRow, IntegerAceReleaseRow } from "@/lib/integer-ace/db";
import { createClient } from "@/lib/supabase/server";

type MathQuestAnalyticsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type Manifest = { subjects?: Array<{ title?: string }> };
type ClassRow = { id: string; name: string; section: string | null };
type MemberRow = { class_id: string; student_id: string; profiles: { full_name: string } | { full_name: string }[] | null };
type ReportAttempt = IntegerAceAttemptRow & {
  releaseTitle: string;
  releaseVersion: string;
  subjectTitle: string;
  className: string;
  studentName: string;
};

function oneRelation<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function getSubjectTitle(manifest: unknown) {
  const firstSubject = (manifest as Manifest | null)?.subjects?.[0];
  return firstSubject?.title ?? "MathQuest";
}

export default async function MathQuestAnalyticsPage({ searchParams }: MathQuestAnalyticsPageProps) {
  const { user } = await requireRole("teacher");
  const query = await searchParams;
  const releaseFilter = typeof query.releaseId === "string" ? query.releaseId : "all";
  const classFilter = typeof query.classId === "string" ? query.classId : "all";
  const supabase = await createClient();
  const db = supabase as unknown as IntegerAceDb;

  const { data: releases } = await db
    .from("integer_ace_releases")
    .select<IntegerAceReleaseRow>("id, title, version, published_at, manifest, integer_ace_sync_codes(code)")
    .eq("teacher_id", user.id)
    .order("published_at", { ascending: false });
  const releaseRows = releases ?? [];
  const releaseIds = releaseRows.map((release) => release.id);
  const { data: assignments } = releaseIds.length
    ? await db.from("integer_ace_release_assignments").select<IntegerAceReleaseAssignmentRow>("id, release_id, class_id, teacher_id, created_at").in("release_id", releaseIds).order("created_at", { ascending: false })
    : { data: [] as IntegerAceReleaseAssignmentRow[] };
  const assignmentRows = assignments ?? [];
  const classIds = [...new Set(assignmentRows.map((assignment) => assignment.class_id))];
  const { data: attempts } = releaseIds.length
    ? await db.from("integer_ace_attempts").select<IntegerAceAttemptRow>("device_attempt_id, student_id, release_id, quiz_key, score, total_questions, completed_at").in("release_id", releaseIds).order("completed_at", { ascending: false })
    : { data: [] as IntegerAceAttemptRow[] };
  const { data: classes } = await supabase.from("classes").select("id, name, section").eq("teacher_id", user.id).order("name");
  const { data: members } = classIds.length
    ? await supabase.from("class_members").select("class_id, student_id, profiles!class_members_student_id_fkey(full_name)").in("class_id", classIds)
    : { data: [] as MemberRow[] };

  const releaseById = new Map(releaseRows.map((release) => [release.id, release]));
  const classById = new Map(((classes ?? []) as ClassRow[]).map((item) => [item.id, item]));
  const memberRows = (members ?? []) as MemberRow[];
  const reportAttempts = ((attempts ?? []) as IntegerAceAttemptRow[]).flatMap<ReportAttempt>((attempt) => {
    const release = attempt.release_id ? releaseById.get(attempt.release_id) : undefined;
    if (!release || (releaseFilter !== "all" && release.id !== releaseFilter)) return [];
    const possibleAssignments = assignmentRows.filter((assignment) => assignment.release_id === release.id);
    const matchingAssignment = possibleAssignments.find((assignment) => classFilter === "all" || assignment.class_id === classFilter);
    if (classFilter !== "all" && !matchingAssignment) return [];
    const classItem = matchingAssignment ? classById.get(matchingAssignment.class_id) : undefined;
    const member = matchingAssignment ? memberRows.find((item) => item.class_id === matchingAssignment.class_id && item.student_id === attempt.student_id) : undefined;
    const profile = oneRelation(member?.profiles ?? null);
    return [{
      ...attempt,
      score: normalizeMathQuestScore(attempt.score, attempt.total_questions),
      releaseTitle: release.title,
      releaseVersion: release.version,
      subjectTitle: getSubjectTitle(release.manifest),
      className: classItem?.name ?? "Unassigned release",
      studentName: profile?.full_name ?? "Student",
    }];
  });
  const summary = summarizeMathQuestAttempts(reportAttempts.map((attempt) => ({ score: attempt.score, studentId: attempt.student_id })));
  const metrics = [
    { icon: BookOpen, label: "Completions", value: summary.completions },
    { icon: BarChart3, label: "Average score", value: `${summary.averageScore}%` },
    { icon: Users, label: "Active students", value: summary.activeStudents },
    { icon: HeartPulse, label: "Needs support", value: summary.needsSupport },
  ];

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link href="/teacher" className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Teacher dashboard</Link>
          <p className="mt-7 font-medium text-primary">MathQuest analytics</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">See how students are progressing</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">Review attempts synced from the offline MathQuest app by release, quiz, student, and assigned class.</p>
        </div>
        <Button variant="outline" asChild><Link href="/teacher/integer-ace">Manage content</Link></Button>
      </div>

      <form className="mt-8 flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-end" method="get">
        <div className="flex items-center gap-2 self-start pb-2 text-sm font-semibold sm:self-end"><Filter className="size-4" />Filters</div>
        <label className="grid flex-1 gap-1.5 text-sm"><span className="font-medium">Release</span><select name="releaseId" defaultValue={releaseFilter} className="h-10 rounded-xl border bg-background px-3"><option value="all">All releases</option>{releaseRows.map((release) => <option key={release.id} value={release.id}>{release.title} v{release.version}</option>)}</select></label>
        <label className="grid flex-1 gap-1.5 text-sm"><span className="font-medium">Class</span><select name="classId" defaultValue={classFilter} className="h-10 rounded-xl border bg-background px-3"><option value="all">All classes</option>{(classes ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}{item.section ? ` · ${item.section}` : ""}</option>)}</select></label>
        <Button type="submit">Apply filters</Button>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{metrics.map(({ icon: Icon, label, value }) => <section key={label} className="rounded-2xl border bg-card p-5"><Icon className="text-primary" /><p className="mt-4 text-3xl font-bold">{value}</p><h2 className="mt-1 text-sm text-muted-foreground">{label}</h2></section>)}</div>

      <section className="mt-8 rounded-2xl border bg-card">
        <div className="border-b p-5"><h2 className="text-xl font-semibold">Synced attempts</h2><p className="mt-1 text-sm text-muted-foreground">Scores below 60% are counted as needing support. No data is invented when no attempts have synced.</p></div>
        {reportAttempts.length ? <div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Student</th><th className="px-5 py-3 font-medium">Class</th><th className="px-5 py-3 font-medium">Subject</th><th className="px-5 py-3 font-medium">Quiz</th><th className="px-5 py-3 font-medium">Release</th><th className="px-5 py-3 font-medium">Score</th><th className="px-5 py-3 font-medium">Completed</th></tr></thead><tbody className="divide-y">{reportAttempts.map((attempt) => <tr key={attempt.device_attempt_id}><td className="px-5 py-4 font-medium">{attempt.studentName}</td><td className="px-5 py-4 text-muted-foreground">{attempt.className}</td><td className="px-5 py-4">{attempt.subjectTitle}</td><td className="px-5 py-4">{attempt.quiz_key}<span className="ml-2 text-xs text-muted-foreground">({attempt.total_questions} questions)</span></td><td className="px-5 py-4">{attempt.releaseTitle} <span className="text-muted-foreground">v{attempt.releaseVersion}</span></td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 font-semibold ${attempt.score >= 80 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : attempt.score >= 60 ? "bg-amber-500/10 text-amber-600" : "bg-destructive/10 text-destructive"}`}>{attempt.score}%</span></td><td className="px-5 py-4 text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.completed_at))}</td></tr>)}</tbody></table></div> : <div className="p-10 text-center"><h3 className="font-semibold">No synced attempts for these filters</h3><p className="mt-2 text-sm text-muted-foreground">Students’ offline attempts will appear here after they reconnect and sync.</p></div>}
      </section>
    </main>
  );
}
