"use client";
import { LuSave, LuPenLine } from "react-icons/lu";
import { useActionState } from "react";
import { gradeWritten } from "@/app/actions/admin";
import CodeRunner from "@/components/CodeRunner";
import type { WrittenGrade, WrittenQ } from "@/lib/attempts";

export default function GradeForm({ attemptId, questions, answers, grades, canGrade }:
  { attemptId: string; questions: WrittenQ[]; answers: Record<string, string>; grades: Record<string, WrittenGrade>; canGrade: boolean }) {
  const [state, action, pending] = useActionState(gradeWritten.bind(null, attemptId), undefined);
  return (
    <form action={action} className="space-y-4">
      {questions.map((q, n) => (
        <div key={q.id} className="glass !rounded-2xl p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cyan-500/15 text-sm font-bold text-cyan-300">W{n + 1}</span>
            <p className="flex-1 whitespace-pre-wrap font-semibold leading-relaxed">{q.question}</p>
            <span className="shrink-0 rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">{q.marks} marks</span>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="label">Student&apos;s code — press Run to see its output</p>
              <CodeRunner value={answers[q.id] || "// no answer"} readOnly rows={6} />
            </div>
            <div>
              <p className="label flex items-center gap-1.5"><LuPenLine className="size-3.5" /> Model solution</p>
              <CodeRunner value={q.model_answer || "// no model solution added"} readOnly rows={6} />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[140px_1fr]">
            <div>
              <label className="label" htmlFor={`m_${q.id}`}>Marks / {q.marks}</label>
              <input id={`m_${q.id}`} name={`marks_${q.id}`} type="number" min={0} max={q.marks} step="0.5" required disabled={!canGrade}
                defaultValue={grades[q.id]?.marks ?? ""} className="field" placeholder="0" />
            </div>
            <div>
              <label className="label" htmlFor={`f_${q.id}`}>Feedback (optional, student sees it)</label>
              <input id={`f_${q.id}`} name={`feedback_${q.id}`} disabled={!canGrade}
                defaultValue={grades[q.id]?.feedback ?? ""} className="field" placeholder="Good explanation, but missing an example…" />
            </div>
          </div>
        </div>
      ))}
      {state?.error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{state.success}</p>}
      {canGrade
        ? <button disabled={pending} className="btn btn-primary w-full sm:w-auto"><LuSave className="size-4" /> {pending ? "Saving…" : "Save marks & publish result"}</button>
        : <p className="text-sm text-white/50">You can mark these once the student submits the test.</p>}
    </form>
  );
}
