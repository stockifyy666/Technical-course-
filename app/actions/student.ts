"use server";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { QUESTIONS_PER_TEST } from "@/lib/config";

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export async function startTest() {
  const me = await requireRole("student");
  const db = createAdminClient();
  const { data: existing } = await db.from("attempts").select("id").eq("user_id", me.id).maybeSingle();
  if (!existing) {
    const { data: all } = await db.from("questions").select("id");
    if (!all || all.length < QUESTIONS_PER_TEST) redirect("/student?error=notready");
    const ids = shuffle(all.map((q) => q.id)).slice(0, QUESTIONS_PER_TEST);
    await db.from("attempts").insert({ user_id: me.id, question_ids: ids, total: ids.length });
  }
  redirect("/student/test");
}

async function myOpenAttempt(userId: string) {
  const { data } = await createAdminClient().from("attempts")
    .select("id, question_ids, answers, status").eq("user_id", userId).single();
  return data && data.status === "in_progress" ? data : null;
}

export async function saveAnswer(questionId: string, choice: number) {
  const me = await requireRole("student");
  const a = await myOpenAttempt(me.id);
  if (!a || !a.question_ids.includes(questionId) || ![0, 1, 2, 3].includes(choice)) return;
  await createAdminClient().from("attempts")
    .update({ answers: { ...a.answers, [questionId]: choice } }).eq("id", a.id);
}

export async function submitTest(answers: Record<string, number>) {
  const me = await requireRole("student");
  const a = await myOpenAttempt(me.id);
  if (!a) redirect("/student");
  const db = createAdminClient();
  const merged: Record<string, number> = { ...a.answers };
  for (const id of a.question_ids) if ([0, 1, 2, 3].includes(answers[id])) merged[id] = answers[id];
  if (a.question_ids.some((id: string) => merged[id] === undefined)) return { error: "Answer every question before submitting." };

  const { data: qs } = await db.from("questions").select("id, correct_index").in("id", a.question_ids);
  const score = (qs ?? []).filter((q) => merged[q.id] === q.correct_index).length;
  await db.from("attempts").update({
    answers: merged, score, status: "completed", completed_at: new Date().toISOString(),
  }).eq("id", a.id).eq("status", "in_progress");
  redirect("/student");
}
