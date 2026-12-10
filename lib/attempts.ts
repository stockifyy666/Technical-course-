import { createAdminClient } from "./supabase/server";
import type { ReviewQ } from "@/components/AnswerReview";

export type WrittenQ = { id: string; question: string; marks: number; model_answer: string | null };
export type WrittenGrade = { marks: number; feedback?: string };

/** Load MCQs of an attempt in the attempt's own order. Server only. */
export async function loadAttemptQuestions(ids: string[]): Promise<ReviewQ[]> {
  if (!ids?.length) return [];
  const { data } = await createAdminClient().from("questions").select("id, question, options, correct_index").in("id", ids);
  const map = new Map((data ?? []).map((q) => [q.id, q as ReviewQ]));
  return ids.map((id) => map.get(id)).filter(Boolean) as ReviewQ[];
}

/** Load written questions of an attempt in order. Server only (includes model answers). */
export async function loadWrittenQuestions(ids: string[]): Promise<WrittenQ[]> {
  if (!ids?.length) return [];
  const { data } = await createAdminClient().from("questions").select("id, question, marks, model_answer").in("id", ids);
  const map = new Map((data ?? []).map((q) => [q.id, q as WrittenQ]));
  return ids.map((id) => map.get(id)).filter(Boolean) as WrittenQ[];
}
