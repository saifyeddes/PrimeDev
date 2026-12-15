import type { Dictionary } from "@/i18n";
import { daysUntil } from "@/lib/pricing";
import { t } from "@/i18n";

const statusColors: Record<string, string> = {
  NEW: "bg-sky-100 text-sky-800",
  UNDER_REVIEW: "bg-indigo-100 text-indigo-800",
  QUOTATION_SENT: "bg-violet-100 text-violet-800",
  ACCEPTED: "bg-teal-100 text-teal-800",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  AWAITING_FEEDBACK: "bg-orange-100 text-orange-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-slate-200 text-slate-600",
};

export function StatusBadge({ status, d }: { status: string; d: Dictionary }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${statusColors[status] ?? "bg-slate-100"}`}>
      {d.statuses[status as keyof Dictionary["statuses"]] ?? status}
    </span>
  );
}

export function DeadlineBadge({ deadline, status, d }: { deadline: Date | null; status: string; d: Dictionary }) {
  if (!deadline || status === "COMPLETED" || status === "CANCELLED") return null;
  const days = daysUntil(deadline);
  const r = d.admin.requests;
  if (days < 0) return <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700">{r.overdue}</span>;
  if (days === 0) return <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700">{r.today}</span>;
  const color = days <= 3 ? "bg-red-50 text-red-700" : days <= 7 ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600";
  return <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${color}`}>{t(r.daysLeft, { days })}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      <span className="text-xs text-slate-500">{value}%</span>
    </div>
  );
}
