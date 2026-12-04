import { LuRotateCcw, LuTrash2 } from "react-icons/lu";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteStudent, resetAttempt } from "@/app/actions/admin";
import PageHeader from "@/components/PageHeader";
import ConfirmButton from "@/components/ConfirmButton";
import CreateStudentForm from "./CreateStudentForm";

export default async function StudentsPage() {
  const db = createAdminClient();
  const [{ data: students }, { data: attempts }] = await Promise.all([
    db.from("profiles").select("id, full_name, email, created_at").eq("role", "student").order("created_at", { ascending: false }),
    db.from("attempts").select("user_id, status, score, total"),
  ]);
  const byUser = new Map((attempts ?? []).map((a) => [a.user_id, a]));

  return (
    <>
      <PageHeader title="Students" sub="Create accounts and manage who can take the test." />
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <div><CreateStudentForm /></div>
        <div className="glass overflow-hidden">
          <div className="border-b border-white/5 px-5 py-4 sm:px-7"><h2 className="font-bold">All students <span className="text-white/40">({students?.length ?? 0})</span></h2></div>
          {!students?.length ? <p className="p-10 text-center text-white/50">No students yet. Create the first one.</p> : (
            <ul className="divide-y divide-white/5">
              {students.map((s) => {
                const a = byUser.get(s.id);
                return (
                  <li key={s.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-500/40 font-bold">{s.full_name[0]?.toUpperCase() ?? "?"}</div>
                      <div className="min-w-0"><p className="truncate font-semibold">{s.full_name}</p><p className="truncate text-sm text-white/50">{s.email}</p></div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!a ? <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/50">Not started</span>
                        : a.status === "completed" ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">{a.score}/{a.total}</span>
                        : <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">In progress</span>}
                      {a && <ConfirmButton action={resetAttempt.bind(null, s.id)} message={`Reset ${s.full_name}'s test? They will get a new set of questions.`} className="btn btn-ghost !px-3 !py-1.5 text-xs"><LuRotateCcw className="size-3.5" /> Reset</ConfirmButton>}
                      <ConfirmButton action={deleteStudent.bind(null, s.id)} message={`Delete ${s.full_name}'s account and results permanently?`}><LuTrash2 className="size-3.5" /> Delete</ConfirmButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
