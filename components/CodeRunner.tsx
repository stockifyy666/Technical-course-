"use client";
import { LuPlay, LuLoaderCircle, LuTerminal, LuEraser } from "react-icons/lu";
import { useRef, useState } from "react";
import { runJs, type RunResult } from "@/lib/runCode";

const COLORS = { log: "text-white/85", info: "text-cyan-300", warn: "text-amber-300", error: "text-rose-300" };

/** Code editor (or read-only code view) with a Run button and console output. */
export default function CodeRunner({ value, onChange, readOnly = false, rows = 14, placeholder }:
  { value: string; onChange?: (v: string) => void; readOnly?: boolean; rows?: number; placeholder?: string }) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  async function run() {
    setRunning(true);
    setResult(await runJs(value));
    setRunning(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); return; }
    if (e.key !== "Tab" || readOnly) return;
    e.preventDefault();
    const el = e.currentTarget, s = el.selectionStart, end = el.selectionEnd;
    const next = value.slice(0, s) + "  " + value.slice(end);
    onChange?.(next);
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 2; });
  }

  const lineCount = Math.max(rows, value.split("\n").length);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0a16]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[.03] px-3 py-2">
        <span className="flex items-center gap-2 text-xs font-semibold text-white/50">
          <span className="flex gap-1"><i className="size-2.5 rounded-full bg-rose-400/70" /><i className="size-2.5 rounded-full bg-amber-400/70" /><i className="size-2.5 rounded-full bg-emerald-400/70" /></span>
          script.js
        </span>
        <button type="button" onClick={run} disabled={running || !value.trim()}
          className="btn !rounded-lg !px-3 !py-1.5 text-xs bg-emerald-500/90 text-white hover:bg-emerald-500">
          {running ? <LuLoaderCircle className="size-3.5 animate-spin" /> : <LuPlay className="size-3.5" />} Run
          <span className="hidden opacity-60 sm:inline">Ctrl+Enter</span>
        </button>
      </div>
      <div className="flex max-h-[28rem] overflow-auto">
        <div aria-hidden className="select-none py-3 pl-3 pr-2 text-right font-mono text-sm leading-6 text-white/20">
          {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <textarea ref={ref} value={value} readOnly={readOnly} spellCheck={false} rows={lineCount}
          onChange={(e) => onChange?.(e.target.value)} onKeyDown={onKeyDown}
          placeholder={placeholder ?? "// Write your JavaScript here\nconsole.log(\"Hello\");"}
          className="w-full resize-none bg-transparent py-3 pr-4 font-mono text-sm leading-6 text-white/90 outline-none placeholder:text-white/25"
          style={{ tabSize: 2 }} />
      </div>
      {result && (
        <div className="border-t border-white/10 bg-black/40">
          <div className="flex items-center justify-between px-3 py-2 text-xs text-white/40">
            <span className="flex items-center gap-1.5 font-semibold"><LuTerminal className="size-3.5" /> Output · {result.ms} ms</span>
            <button type="button" onClick={() => setResult(null)} className="flex items-center gap-1 hover:text-white"><LuEraser className="size-3.5" /> Clear</button>
          </div>
          <div className="max-h-64 overflow-auto px-4 pb-3 font-mono text-sm leading-6">
            {result.lines.length === 0 && !result.timedOut && <p className="text-white/40">(no output — use console.log() to print)</p>}
            {result.lines.map((l, i) => <pre key={i} className={`whitespace-pre-wrap break-words ${COLORS[l.type]}`}>{l.text}</pre>)}
            {result.timedOut && <p className="text-rose-300">Stopped: the code ran longer than 3 seconds (infinite loop?).</p>}
          </div>
        </div>
      )}
    </div>
  );
}
