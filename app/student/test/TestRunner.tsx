"use client";
import { LuArrowLeft, LuArrowRight, LuCheck, LuCircleCheck, LuTarget, LuPenLine } from "react-icons/lu";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveAnswer, saveWrittenAnswer, submitTest } from "@/app/actions/student";
import { LETTERS } from "@/lib/config";
import CodeRunner from "@/components/CodeRunner";

export type TestItem =
  | { kind: "mcq"; id: string; question: string; options: string[] }
  | { kind: "written"; id: string; question: string; marks: number };

export default function TestRunner({ items, initial, initialWritten }:
  { items: TestItem[]; initial: Record<string, number>; initialWritten: Record<string, string> }) {
  const [answers, setAnswers] = useState<Record<string, number>>(initial);
  const [texts, setTexts] = useState<Record<string, string>>(initialWritten);
  const isDone = (x: TestItem) => x.kind === "mcq" ? answers[x.id] !== undefined : !!texts[x.id]?.trim();
  const [cur, setCur] = useState(() => Math.max(0, items.findIndex((x) =>
    x.kind === "mcq" ? initial[x.id] === undefined : !initialWritten[x.id]?.trim())));
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [pending, start] = useTransition();
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const q = items[cur];
  const done = items.filter(isDone).length;
  const all = done === items.length;
  const last = cur === items.length - 1;
  const mcqCount = items.filter((x) => x.kind === "mcq").length;

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  function pick(i: number) {
    setAnswers((a) => ({ ...a, [q.id]: i }));
    saveAnswer(q.id, i);
  }
  function write(id: string, text: string) {
    setTexts((t) => ({ ...t, [id]: text }));
    clearTimeout(timers.current[id]);
    setSaving(true);
    timers.current[id] = setTimeout(async () => { await saveWrittenAnswer(id, text); setSaving(false); }, 800);
  }
  function submit() {
    start(async () => {
      const r = await submitTest(answers, texts);
      if (r?.error) { setErr(r.error); setConfirm(false); }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div>
        {/* progress */}
        <div className="mb-5 flex items-center gap-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-500" style={{ width: `${(done / items.length) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold text-white/70">{done}/{items.length}</span>
        </div>

        <div key={q.id} className="glass animate-rise p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <p className="label !mb-0">Question {cur + 1} of {items.length}</p>
            {q.kind === "written" && <span className="rounded-full bg-cyan-500/15 px-3 py-0.5 text-xs font-semibold text-cyan-300">Coding task · {q.marks} marks</span>}
          </div>
          <h2 className="mt-2 whitespace-pre-wrap text-xl font-bold leading-relaxed sm:text-2xl">{q.question}</h2>

          {q.kind === "mcq" ? (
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
          ) : (
            <div className="mt-6">
              <CodeRunner value={texts[q.id] ?? ""} onChange={(v) => write(q.id, v.slice(0, 5000))} rows={14} />
              <p className="mt-2 text-xs text-white/40">Write your JavaScript solution, press <b>Run</b> to check the output, then move on. Your instructor will run and mark your code.</p>
              <div className="mt-2 flex justify-between text-xs text-white/40">
                <span>{saving ? "Saving…" : "Saved automatically"}</span>
                <span>{(texts[q.id] ?? "").length}/5000</span>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3">
            <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="btn btn-ghost"><LuArrowLeft className="inline size-4" /> Previous</button>
            {last || all
              ? <button disabled={!all} onClick={() => setConfirm(true)} className="btn btn-primary">{all ? <>Submit test <LuCheck className="size-4" /></> : `${items.length - done} left`}</button>
              : null}
            {!last && <button onClick={() => setCur(cur + 1)} className="btn btn-ghost">Next <LuArrowRight className="inline size-4" /></button>}
          </div>
          {err && <p className="mt-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{err}</p>}
        </div>
      </div>

      {/* navigator */}
      <aside className="glass h-fit p-5 lg:sticky lg:top-24">
        <p className="label">MCQs</p>
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
          {items.slice(0, mcqCount).map((x, i) => <NavBtn key={x.id} n={i + 1} active={i === cur} done={isDone(x)} onClick={() => setCur(i)} />)}
        </div>
        {items.length > mcqCount && (
          <>
            <p className="label mt-5 flex items-center gap-1.5"><LuPenLine className="size-3.5" /> Coding tasks</p>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
              {items.slice(mcqCount).map((x, j) => {
                const i = mcqCount + j;
                return <NavBtn key={x.id} n={i + 1} active={i === cur} done={isDone(x)} onClick={() => setCur(i)} written />;
              })}
            </div>
          </>
        )}
        <div className="mt-4 flex gap-4 text-xs text-white/50">
          <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-gradient-to-br from-violet-500 to-fuchsia-500" />Answered</span>
          <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-white/10" />Pending</span>
        </div>
        <button disabled={!all} onClick={() => setConfirm(true)} className="btn btn-primary mt-5 w-full">Submit test</button>
        {!all && <p className="mt-2 text-center text-xs text-white/40">Answer all {items.length} to submit</p>}
      </aside>

      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass animate-rise w-full max-w-sm !bg-ink-900/90 p-7 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500"><LuTarget className="size-7" /></div>
            <h3 className="mt-3 text-xl font-bold">Submit your test?</h3>
            <p className="mt-2 text-sm text-white/60">
              You can&apos;t change your answers after submitting. Your MCQ result appears straight away
              {items.length > mcqCount ? "; your code is checked by your instructor" : ""}.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => setConfirm(false)} disabled={pending} className="btn btn-ghost">Review</button>
              <button onClick={submit} disabled={pending} className="btn btn-primary">{pending ? "Submitting…" : "Submit"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NavBtn({ n, active, done, onClick, written }: { n: number; active: boolean; done: boolean; onClick: () => void; written?: boolean }) {
  return (
    <button onClick={onClick}
      className={`aspect-square rounded-xl text-sm font-bold transition
        ${active ? "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-ink-900" : ""}
        ${done ? (written ? "bg-gradient-to-br from-cyan-500 to-violet-500 text-white" : "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white") : "bg-white/5 text-white/50 hover:bg-white/10"}`}>
      {n}
    </button>
  );
}
