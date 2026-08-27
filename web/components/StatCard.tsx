import clsx from "clsx";
import { LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  trend,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "default" | "good" | "bad" | "warn" | "info";
  trend?: string;
}) {
  const STYLES: Record<string, { bg: string; iconBg: string; text: string; border: string }> = {
    default: {
      bg: "bg-white",
      iconBg: "bg-brand-50 text-brand-600 border border-brand-100",
      text: "text-slate-900",
      border: "border-slate-200/80 hover:border-brand-300",
    },
    good: {
      bg: "bg-white",
      iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100",
      text: "text-emerald-700",
      border: "border-slate-200/80 hover:border-emerald-300",
    },
    bad: {
      bg: "bg-white",
      iconBg: "bg-rose-50 text-rose-600 border border-rose-100",
      text: "text-rose-700",
      border: "border-slate-200/80 hover:border-rose-300",
    },
    warn: {
      bg: "bg-white",
      iconBg: "bg-amber-50 text-amber-600 border border-amber-100",
      text: "text-amber-700",
      border: "border-slate-200/80 hover:border-amber-300",
    },
    info: {
      bg: "bg-white",
      iconBg: "bg-sky-50 text-sky-600 border border-sky-100",
      text: "text-sky-700",
      border: "border-slate-200/80 hover:border-sky-300",
    },
  };

  const style = STYLES[tone] || STYLES.default;

  return (
    <div
      className={clsx(
        "card card-hover p-5 flex flex-col justify-between relative overflow-hidden group border",
        style.border
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <div className={clsx("h-10 w-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm", style.iconBg)}>
          <Icon size={20} />
        </div>
      </div>
      <div className="flex items-baseline justify-between mt-1">
        <p className={clsx("text-3xl font-extrabold tracking-tight", style.text)}>
          {value}
        </p>
        {trend && (
          <span className="text-[11px] font-medium text-slate-400">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
