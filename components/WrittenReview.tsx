import { LuHourglass, LuMessageSquare } from "react-icons/lu";
import CodeRunner from "./CodeRunner";
import type { WrittenGrade, WrittenQ } from "@/lib/attempts";

/** Student-facing view of their written answers (no model answer). */
export default function WrittenReview({ questions, answers, grades, graded }:
  { questions: Pick<WrittenQ, "id" | "question" | "marks">[]; answers: Record<string, string>; grades: Record<string, WrittenGrade>; graded: boolean }) {
  return (
    <div className="space-y-3">
      {questions.map((q, n) => {
        const g = grades[q.id];
        return (
          <div key={q.id} className="glass !rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cyan-500/15 text-sm font-bold text-cyan-300">W{n + 1}</span>
              <p className="flex-1 whitespace-pre-wrap font-semibold leading-relaxed">{q.question}</p>
              {graded && g
                ? <span className="shrink-0 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">{g.marks}/{q.marks}</span>
                : <span className="shrink-0 rounded-full bg-white/5 px-3 py-1 text-xs text-white/50">{q.marks} marks</span>}
            </div>
            <div className="mt-4"><CodeRunner value={answers[q.id] || "// no answer"} readOnly rows={4} /></div>
            {graded && g?.feedback && (
              <p className="mt-3 flex gap-2 rounded-xl bg-violet-500/10 p-3 text-sm text-violet-100">
                <LuMessageSquare className="mt-0.5 size-4 shrink-0" /> {g.feedback}
              </p>
            )}
            {!graded && <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300/80"><LuHourglass className="size-3.5" /> Awaiting instructor review</p>}
          </div>
        );
      })}
    </div>
  );
}
