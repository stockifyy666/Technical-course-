"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import type { FormState } from "./auth";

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
  const question = String(fd.get("question") || "").trim();
  const options = [0, 1, 2, 3].map((i) => String(fd.get(`option${i}`) || "").trim());
  const correct = Number(fd.get("correct"));
  if (!question || options.some((o) => !o)) return { error: "Fill in the question and all 4 options." };
  if (![0, 1, 2, 3].includes(correct)) return { error: "Select the correct answer." };
  const { error } = await createAdminClient().from("questions").insert({ question, options, correct_index: correct });
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  return { success: "Question added." };
}

/** Bulk format, blocks separated by a blank line:
 *  Q: What is 2+2?
 *  A) 3
 *  B) 4
 *  C) 5
 *  D) 6
 *  Answer: B
 */
export async function bulkAddQuestions(_: FormState, fd: FormData): Promise<FormState> {
  await requireRole("admin");
  const raw = String(fd.get("bulk") || "").replace(/\r/g, "").trim();
  if (!raw) return { error: "Paste some questions first." };
  const rows: { question: string; options: string[]; correct_index: number }[] = [];
  const blocks = raw.split(/\n\s*\n/);
  for (const [n, block] of blocks.entries()) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const q = lines.find((l) => /^q[:.)]/i.test(l))?.replace(/^q[:.)]\s*/i, "");
    const opts = ["A", "B", "C", "D"].map((L) =>
      lines.find((l) => new RegExp(`^${L}[).:]`, "i").test(l))?.replace(/^[A-D][).:]\s*/i, "")
    );
    const ans = lines.find((l) => /^answer\s*[:\-]/i.test(l))?.replace(/^answer\s*[:\-]\s*/i, "").trim().toUpperCase()[0];
    const idx = ans ? "ABCD".indexOf(ans) : -1;
    if (!q || opts.some((o) => !o) || idx < 0) return { error: `Block #${n + 1} is not in the right format. Nothing was saved.` };
    rows.push({ question: q, options: opts as string[], correct_index: idx });
  }
  const { error } = await createAdminClient().from("questions").insert(rows);
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  return { success: `${rows.length} question${rows.length > 1 ? "s" : ""} imported.` };
}

export async function deleteQuestion(id: string) {
  await requireRole("admin");
  await createAdminClient().from("questions").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}
