export default function ScoreRing({ score, total, size = 180 }: { score: number; total: number; size?: number }) {
  const pct = total ? score / total : 0;
  const r = 44, c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" /><stop offset="50%" stopColor="#d946ef" /><stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="url(#ring)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset 1.2s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-extrabold leading-none" style={{ fontSize: size / 4.5 }}>{Math.round(pct * 100)}%</p>
          <p className="mt-1 text-white/50" style={{ fontSize: Math.max(11, size / 13) }}>{score} / {total}</p>
        </div>
      </div>
    </div>
  );
}
