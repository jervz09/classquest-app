import type { PostgrestError } from "@supabase/supabase-js";

export type IntegerAceReleaseRow = {
  id: string;
  title: string;
  version: string;
  published_at: string;
  manifest?: unknown;
  integer_ace_sync_codes: Array<{ code: string }> | null;
};

export type IntegerAceReleaseAssignmentRow = {
  id: string;
  release_id: string;
  class_id: string;
  teacher_id: string;
  created_at: string;
};

export type IntegerAceAttemptRow = {
  device_attempt_id: string;
  student_id: string;
  release_id: string | null;
  quiz_key: string;
  score: number;
  total_questions: number;
  completed_at: string;
};

type Result<T> = { data: T | null; error: PostgrestError | null };

type Query<T> = {
  eq(column: string, value: unknown): Query<T>;
  in(column: string, values: unknown[]): Query<T>;
  order(column: string, options?: { ascending?: boolean }): Promise<Result<T[]>>;
};

type Table = {
  select<T>(columns: string): Query<T>;
  insert(values: Record<string, unknown>): Promise<Result<null>>;
  delete(): { eq(column: string, value: unknown): Promise<Result<null>> };
};

export type IntegerAceDb = {
  from(table: "integer_ace_releases" | "integer_ace_sync_codes" | "integer_ace_release_assignments" | "integer_ace_attempts"): Table;
  rpc(name: "get_integer_ace_release", args: { sync_code: string }): Promise<Result<unknown>>;
};
