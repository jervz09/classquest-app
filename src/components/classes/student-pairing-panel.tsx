"use client";

import { useActionState } from "react";
import { CopyCodeButton } from "@/components/classes/copy-code-button";
import { ReleaseQr } from "@/components/integer-ace/release-qr";
import { Button } from "@/components/ui/button";
import { initialStudentPairingState, type StudentPairingActionState } from "@/lib/validations/class";
import { createStudentPairingCodeAction } from "@/server/actions/classes";

type PairingCode = { id: string; code: string; expires_at: string; redeemed_at: string | null };

function formatExpiry(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function StudentPairingPanel({ classId, codes }: { classId: string; codes: PairingCode[] }) {
  const [state, formAction, pending] = useActionState<StudentPairingActionState, FormData>(
    createStudentPairingCodeAction.bind(null, classId),
    initialStudentPairingState,
  );
  const visibleCode = state.code ? { code: state.code, expires_at: state.expiresAt } : codes.find((code) => !code.redeemed_at && new Date(code.expires_at) > new Date());

  return <section className="mt-8 rounded-2xl border bg-card p-6">
    <div className="flex items-start justify-between gap-4">
      <div><p className="font-medium text-primary">Easy student pairing</p><h2 className="mt-1 text-xl font-semibold">Connect MathQuest by QR code</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Create a one-time code for a student. They can scan it in MathQuest, complete their profile, and join this class without typing a long account password.</p></div>
      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">24-hour code</span>
    </div>
    <form action={formAction} className="mt-4"><Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create pairing QR"}</Button></form>
    {state.message ? <p role="status" className={`mt-3 text-sm ${state.status === "error" ? "text-destructive" : "text-emerald-600"}`}>{state.message}</p> : null}
    {visibleCode ? <div className="mt-5 flex flex-col items-start gap-4 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center"><ReleaseQr code={visibleCode.code} /><div><p className="text-sm font-medium">Student pairing code</p><div className="mt-2 flex items-center gap-2"><code className="rounded bg-background px-3 py-2 font-mono text-lg tracking-widest">{visibleCode.code}</code><CopyCodeButton code={visibleCode.code} /></div><p className="mt-2 text-xs text-muted-foreground">Use before {formatExpiry(visibleCode.expires_at ?? "")}. It can be used once.</p></div></div> : <p className="mt-4 text-sm text-muted-foreground">No active pairing code. Create one when a student is ready.</p>}
    {codes.some((code) => code.redeemed_at) ? <p className="mt-3 text-xs text-muted-foreground">Used pairing codes stay listed for audit history.</p> : null}
  </section>;
}
