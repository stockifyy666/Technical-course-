"use client";
import { LuPlus, LuUpload } from "react-icons/lu";
import { useActionState, useEffect, useRef, useState } from "react";
import { addQuestion, bulkAddQuestions } from "@/app/actions/admin";
import { DEFAULT_WRITTEN_MARKS, LETTERS } from "@/lib/config";

const SAMPLE = `Q: Which keyword declares a block-scoped variable?
A) var
B) let
C) function
D) global
Answer: B

W: Explain the difference between == and ===.
Marks: 5
Model: == compares after type conversion, === compares value and type.`;

type Tab = "mcq" | "written" | "bulk";

export default function QuestionForms() {
  const [tab, setTab] = useState<Tab>("mcq");
  const [s1, a1, p1] = useActionState(addQuestion, undefined);
  const [s2, a2, p2] = useActionState(bulkAddQuestions, undefined);
  const f1 = useRef<HTMLFormElement>(null);
  const f2 = useRef<HTMLFormElement>(null);
  useEffect(() => { if (s1?.success) f1.current?.reset(); }, [s1]);
  useEffect(() => { if (s2?.success) f2.current?.reset(); }, [s2]);
  const state = tab === "bulk" ? s2 : s1;

  return (
    <div className="glass p-5 sm:p-7">
      <div className="mb-5 inline-flex rounded-xl bg-white/5 p-1">
        {([["mcq", "MCQ"], ["written", "Written"], ["bulk", "Bulk import"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t ? "bg-white/15 text-white" : "text-white/50 hover:text-white"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "mcq" && (
        <form ref={f1} action={a1} className="space-y-4">
          <input type="hidden" name="type" value="mcq" />
          <div><label className="label">Question</label><textarea name="question" required rows={3} className="field resize-none" placeholder="Type the question…" /></div>
          <div className="space-y-2.5">
            <label className="label">Options — select the correct one</label>
            {LETTERS.map((L, i) => (
              <label key={L} className="flex items-center gap-3 rounded-xl has-[:checked]:bg-emerald-500/10 has-[:checked]:ring-1 has-[:checked]:ring-emerald-400/40">
                <input type="radio" name="correct" value={i} required className="peer sr-only" />
                <span className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-white/5 font-bold text-white/60 peer-checked:bg-emerald-500 peer-checked:text-white">{L}</span>
                <input name={`option${i}`} required className="field !border-transparent !bg-transparent" placeholder={`Option ${L}`} />
              </label>
            ))}
          </div>
          <button disabled={p1} className="btn btn-primary w-full">{p1 ? "Saving…" : <><LuPlus className="size-4" /> Add MCQ</>}</button>
        </form>
      )}

      {tab === "written" && (
        <form ref={f1} action={a1} className="space-y-4">
          <input type="hidden" name="type" value="written" />
          <div><label className="label">Question</label><textarea name="question" required rows={3} className="field resize-none" placeholder="e.g. Write a program that prints the even numbers from 1 to 20." /></div>
          <div><label className="label">Marks</label><input name="marks" type="number" min={1} max={100} defaultValue={DEFAULT_WRITTEN_MARKS} required className="field" /></div>
          <div>
            <label className="label">Model solution code (only you see this)</label>
            <textarea name="model_answer" rows={6} className="field resize-y font-mono text-sm" placeholder={"// your solution\nconsole.log(...)"} />
          </div>
          <button disabled={p1} className="btn btn-primary w-full">{p1 ? "Saving…" : <><LuPlus className="size-4" /> Add written question</>}</button>
        </form>
      )}

      {tab === "bulk" && (
        <form ref={f2} action={a2} className="space-y-4">
          <div>
            <label className="label">Paste MCQs (Q:) and written questions (W:), blank line between each</label>
            <textarea name="bulk" required rows={14} className="field font-mono text-sm" placeholder={SAMPLE} />
          </div>
          <button disabled={p2} className="btn btn-primary w-full">{p2 ? "Importing…" : <><LuUpload className="size-4" /> Import questions</>}</button>
        </form>
      )}

      {state?.error && <p className="mt-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{state.success}</p>}
    </div>
  );
}
