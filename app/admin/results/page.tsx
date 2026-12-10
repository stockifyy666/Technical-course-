import { LuArrowRight } from "react-icons/lu";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";

type Row = { id: string; status: string; score: number | null; total: number; answers: Record<string, number>; written_status: string; written_score: number | null; written_total: number; started_at: string; completed_at: string | null; profiles: { full_name: string; email: string } | null };

export default async function ResultsPage() {
  const { data } = await createAdminClient()
    .from("attempts").select("id, status, score, total, answers, written_status, written_score, written_total, started_at, completed_at, profiles(full_name, email)")
    .order("completed_at", { ascending: false, nullsFirst: false });
  const rows = (data ?? []) as unknown as Row[];
  const fmt = (d: string | null) => d ? new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

  return (
    <>
      <PageHeader title="Results" sub={`Every student's score. ${rows.filter((r) => r.written_status === "pending").length} waiting for written-answer checking.`} />
      {!rows.length ? <div className="glass p-10 text-center text-white/50">No one has started the test yet.</div> : (
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
                <tr><th className="px-6 py-4">Student</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">MCQ score</th><th className="px-6 py-4">Written</th><th className="px-6 py-4">Submitted</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((r) => {
                  const pct = r.score != null ? Math.round((r.score / r.total) * 100) : null;
                  return (
                    <tr key={r.id} className="transition hover:bg-white/[.03]">
                      <td className="px-6 py-4"><p className="font-semibold">{r.profiles?.full_name}</p><p className="text-white/50">{r.profiles?.email}</p></td>
                      <td className="px-6 py-4">
                        {r.status === "completed"
                          ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">Completed</span>
                          : <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">In progress · {Object.keys(r.answers).length}/{r.total}</span>}
                      </td>
                      <td className="px-6 py-4">
                        {pct == null ? "—" : (
                          <div className="flex items-center gap-3">
                            <span className="w-14 font-bold">{r.score}/{r.total}</span>
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${pct >= 50 ? "bg-gradient-to-r from-emerald-500 to-cyan-400" : "bg-gradient-to-r from-rose-500 to-orange-400"}`} style={{ width: `${pct}%` }} /></div>
                            <span className="text-white/50">{pct}%</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {r.written_status === "pending" ? <Link href={`/admin/results/${r.id}`} className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25">Check now</Link>
                          : r.written_status === "graded" ? <span className="font-bold">{r.written_score}/{r.written_total}</span>
                          : <span className="text-white/40">—</span>}
                      </td>
                      <td className="px-6 py-4 text-white/60">{fmt(r.completed_at)}</td>
                      <td className="px-6 py-4 text-right"><Link href={`/admin/results/${r.id}`} className="font-semibold text-violet-300 hover:text-violet-200">Details <LuArrowRight className="inline size-4" /></Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
