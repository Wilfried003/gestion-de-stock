type StatCardProps = {
  label: string;
  value: string | number;
  helpText?: string;
  color?: "amber" | "red" | "green" | "slate";
};

const COLOR_STYLES: Record<NonNullable<StatCardProps["color"]>, string> = {
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  green: "bg-emerald-50 text-emerald-700",
  slate: "bg-slate-50 text-slate-700",
};

export default function StatCard({ label, value, helpText, color = "slate" }: StatCardProps) {
  return (
    <div className={`rounded-xl border border-slate-200 p-5 shadow-sm ${COLOR_STYLES[color]}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
      {helpText ? <div className="mt-1 text-sm text-slate-600">{helpText}</div> : null}
    </div>
  );
}
