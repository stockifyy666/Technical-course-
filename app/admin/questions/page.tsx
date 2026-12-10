import { LuCircleCheck, LuTrash2, LuPenLine } from "react-icons/lu";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteQuestion } from "@/app/actions/admin";
import { LETTERS, QUESTIONS_PER_TEST, WRITTEN_PER_TEST } from "@/lib/config";
import PageHeader from "@/components/PageHeader";
import ConfirmButton from "@/components/ConfirmButton";
import QuestionForms from "./QuestionForms";

type Q = { id: string; type: "mcq" | "written"; question: string; options: string[] | null; correct_index: number | null; marks: number; model_answer: string | null };

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  const { data } = await createAdminClient().from("questions").select("*").order("created_at", { ascending: false });
  const all = (data ?? []) as Q[];
  const mcqs = all.filter((q) => q.type !== "written");
  const written = all.filter((q) => q.type === "written");
  const list = show === "written" ? written : mcqs;
  const pill = (ok: boolean) => ok ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300";

  return (
    <>
      <PageHeader title="Question bank"
        sub={`Each student gets ${QUESTIONS_PER_TEST} random MCQs and ${WRITTEN_PER_TEST} random written questions. Add more than that so every paper is different.`}>
        <div className="flex gap-2">
          <span className={`rounded-full px-4 py-2 text-sm font-semibold ${pill(mcqs.length >= QUESTIONS_PER_TEST)}`}>{mcqs.length} MCQs</span>
          <span className={`rounded-full px-4 py-2 text-sm font-semibold ${pill(written.length >= WRITTEN_PER_TEST)}`}>{written.length} written</span>
        </div>
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="xl:sticky xl:top-10 xl:self-start"><QuestionForms /></div>
        <div>
          <div className="mb-4 inline-flex rounded-xl bg-white/5 p-1">
            {([["mcq", `MCQs (${mcqs.length})`], ["written", `Written (${written.length})`]] as const).map(([k, l]) => (
              <a key={k} href={k === "mcq" ? "/admin/questions" : "/admin/questions?show=written"}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${(show === "written") === (k === "written") ? "bg-white/15 text-white" : "text-white/50 hover:text-white"}`}>{l}</a>
            ))}
          </div>
          <div className="space-y-3">
            {!list.length && <div className="glass p-10 text-center text-white/50">No questions here yet.</div>}
            {list.map((q, idx) => (
              <div key={q.id} className="glass !rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <span className="shrink-0 rounded-lg bg-white/5 px-2 py-1 text-xs font-bold text-white/50">#{list.length - idx}</span>
                  <p className="flex-1 whitespace-pre-wrap font-semibold leading-relaxed">{q.question}</p>
                  {q.type === "written" && <span className="shrink-0 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">{q.marks} marks</span>}
                  <ConfirmButton action={deleteQuestion.bind(null, q.id)} message="Delete this question?"><LuTrash2 className="size-3.5" /></ConfirmButton>
                </div>
                {q.type === "written" ? (
                  q.model_answer && (
                    <div className="mt-4 rounded-xl bg-white/[.03] p-3 text-sm text-white/70">
                      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/40"><LuPenLine className="size-3.5" /> Model answer</p>
                      <p className="whitespace-pre-wrap">{q.model_answer}</p>
                    </div>
                  )
                ) : (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {(q.options ?? []).map((o, i) => (
                      <div key={i} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${i === q.correct_index ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30" : "bg-white/[.03] text-white/70"}`}>
                        <span className="font-bold">{LETTERS[i]}.</span> {o} {i === q.correct_index && <LuCircleCheck className="ml-auto size-4 shrink-0" />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
