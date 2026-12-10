import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { loadAttemptQuestions, loadWrittenQuestions } from "@/lib/attempts";
import TestRunner, { type TestItem } from "./TestRunner";

export default async function TestPage() {
  const me = await requireRole("student");
  const { data: a } = await createAdminClient().from("attempts").select("*").eq("user_id", me.id).maybeSingle();
  if (!a || a.status !== "in_progress") redirect("/student");
  // Strip correct answers and model answers before sending to the browser
  const [mcqs, written] = await Promise.all([loadAttemptQuestions(a.question_ids), loadWrittenQuestions(a.written_ids ?? [])]);
  const items: TestItem[] = [
    ...mcqs.map(({ id, question, options }) => ({ kind: "mcq" as const, id, question, options })),
    ...written.map(({ id, question, marks }) => ({ kind: "written" as const, id, question, marks })),
  ];
  return <TestRunner items={items} initial={a.answers} initialWritten={a.written_answers ?? {}} />;
}
