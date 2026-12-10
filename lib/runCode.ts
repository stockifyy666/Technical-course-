// Runs student JavaScript in a Web Worker (no DOM, no page access) with a time limit.
export type OutLine = { type: "log" | "warn" | "error" | "info"; text: string };
export type RunResult = { lines: OutLine[]; timedOut: boolean; ms: number };

const WORKER_SRC = `(() => {
const MAX = 500; let count = 0;
function insp(v, d) {
  if (typeof v === "string") return d ? JSON.stringify(v) : v;
  if (v === null || v === undefined || typeof v === "number" || typeof v === "boolean" || typeof v === "symbol") return String(v);
  if (typeof v === "bigint") return v + "n";
  if (typeof v === "function") return "[Function " + (v.name || "anonymous") + "]";
  if (v instanceof Error) return v.name + ": " + v.message;
  if (d > 2) return Array.isArray(v) ? "[Array]" : "[Object]";
  try {
    if (Array.isArray(v)) return v.length ? "[ " + v.map(x => insp(x, d + 1)).join(", ") + " ]" : "[]";
    const e = Object.entries(v);
    return e.length ? "{ " + e.map(([k, x]) => k + ": " + insp(x, d + 1)).join(", ") + " }" : "{}";
  } catch (_) { return String(v); }
}
function send(type, args) {
  if (++count > MAX) { if (count === MAX + 1) postMessage({ type: "warn", text: "… output limit reached" }); return; }
  postMessage({ type, text: args.map(a => insp(a, 0)).join(" ") });
}
console.log = (...a) => send("log", a);
console.info = (...a) => send("info", a);
console.warn = (...a) => send("warn", a);
console.error = (...a) => send("error", a);
self.addEventListener("unhandledrejection", e => send("error", ["Uncaught (in promise) " + insp(e.reason, 0)]));
self.onmessage = (e) => {
  try { (0, eval)(e.data); }
  catch (err) { send("error", [err && err.name ? err.name + ": " + err.message : String(err)]); }
  setTimeout(() => postMessage({ type: "__done" }), 300);
};
})();
`;

export function runJs(code: string, timeoutMs = 3000): Promise<RunResult> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    const worker = new Worker(url);
    const lines: OutLine[] = [];
    const t0 = performance.now();
    let finished = false;
    const finish = (timedOut: boolean) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ lines, timedOut, ms: Math.round(performance.now() - t0) });
    };
    const timer = setTimeout(() => finish(true), timeoutMs);
    worker.onmessage = (e) => {
      if (e.data?.type === "__done") finish(false);
      else lines.push(e.data as OutLine);
    };
    worker.onerror = (e) => { e.preventDefault(); lines.push({ type: "error", text: e.message || "Error" }); finish(false); };
    worker.postMessage(code);
  });
}
