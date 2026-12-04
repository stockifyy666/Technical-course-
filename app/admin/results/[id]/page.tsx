import { LuArrowLeft } from "react-icons/lu";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { loadAttemptQuestions } from "@/lib/attempts";
import AnswerReview from "@/components/AnswerReview";
import ScoreRing from "@/components/ScoreRing";

export default async function ResultDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: a } = await createAdminClient()
    .from("attempts").select("*, profiles(full_name, email)").eq("id", id).single();
  if (!a) notFound();
  const questions = await loadAttemptQuestions(a.question_ids);
  const p = a.profiles as { full_name: string; email: string };

  return (
    <>
      <Link href="/admin/results" className="text-sm font-semibold text-violet-300 hover:text-violet-200"><LuArrowLeft className="inline size-4" /> All results</Link>
      <div className="glass animate-rise mt-4 mb-6 flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        {a.status === "completed" ? <ScoreRing score={a.score} total={a.total} size={130} /> : <div className="grid size-[130px] place-items-center rounded-full bg-amber-500/10 text-sm font-semibold text-amber-300">In progress</div>}
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{p.full_name}</h1>
          <p className="text-white/50">{p.email}</p>
          <p className="mt-3 text-sm text-white/60">
            {a.status === "completed" ? `Submitted ${new Date(a.completed_at).toLocaleString()}` : `${Object.keys(a.answers).length} of ${a.total} answered so far`}
          </p>
        </div>
      </div>
      <AnswerReview questions={questions} answers={a.answers} />
    </>
  );
}
