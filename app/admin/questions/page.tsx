import { LuCircleCheck, LuTrash2 } from "react-icons/lu";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteQuestion } from "@/app/actions/admin";
import { LETTERS, QUESTIONS_PER_TEST } from "@/lib/config";
import PageHeader from "@/components/PageHeader";
import ConfirmButton from "@/components/ConfirmButton";
import QuestionForms from "./QuestionForms";

export default async function QuestionsPage() {
  const { data: questions } = await createAdminClient()
    .from("questions").select("*").order("created_at", { ascending: false });
  const n = questions?.length ?? 0;

  return (
    <>
      <PageHeader title="MCQ bank" sub={`Each student gets ${QUESTIONS_PER_TEST} random questions from this bank. Add more than ${QUESTIONS_PER_TEST} so every paper is different.`}>
        <span className={`rounded-full px-4 py-2 text-sm font-semibold ${n >= QUESTIONS_PER_TEST ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
          {n} question{n === 1 ? "" : "s"}
        </span>
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="xl:sticky xl:top-10 xl:self-start"><QuestionForms /></div>
        <div className="space-y-3">
          {!n && <div className="glass p-10 text-center text-white/50">No questions yet.</div>}
          {questions?.map((q, idx) => (
            <div key={q.id} className="glass !rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <span className="shrink-0 rounded-lg bg-white/5 px-2 py-1 text-xs font-bold text-white/50">#{n - idx}</span>
                <p className="flex-1 font-semibold leading-relaxed">{q.question}</p>
                <ConfirmButton action={deleteQuestion.bind(null, q.id)} message="Delete this question?"><LuTrash2 className="size-3.5" /></ConfirmButton>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {(q.options as string[]).map((o, i) => (
                  <div key={i} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${i === q.correct_index ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30" : "bg-white/[.03] text-white/70"}`}>
                    <span className="font-bold">{LETTERS[i]}.</span> {o} {i === q.correct_index && <LuCircleCheck className="ml-auto size-4 shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
