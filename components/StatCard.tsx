export default function StatCard({ label, value, hint, accent }: { label: string; value: string | number; hint?: string; accent: string }) {
  return (
    <div className="glass relative overflow-hidden p-5 sm:p-6">
      <div className={`absolute -right-8 -top-8 size-28 rounded-full blur-2xl opacity-60 ${accent}`} />
      <p className="label !mb-2">{label}</p>
      <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">{value}</p>
      {hint && <p className="mt-1 text-sm text-white/50">{hint}</p>}
    </div>
  );
}
