import { LuTriangleAlert, LuArrowRight } from "react-icons/lu";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { QUESTIONS_PER_TEST } from "@/lib/config";
import StatCard from "@/components/StatCard";
import PageHeader from "@/components/PageHeader";

export default async function AdminHome() {
  const db = createAdminClient();
  const [{ count: students }, { count: questions }, { data: attempts }] = await Promise.all([
    db.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
    db.from("questions").select("*", { count: "exact", head: true }).neq("type", "written"),
    db.from("attempts").select("id, score, total, status, written_status, completed_at, profiles(full_name)").order("completed_at", { ascending: false, nullsFirst: false }),
  ]);
  const done = (attempts ?? []).filter((a) => a.status === "completed");
  const avg = done.length ? Math.round(done.reduce((s, a) => s + (a.score! / a.total) * 100, 0) / done.length) : 0;
  const toReview = done.filter((a) => a.written_status === "pending").length;
  const ready = (questions ?? 0) >= QUESTIONS_PER_TEST;

  return (
    <>
      <PageHeader title="Overview" sub="Your exam at a glance." />
      {toReview > 0 && (
        <div className="mb-6 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-sm text-cyan-100">
          {toReview} submission{toReview === 1 ? "" : "s"} waiting for you to check the written answers.{" "}
          <Link href="/admin/results" className="font-semibold underline">Check now <LuArrowRight className="inline size-4" /></Link>
        </div>
      )}
      {!ready && (
        <div className="mb-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          <LuTriangleAlert className="mr-1.5 inline size-4 -translate-y-px" />You have {questions ?? 0} MCQs. Add at least {QUESTIONS_PER_TEST} so students can start their test.{" "}
          <Link href="/admin/questions" className="font-semibold underline">Add MCQs <LuArrowRight className="inline size-4" /></Link>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Students" value={students ?? 0} accent="bg-violet-500" />
        <StatCard label="MCQ bank" value={questions ?? 0} accent="bg-cyan-500" />
        <StatCard label="Completed" value={done.length} hint={`${(attempts?.length ?? 0) - done.length} in progress`} accent="bg-fuchsia-500" />
        <StatCard label="Average score" value={`${avg}%`} accent="bg-emerald-500" />
      </div>

      <div className="glass mt-8 p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Latest submissions</h2>
          <Link href="/admin/results" className="text-sm font-semibold text-violet-300 hover:text-violet-200">View all <LuArrowRight className="inline size-4" /></Link>
        </div>
        {done.length === 0 ? <p className="py-6 text-center text-white/50">No submissions yet.</p> : (
          <ul className="divide-y divide-white/5">
            {done.slice(0, 6).map((a, i) => {
              const pct = Math.round((a.score! / a.total) * 100);
              const p = a.profiles as unknown as { full_name: string } | null;
              return (
                <li key={i} className="flex items-center gap-4 py-3">
                  <div className="grid size-10 place-items-center rounded-full bg-white/10 font-bold">{p?.full_name?.[0]?.toUpperCase() ?? "?"}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{p?.full_name}</p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <span className="w-20 text-right font-bold">{a.score}/{a.total}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
