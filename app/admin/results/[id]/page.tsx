import { LuArrowLeft, LuPenLine, LuListChecks } from "react-icons/lu";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { loadAttemptQuestions, loadWrittenQuestions } from "@/lib/attempts";
import AnswerReview from "@/components/AnswerReview";
import ScoreRing from "@/components/ScoreRing";
import GradeForm from "./GradeForm";

export default async function ResultDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: a } = await createAdminClient()
    .from("attempts").select("*, profiles(full_name, email)").eq("id", id).single();
  if (!a) notFound();
  const [questions, written] = await Promise.all([loadAttemptQuestions(a.question_ids), loadWrittenQuestions(a.written_ids ?? [])]);
  const p = a.profiles as { full_name: string; email: string };
  const done = a.status === "completed";
  const graded = a.written_status === "graded";

  return (
    <>
      <Link href="/admin/results" className="text-sm font-semibold text-violet-300 hover:text-violet-200"><LuArrowLeft className="inline size-4" /> All results</Link>
      <div className="glass animate-rise mt-4 mb-8 flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        {done ? <ScoreRing score={a.score} total={a.total} size={130} /> : <div className="grid size-[130px] place-items-center rounded-full bg-amber-500/10 text-sm font-semibold text-amber-300">In progress</div>}
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{p.full_name}</h1>
          <p className="text-white/50">{p.email}</p>
          <p className="mt-3 text-sm text-white/60">
            {done ? `Submitted ${new Date(a.completed_at).toLocaleString()}` : `${Object.keys(a.answers).length} of ${a.total} MCQs answered so far`}
          </p>
        </div>
        {written.length > 0 && done && (
          <div className="grid gap-2 text-center sm:text-right">
            <p className="text-sm text-white/60">MCQ <b className="text-white">{a.score}/{a.total}</b></p>
            <p className="text-sm text-white/60">Written {graded ? <b className="text-white">{a.written_score}/{a.written_total}</b> : <span className="font-semibold text-amber-300">to check</span>}</p>
            {graded && <p className="text-lg font-extrabold">Total {a.score + a.written_score}/{a.total + a.written_total}</p>}
          </div>
        )}
      </div>

      {written.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <LuPenLine className="size-5" /> Coding tasks
            {graded ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">Graded — you can still change marks</span>
              : done && <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">Waiting for your marks</span>}
          </h2>
          <GradeForm attemptId={a.id} questions={written} answers={a.written_answers ?? {}} grades={a.written_grades ?? {}} canGrade={done} />
        </section>
      )}

      <h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><LuListChecks className="size-5" /> MCQ answers</h2>
      <AnswerReview questions={questions} answers={a.answers} />
    </>
  );
}
