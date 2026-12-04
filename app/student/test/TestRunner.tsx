"use client";
import { LuArrowLeft, LuArrowRight, LuCheck, LuCircleCheck, LuTarget } from "react-icons/lu";
import { useState, useTransition } from "react";
import { saveAnswer, submitTest } from "@/app/actions/student";
import { LETTERS } from "@/lib/config";

type Q = { id: string; question: string; options: string[] };

export default function TestRunner({ questions, initial }: { questions: Q[]; initial: Record<string, number> }) {
  const [answers, setAnswers] = useState<Record<string, number>>(initial);
  const [cur, setCur] = useState(() => Math.max(0, questions.findIndex((q) => initial[q.id] === undefined)));
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const q = questions[cur];
  const done = questions.filter((x) => answers[x.id] !== undefined).length;
  const all = done === questions.length;
  const last = cur === questions.length - 1;

  function pick(i: number) {
    setAnswers((a) => ({ ...a, [q.id]: i }));
    saveAnswer(q.id, i);
  }
  function submit() {
    start(async () => {
      const r = await submitTest(answers);
      if (r?.error) { setErr(r.error); setConfirm(false); }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        {/* progress */}
        <div className="mb-5 flex items-center gap-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-500" style={{ width: `${(done / questions.length) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold text-white/70">{done}/{questions.length}</span>
        </div>

        <div key={q.id} className="glass animate-rise p-5 sm:p-8">
          <p className="label">Question {cur + 1} of {questions.length}</p>
          <h2 className="mt-2 text-xl font-bold leading-relaxed sm:text-2xl">{q.question}</h2>
          <div className="mt-6 grid gap-3">
            {q.options.map((o, i) => {
              const sel = answers[q.id] === i;
              return (
                <button key={i} onClick={() => pick(i)}
                  className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition-all
                    ${sel ? "border-fuchsia-400/60 bg-gradient-to-r from-violet-600/30 to-fuchsia-600/20 shadow-lg shadow-fuchsia-900/30" : "border-white/10 bg-white/[.03] hover:border-white/25 hover:bg-white/[.06]"}`}>
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl font-bold transition
                    ${sel ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white" : "bg-white/5 text-white/60 group-hover:text-white"}`}>{LETTERS[i]}</span>
                  <span className="flex-1 font-medium">{o}</span>
                  {sel && <LuCircleCheck className="size-5 text-fuchsia-300" />}
                </button>
              );
            })}
          </div>
          <div className="mt-8 flex items-center justify-between gap-3">
            <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="btn btn-ghost"><LuArrowLeft className="inline size-4" /> Previous</button>
            {last || all
              ? <button disabled={!all} onClick={() => setConfirm(true)} className="btn btn-primary">{all ? <>Submit test <LuCheck className="size-4" /></> : `${questions.length - done} left`}</button>
              : null}
            {!last && <button onClick={() => setCur(cur + 1)} className="btn btn-ghost">Next <LuArrowRight className="inline size-4" /></button>}
          </div>
          {err && <p className="mt-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{err}</p>}
        </div>
      </div>

      {/* navigator */}
      <aside className="glass h-fit p-5 lg:sticky lg:top-24">
        <p className="label">Navigator</p>
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
          {questions.map((x, i) => (
            <button key={x.id} onClick={() => setCur(i)}
              className={`aspect-square rounded-xl text-sm font-bold transition
                ${i === cur ? "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-ink-900" : ""}
                ${answers[x.id] !== undefined ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}>
              {i + 1}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-4 text-xs text-white/50">
          <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-gradient-to-br from-violet-500 to-fuchsia-500" />Answered</span>
          <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-white/10" />Pending</span>
        </div>
        <button disabled={!all} onClick={() => setConfirm(true)} className="btn btn-primary mt-5 w-full">Submit test</button>
        {!all && <p className="mt-2 text-center text-xs text-white/40">Answer all {questions.length} to submit</p>}
      </aside>

      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass animate-rise w-full max-w-sm !bg-ink-900/90 p-7 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500"><LuTarget className="size-7" /></div>
            <h3 className="mt-3 text-xl font-bold">Submit your test?</h3>
            <p className="mt-2 text-sm text-white/60">You can&apos;t change your answers after submitting.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => setConfirm(false)} disabled={pending} className="btn btn-ghost">Review</button>
              <button onClick={submit} disabled={pending} className="btn btn-primary">{pending ? "Grading…" : "Submit"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
