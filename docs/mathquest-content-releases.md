# MathQuest Content Releases

ClassQuest publishes offline learning packages consumed by the Flutter MathQuest/Integer Ace client.

## Phase 3 release contract

The teacher release form at `/teacher/integer-ace` keeps its legacy route for compatibility, but now produces a MathQuest manifest:

- `schemaVersion: 2`
- `appId: "mathquest"`
- one subject with `id`, `title`, `description`, `gradeLevels`, `available`, and `order`
- ordered topics linked by `subjectId`
- lessons linked by `subjectId` and optional `topicId`, with `learningObjectives`
- one selected teacher-owned quiz linked by `subjectId` and the first topic when available

## Validation rules

- Version uses semantic versioning, for example `2.0.0`.
- Subject IDs use lowercase slug format, for example `fractions` or `integer-operations`.
- Grade levels are selected with simple grade buttons from 1 through 12.
- Teachers create topics and lessons with guided cards, add/remove buttons, and plain-language labels. The browser creates the JSON manifest behind the scenes; teachers do not need to edit JSON.
- Lesson notes can be written directly in the form or uploaded as a plain-text `.txt` or Markdown `.md` file, then reviewed and edited before publishing.
- Lesson objectives are optional arrays of non-empty strings.
- Lessons may include one PDF or image asset. Questionnaires may include one image per question.
- Assets are stored in the `mathquest-assets` Supabase bucket under the teacher's user folder. The bucket accepts PDFs and JPG/PNG/WebP images; upload policies restrict writes to teachers.
- The selected quiz must belong to the signed-in teacher.

The action validates and normalizes the content before writing the manifest. The browser form displays a human-readable summary before the teacher submits it. The generated JSON remains an internal storage and sync format for the offline app.

During sync, Integer Ace downloads release assets into its local app storage before saving the release. Lesson PDFs open through the mobile PDF viewer; question images use the local cached file. This keeps the lesson and questionnaire available after the student goes offline.

## Compatibility and storage

No database migration is required for this phase. The existing `integer_ace_releases` table stores the versioned JSON manifest, and the existing sync-code function continues to return it to offline clients. Schema-version 1 releases remain readable by the Flutter fallback parser.

Sync codes remain non-expiring unless explicitly revoked or the release is archived.

## Phase 4 class assignments

Published releases can be assigned to teacher-owned classes from the same
teacher release page. Assignments are stored in
`integer_ace_release_assignments` with a unique `(release_id, class_id)` pair,
so a class cannot receive the same release twice. Teachers can remove an
assignment explicitly; removing access does not delete the release or its
content.

Row-level security limits reads and writes to the owning teacher and checks
that both the release and class belong to that teacher. There is no automatic
expiration or pause term. The Flutter app continues to receive the release
through the existing QR/manual sync-code flow; the authenticated QA results
and remaining sync blocker are recorded in the latest test evidence below.

## Teacher analytics

The initial analytics view is available at `/teacher/mathquest/analytics`.
It reports the existing quiz-level offline attempts and uses release
assignments to label the relevant class. It does not report question or topic
accuracy yet because those fields are not present in the current Flutter sync
payload; extending that contract is a separate, versioned decision.

## Phase 1 student pairing

Teachers can create a short-lived pairing credential from a class page. Each
credential has the form `MQ-P-XXXXXXXX`, displays as a QR code, and expires
after 24 hours. A student enters or scans the code in the Flutter Student
Account screen. The Supabase `redeem_student_pairing_code` function validates
the authenticated student, saves the profile, creates progress if needed,
joins the selected class, and marks the code as redeemed. Pairing codes are
single-use; content release sync codes remain non-expiring unless explicitly
revoked or archived.

## Phase 2 sync status

The Flutter Content Sync screen reports whether the student is connected or
paired, how many offline attempts are waiting, and the last successful sync.
`Sync now / Retry` can be used after connectivity returns. This status is
local-device state and does not change the non-expiring release policy.

## Verification

Run with Node 20 or newer:

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

The full E2E check now includes the authenticated student sync path. The
remaining manual checks are teacher QR creation, student pairing/retry UI in a
browser/device session, and Android USB execution; these are tracked in
`/home/ph-admin/development/integer_ace/docs/functional-testing.md`.

The pairing RPC received a follow-up migration to use the named class-member
constraint, avoiding ambiguity with the RPC's returned `class_id` field.

## Latest test evidence

On 2026-12-01, a synthetic teacher created a class with three synthetic
students, published and assigned `Grade 6 Whole Numbers Pack` v2.1.0, removed
and restored the assignment, and downloaded the release in Flutter using
`IA-2-1-0-13BBE76BE3`. The teacher analytics browser check passed against three
explicitly seeded QA attempts. The authenticated Flutter rerun then added one
real app-synced attempt and one student profile row. The database now retains 1
assignment, 3 labeled QA fixture attempts, and 1 real app-synced attempt.
