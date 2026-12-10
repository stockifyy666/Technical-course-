"use server";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { QUESTIONS_PER_TEST, WRITTEN_PER_TEST } from "@/lib/config";

const MAX_WRITTEN_CHARS = 5000;

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export async function startTest() {
  const me = await requireRole("student");
  const db = createAdminClient();
  const { data: existing } = await db.from("attempts").select("id").eq("user_id", me.id).maybeSingle();
  if (!existing) {
    const [{ data: mcqs }, { data: written }] = await Promise.all([
      db.from("questions").select("id").eq("type", "mcq"),
      db.from("questions").select("id, marks").eq("type", "written"),
    ]);
    if (!mcqs || mcqs.length < QUESTIONS_PER_TEST) redirect("/student?error=notready");
    const ids = shuffle(mcqs.map((q) => q.id)).slice(0, QUESTIONS_PER_TEST);
    const w = shuffle(written ?? []).slice(0, WRITTEN_PER_TEST);
    await db.from("attempts").insert({
      user_id: me.id, question_ids: ids, total: ids.length,
      written_ids: w.map((q) => q.id), written_total: w.reduce((s, q) => s + q.marks, 0),
    });
  }
  redirect("/student/test");
}

async function myOpenAttempt(userId: string) {
  const { data } = await createAdminClient().from("attempts")
    .select("id, question_ids, answers, written_ids, written_answers, status").eq("user_id", userId).single();
  return data && data.status === "in_progress" ? data : null;
}

export async function saveAnswer(questionId: string, choice: number) {
  const me = await requireRole("student");
  const a = await myOpenAttempt(me.id);
  if (!a || !a.question_ids.includes(questionId) || ![0, 1, 2, 3].includes(choice)) return;
  await createAdminClient().from("attempts")
    .update({ answers: { ...a.answers, [questionId]: choice } }).eq("id", a.id);
}

export async function saveWrittenAnswer(questionId: string, text: string) {
  const me = await requireRole("student");
  const a = await myOpenAttempt(me.id);
  if (!a || !a.written_ids.includes(questionId)) return;
  await createAdminClient().from("attempts")
    .update({ written_answers: { ...a.written_answers, [questionId]: String(text).slice(0, MAX_WRITTEN_CHARS) } }).eq("id", a.id);
}

export async function submitTest(answers: Record<string, number>, written: Record<string, string>) {
  const me = await requireRole("student");
  const a = await myOpenAttempt(me.id);
  if (!a) redirect("/student");
  const db = createAdminClient();

  const merged: Record<string, number> = { ...a.answers };
  for (const id of a.question_ids) if ([0, 1, 2, 3].includes(answers[id])) merged[id] = answers[id];
  const texts: Record<string, string> = { ...a.written_answers };
  for (const id of a.written_ids as string[]) if (typeof written[id] === "string") texts[id] = written[id].slice(0, MAX_WRITTEN_CHARS);

  if (a.question_ids.some((id: string) => merged[id] === undefined)
    || (a.written_ids as string[]).some((id) => !texts[id]?.trim()))
    return { error: "Answer every question before submitting." };

  const { data: qs } = await db.from("questions").select("id, correct_index").in("id", a.question_ids);
  const score = (qs ?? []).filter((q) => merged[q.id] === q.correct_index).length;
  await db.from("attempts").update({
    answers: merged, written_answers: texts, score, status: "completed", completed_at: new Date().toISOString(),
    written_status: a.written_ids.length ? "pending" : "none",
  }).eq("id", a.id).eq("status", "in_progress");
  redirect("/student");
}
