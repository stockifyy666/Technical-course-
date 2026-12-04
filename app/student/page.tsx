import { LuTrophy, LuPartyPopper, LuThumbsUp, LuDumbbell, LuNotebookPen, LuRocket, LuClipboardList, LuShuffle, LuZap, LuArrowRight } from "react-icons/lu";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { startTest } from "@/app/actions/student";
import { loadAttemptQuestions } from "@/lib/attempts";
import { QUESTIONS_PER_TEST } from "@/lib/config";
import ScoreRing from "@/components/ScoreRing";
import AnswerReview from "@/components/AnswerReview";

function verdict(pct: number): [React.ComponentType<{ className?: string }>, string, string] {
  if (pct >= 90) return [LuTrophy, "Outstanding!", "You absolutely nailed it."];
  if (pct >= 75) return [LuPartyPopper, "Great job!", "A really strong performance."];
  if (pct >= 50) return [LuThumbsUp, "Well done", "You passed — keep building on it."];
  return [LuDumbbell, "Keep going", "Review the answers below and come back stronger."];
}

export default async function StudentHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireRole("student");
  const { error } = await searchParams;
  const { data: a } = await createAdminClient().from("attempts").select("*").eq("user_id", me.id).maybeSingle();
  const first = me.full_name.split(" ")[0];

  if (a?.status === "completed") {
    const pct = Math.round((a.score / a.total) * 100);
    const [VIcon, title, sub] = verdict(pct);
    const questions = await loadAttemptQuestions(a.question_ids);
    return (
      <>
        <section className="glass animate-rise relative mb-8 overflow-hidden p-6 text-center sm:p-10">
          <div className="absolute left-1/2 top-0 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600/25 blur-3xl" />
          <p className="label relative">Your result</p>
          <div className="relative mx-auto my-6 w-fit"><ScoreRing score={a.score} total={a.total} /></div>
          <h1 className="relative flex items-center justify-center gap-3 text-3xl font-extrabold sm:text-4xl">{title} <VIcon className="size-8 text-fuchsia-300" /></h1>
          <p className="relative mt-2 text-white/60">{sub}</p>
          <div className="relative mx-auto mt-8 grid max-w-md grid-cols-3 gap-3">
            {[["Correct", a.score, "text-emerald-300"], ["Wrong", a.total - a.score, "text-rose-300"], ["Total", a.total, "text-white"]].map(([l, v, c]) => (
              <div key={l as string} className="rounded-2xl bg-white/5 p-3"><p className={`text-2xl font-extrabold ${c}`}>{v}</p><p className="text-xs text-white/50">{l}</p></div>
            ))}
          </div>
        </section>
        <h2 className="mb-4 text-xl font-bold">Answer review</h2>
        <AnswerReview questions={questions} answers={a.answers} />
      </>
    );
  }

  const inProgress = a?.status === "in_progress";
  const answered = inProgress ? Object.keys(a.answers).length : 0;
  return (
    <section className="grid min-h-[70dvh] place-items-center">
      <div className="glass animate-rise relative w-full overflow-hidden p-7 text-center sm:p-12">
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 size-64 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-fuchsia-500/30">{inProgress ? <LuNotebookPen className="size-8" /> : <LuRocket className="size-8" />}</div>
        <h1 className="relative mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {inProgress ? <>Welcome back, <span className="text-gradient">{first}</span></> : <>Ready, <span className="text-gradient">{first}</span>?</>}
        </h1>
        <p className="relative mx-auto mt-3 max-w-md text-white/60">
          {inProgress ? `You've answered ${answered} of ${a.total} questions. Your progress is saved — pick up where you left off.`
            : `You'll get ${QUESTIONS_PER_TEST} multiple-choice questions picked just for you. Answer all of them, then submit to see your result instantly.`}
        </p>
        {!inProgress && (
          <div className="relative mx-auto mt-8 grid max-w-md grid-cols-3 gap-3 text-sm">
            {([[LuClipboardList, `${QUESTIONS_PER_TEST} MCQs`], [LuShuffle, "Unique paper"], [LuZap, "Instant result"]] as const).map(([Icon, t]) => (
              <div key={t} className="rounded-2xl bg-white/5 p-3"><Icon className="mx-auto size-6 text-violet-300" /><p className="mt-1 text-white/70">{t}</p></div>
            ))}
          </div>
        )}
        {error === "notready" && <p className="relative mt-6 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-200">The test isn&apos;t ready yet. Please check back once your instructor adds the questions.</p>}
        <form action={startTest} className="relative mt-8">
          <button className="btn btn-primary !px-8 !py-4 text-base">{inProgress ? "Continue test" : "Start test"} <LuArrowRight className="size-5" /></button>
        </form>
      </div>
    </section>
  );
}
