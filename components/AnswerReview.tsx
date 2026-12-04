import { LuCircleCheck, LuCircleX, LuCheck } from "react-icons/lu";
import { LETTERS } from "@/lib/config";

export type ReviewQ = { id: string; question: string; options: string[]; correct_index: number };

export default function AnswerReview({ questions, answers }: { questions: ReviewQ[]; answers: Record<string, number> }) {
  return (
    <div className="space-y-3">
      {questions.map((q, n) => {
        const picked = answers[q.id];
        const right = picked === q.correct_index;
        return (
          <div key={q.id} className="glass !rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${right ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>{n + 1}</span>
              <p className="flex-1 font-semibold leading-relaxed">{q.question}</p>
              {right ? <LuCircleCheck className="size-6 shrink-0 text-emerald-400" /> : <LuCircleX className="size-6 shrink-0 text-rose-400" />}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, i) => {
                const isCorrect = i === q.correct_index, isPicked = i === picked;
                return (
                  <div key={i} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm
                    ${isCorrect ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30" : isPicked ? "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30" : "bg-white/[.03] text-white/60"}`}>
                    <span className="font-bold">{LETTERS[i]}.</span> {o}
                    {isPicked && <span className="ml-auto text-xs font-semibold opacity-80">{isCorrect ? <span className="inline-flex items-center gap-1">Your answer <LuCheck className="size-3.5" /></span> : "Your answer"}</span>}
                    {isCorrect && !isPicked && <span className="ml-auto text-xs font-semibold opacity-80">Correct</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
