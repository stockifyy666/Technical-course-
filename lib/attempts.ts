import { createAdminClient } from "./supabase/server";
import type { ReviewQ } from "@/components/AnswerReview";

/** Load questions of an attempt in the attempt's own order. Server only. */
export async function loadAttemptQuestions(ids: string[]): Promise<ReviewQ[]> {
  const { data } = await createAdminClient().from("questions").select("id, question, options, correct_index").in("id", ids);
  const map = new Map((data ?? []).map((q) => [q.id, q as ReviewQ]));
  return ids.map((id) => map.get(id)).filter(Boolean) as ReviewQ[];
}
