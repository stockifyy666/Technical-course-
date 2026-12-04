"use client";
import { LuPlus, LuUpload } from "react-icons/lu";
import { useActionState, useEffect, useRef, useState } from "react";
import { addQuestion, bulkAddQuestions } from "@/app/actions/admin";
import { LETTERS } from "@/lib/config";

const SAMPLE = `Q: What is the capital of France?
A) Berlin
B) Paris
C) Rome
D) Madrid
Answer: B

Q: 5 x 6 = ?
A) 30
B) 11
C) 56
D) 25
Answer: A`;

export default function QuestionForms() {
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [s1, a1, p1] = useActionState(addQuestion, undefined);
  const [s2, a2, p2] = useActionState(bulkAddQuestions, undefined);
  const f1 = useRef<HTMLFormElement>(null);
  const f2 = useRef<HTMLFormElement>(null);
  useEffect(() => { if (s1?.success) f1.current?.reset(); }, [s1]);
  useEffect(() => { if (s2?.success) f2.current?.reset(); }, [s2]);
  const state = tab === "single" ? s1 : s2;

  return (
    <div className="glass p-5 sm:p-7">
      <div className="mb-5 inline-flex rounded-xl bg-white/5 p-1">
        {(["single", "bulk"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t ? "bg-white/15 text-white" : "text-white/50 hover:text-white"}`}>
            {t === "single" ? "Add one" : "Bulk import"}
          </button>
        ))}
      </div>

      {tab === "single" ? (
        <form ref={f1} action={a1} className="space-y-4">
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
          <button disabled={p1} className="btn btn-primary w-full">{p1 ? "Saving…" : <><LuPlus className="size-4" /> Add question</>}</button>
        </form>
      ) : (
        <form ref={f2} action={a2} className="space-y-4">
          <div>
            <label className="label">Paste questions (blank line between each)</label>
            <textarea name="bulk" required rows={12} className="field font-mono text-sm" placeholder={SAMPLE} />
          </div>
          <button disabled={p2} className="btn btn-primary w-full">{p2 ? "Importing…" : <><LuUpload className="size-4" /> Import questions</>}</button>
        </form>
      )}
      {state?.error && <p className="mt-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{state.success}</p>}
    </div>
  );
}
