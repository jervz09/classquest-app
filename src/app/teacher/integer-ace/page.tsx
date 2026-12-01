import Link from "next/link";
import { IntegerAceReleaseForm } from "@/components/integer-ace/release-form";
import { ReleaseQr } from "@/components/integer-ace/release-qr";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import { publishIntegerAceReleaseAction } from "@/server/actions/integer-ace";
import { ReleaseAssignmentPanel } from "@/components/integer-ace/release-assignment-panel";
import type { IntegerAceDb, IntegerAceReleaseAssignmentRow, IntegerAceReleaseRow } from "@/lib/integer-ace/db";

type IntegerAcePageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function IntegerAcePage({ searchParams }: IntegerAcePageProps) {
  const { user } = await requireRole("teacher");
  const supabase = await createClient();
  const { data: quizzes } = await supabase.from("quizzes").select("id, title").eq("teacher_id", user.id).order("updated_at", { ascending: false });
  const { data: classes } = await supabase.from("classes").select("id, name, section, subject").eq("teacher_id", user.id).order("name");
  const db = supabase as unknown as IntegerAceDb;
  const { data: releases } = await db.from("integer_ace_releases").select<IntegerAceReleaseRow>("id, title, version, published_at, integer_ace_sync_codes(code)").eq("teacher_id", user.id).order("published_at", { ascending: false });
  const { data: releaseAssignments } = await db.from("integer_ace_release_assignments").select<IntegerAceReleaseAssignmentRow>("id, release_id, class_id, teacher_id, created_at").eq("teacher_id", user.id).order("created_at", { ascending: false });
  const params = await searchParams;
  const publishedCode = typeof params.published === "string" ? params.published : undefined;
  return <main className="mx-auto max-w-5xl px-5 py-10"><div className="flex items-end justify-between gap-4"><div><p className="font-medium text-primary">MathQuest content studio</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Publish offline math content</h1><p className="mt-2 max-w-2xl text-muted-foreground">Package a subject, topics, lessons, and a quiz for students to download by QR code or manual code.</p></div><Button asChild variant="outline"><Link href="/teacher">Back to dashboard</Link></Button></div>{publishedCode ? <section className="mt-8 flex flex-wrap items-center gap-6 rounded-2xl border border-green-300 bg-green-50 p-5 dark:bg-green-950/20"><div><p className="font-semibold">MathQuest release published</p><p className="mt-1 text-sm">Students can scan this QR code or enter the sync code:</p><code className="mt-3 block rounded-lg bg-background p-3 text-lg font-bold tracking-widest">{publishedCode}</code><p className="mt-2 text-xs text-muted-foreground">The code does not expire. You can revoke it later from the database.</p></div><ReleaseQr code={publishedCode} /></section> : null}<section className="mt-8 rounded-3xl border bg-card p-6 sm:p-8"><h2 className="text-2xl font-semibold">New MathQuest release</h2><IntegerAceReleaseForm action={publishIntegerAceReleaseAction} quizzes={quizzes ?? []} /></section><section className="mt-8 rounded-3xl border bg-card p-6 sm:p-8"><h2 className="text-2xl font-semibold">Published releases</h2>{releases?.length ? <div className="mt-4 divide-y">{releases.map((release) => <div key={release.id} className="py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{release.title} <span className="text-muted-foreground">v{release.version}</span></p><p className="text-sm text-muted-foreground">{new Date(release.published_at).toLocaleString()}</p></div><code className="rounded bg-muted px-2 py-1 text-sm">{release.integer_ace_sync_codes?.[0]?.code ?? "No code"}</code></div><ReleaseAssignmentPanel releaseId={release.id} classes={classes ?? []} assignments={(releaseAssignments ?? []).filter((assignment) => assignment.release_id === release.id)} /></div>)}</div> : <p className="mt-3 text-sm text-muted-foreground">No MathQuest releases yet.</p>}</section></main>;
}
