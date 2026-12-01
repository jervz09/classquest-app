# MathQuest Teacher Analytics

## Initial analytics slice

ClassQuest now exposes `/teacher/mathquest/analytics` for teacher accounts.
It reads the existing offline-sync table `integer_ace_attempts` and presents
synced attempts by:

- release and version;
- subject title from the release manifest;
- quiz key;
- student profile;
- assigned class when the release was assigned to that class; and
- score, question count, and completion time.

The first summary cards report completions, average score, active students, and
attempts below 60% that may need support. Filters are server-side URL filters
for release and class.

## Access and privacy

The page requires the teacher role. It only queries releases owned by the
current teacher, and the existing RLS policy on `integer_ace_attempts` limits
attempt rows to those releases. Class names and student names are resolved
only from the teacher's own classes and memberships.

No new database migration was required. The page uses the existing
`integer_ace_release_assignments` relationship to associate a synced attempt
with a class. If a release has not been assigned, the report labels it
`Unassigned release` rather than guessing a class.

## Deliberate limits

The current Flutter offline payload contains quiz-level scores, not individual
question answers or topic IDs. Therefore this slice does not claim
question-level or topic-level accuracy. Those reports require a versioned
payload extension and an explicit privacy/retention decision before changing
the sync contract.

## Verification

Run with Node 20 or newer:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Authenticated QA evidence — 2026-12-01

Using a synthetic teacher, three synthetic students, the release `Grade 6
Whole Numbers Pack` v2.1.0, and the assigned class `Grade 6 Mathematics ·
Mabini`, the local analytics page was verified in the browser. A controlled
fixture contained three rows marked `payload.source = 'qa_seed'` with scores
100%, 40%, and 60%.

Observed metrics were 3 completions, 67% average score, 3 active students,
and 1 student needing support. The release and class filters both preserved
the same correct three rows and metadata. A final read-only database check
confirmed 1 assigned class, 3 QA fixture attempts, 1 app-synced attempt, and 1
student profile row. The refreshed teacher page showed 4 completions, 75%
average score, 3 active students, and 1 needing support. Ana's live raw 1/1
row displayed as 100% through the legacy-score normalization path.
