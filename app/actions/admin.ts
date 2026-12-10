"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import type { FormState } from "./auth";
import { DEFAULT_WRITTEN_MARKS } from "@/lib/config";

export async function createStudent(_: FormState, fd: FormData): Promise<FormState> {
  await requireRole("admin");
  const full_name = String(fd.get("full_name") || "").trim();
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (!full_name || !email) return { error: "Name and email are required." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { full_name },
  });
  if (error?.message === "User not allowed")
    return { error: "Server misconfigured: SUPABASE_SERVICE_ROLE_KEY in .env.local is the anon key. Replace it with the service_role (secret) key and restart the server." };
  if (error || !data.user) return { error: error?.message ?? "Could not create user." };
  await admin.from("profiles").upsert({ id: data.user.id, email, full_name, role: "student" });
  revalidatePath("/admin", "layout");
  return { success: `Account created for ${full_name}. Share the email & password with them.` };
}

export async function deleteStudent(id: string) {
  await requireRole("admin");
  await createAdminClient().auth.admin.deleteUser(id);
  revalidatePath("/admin", "layout");
}

export async function resetAttempt(userId: string) {
  await requireRole("admin");
  await createAdminClient().from("attempts").delete().eq("user_id", userId);
  revalidatePath("/admin", "layout");
}

export async function addQuestion(_: FormState, fd: FormData): Promise<FormState> {
  await requireRole("admin");
  const type = fd.get("type") === "written" ? "written" : "mcq";
  const question = String(fd.get("question") || "").trim();
  if (!question) return { error: "Type the question." };
  let row: Record<string, unknown>;
  if (type === "written") {
    const marks = Number(fd.get("marks") || DEFAULT_WRITTEN_MARKS);
    if (!Number.isInteger(marks) || marks < 1 || marks > 100) return { error: "Marks must be a whole number from 1 to 100." };
    row = { type, question, marks, model_answer: String(fd.get("model_answer") || "").trim() || null };
  } else {
    const options = [0, 1, 2, 3].map((i) => String(fd.get(`option${i}`) || "").trim());
    const correct = Number(fd.get("correct"));
    if (options.some((o) => !o)) return { error: "Fill in all 4 options." };
    if (![0, 1, 2, 3].includes(correct)) return { error: "Select the correct answer." };
    row = { type, question, options, correct_index: correct, marks: 1 };
  }
  const { error } = await createAdminClient().from("questions").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  return { success: type === "written" ? "Written question added." : "MCQ added." };
}

/** Bulk format, blocks separated by a blank line.
 *  MCQ:                     Written:
 *  Q: What is 2+2?          W: Explain let vs var.
 *  A) 3                     Marks: 5
 *  B) 4                     Model: let is block scoped ...
 *  C) 5                     (model answer may continue on more lines)
 *  D) 6
 *  Answer: B
 */
export async function bulkAddQuestions(_: FormState, fd: FormData): Promise<FormState> {
  await requireRole("admin");
  const raw = String(fd.get("bulk") || "").replace(/\r/g, "").trim();
  if (!raw) return { error: "Paste some questions first." };
  const rows: Record<string, unknown>[] = [];
  const blocks = raw.split(/\n\s*\n/);
  for (const [n, block] of blocks.entries()) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const bad = { error: `Block #${n + 1} is not in the right format. Nothing was saved.` };
    if (/^w[:.)]/i.test(lines[0] ?? "")) {
      const question = lines[0].replace(/^w[:.)]\s*/i, "");
      const marksLine = lines.find((l) => /^marks\s*:/i.test(l));
      const marks = marksLine ? Number(marksLine.replace(/^marks\s*:\s*/i, "")) : DEFAULT_WRITTEN_MARKS;
      const mi = lines.findIndex((l) => /^model(\s*answer)?\s*:/i.test(l));
      // keep indentation of the model solution code
      const raw = block.split("\n").filter((l) => l.trim()).map((l) => l.trimEnd());
      const model = mi >= 0 ? [lines[mi].replace(/^model(\s*answer)?\s*:\s*/i, ""), ...raw.slice(mi + 1)].join("\n").trim() : "";
      if (!question || !Number.isInteger(marks) || marks < 1 || marks > 100) return bad;
      rows.push({ type: "written", question, marks, model_answer: model || null });
      continue;
    }
    const q = lines.find((l) => /^q[:.)]/i.test(l))?.replace(/^q[:.)]\s*/i, "");
    const opts = ["A", "B", "C", "D"].map((L) =>
      lines.find((l) => new RegExp(`^${L}[).:]`, "i").test(l))?.replace(/^[A-D][).:]\s*/i, "")
    );
    const ans = lines.find((l) => /^answer\s*[:\-]/i.test(l))?.replace(/^answer\s*[:\-]\s*/i, "").trim().toUpperCase()[0];
    const idx = ans ? "ABCD".indexOf(ans) : -1;
    if (!q || opts.some((o) => !o) || idx < 0) return bad;
    rows.push({ type: "mcq", question: q, options: opts as string[], correct_index: idx, marks: 1 });
  }
  const { error } = await createAdminClient().from("questions").insert(rows);
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  const w = rows.filter((r) => r.type === "written").length;
  return { success: `Imported ${rows.length - w} MCQ${rows.length - w === 1 ? "" : "s"} and ${w} written question${w === 1 ? "" : "s"}.` };
}

/** Instructor saves marks + feedback for a student's written answers. */
export async function gradeWritten(attemptId: string, _: FormState, fd: FormData): Promise<FormState> {
  await requireRole("admin");
  const db = createAdminClient();
  const { data: a } = await db.from("attempts").select("id, status, written_ids").eq("id", attemptId).single();
  if (!a) return { error: "Attempt not found." };
  if (a.status !== "completed") return { error: "The student hasn't submitted yet." };
  const { data: qs } = await db.from("questions").select("id, marks").in("id", a.written_ids);
  const max = new Map((qs ?? []).map((q) => [q.id, q.marks as number]));
  const grades: Record<string, { marks: number; feedback: string }> = {};
  let score = 0;
  for (const id of a.written_ids as string[]) {
    const raw = String(fd.get(`marks_${id}`) ?? "").trim();
    const m = Number(raw);
    const cap = max.get(id) ?? 0;
    if (raw === "" || !Number.isFinite(m) || m < 0 || m > cap) return { error: `Enter marks between 0 and ${cap} for every question.` };
    grades[id] = { marks: m, feedback: String(fd.get(`feedback_${id}`) || "").trim() };
    score += m;
  }
  const { error } = await db.from("attempts")
    .update({ written_grades: grades, written_score: score, written_status: "graded" }).eq("id", attemptId);
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  revalidatePath("/student");
  return { success: `Saved. Written score: ${score}. The student can now see it.` };
}

export async function deleteQuestion(id: string) {
  await requireRole("admin");
  await createAdminClient().from("questions").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}
