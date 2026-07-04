export function StatCard({ label, value, tone }: { label: string; value: number | string; tone?: "blue" | "amber" | "green" | "rose" }) {
  const bgByTone = {
    blue: "bg-blue-50",
    amber: "bg-amber-50",
    green: "bg-emerald-50",
    rose: "bg-rose-50",
  };

  return (
    <article className={`rounded-2xl border border-slate-200 p-4 ${bgByTone[tone ?? "blue"]}`}>
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </article>
  );
}
