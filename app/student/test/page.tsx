import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { loadAttemptQuestions } from "@/lib/attempts";
import TestRunner from "./TestRunner";

export default async function TestPage() {
  const me = await requireRole("student");
  const { data: a } = await createAdminClient().from("attempts").select("*").eq("user_id", me.id).maybeSingle();
  if (!a || a.status !== "in_progress") redirect("/student");
  // Strip correct answers before sending to the browser
  const questions = (await loadAttemptQuestions(a.question_ids)).map(({ id, question, options }) => ({ id, question, options }));
  return <TestRunner questions={questions} initial={a.answers} />;
}
