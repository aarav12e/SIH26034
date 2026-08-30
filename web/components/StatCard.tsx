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
      iconBg: "bg-forest-50 text-forest-850 border border-forest-200",
      text: "text-slate-900",
      border: "border-slate-200/90 hover:border-forest-400 shadow-sm",
    },
    good: {
      bg: "bg-white",
      iconBg: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      text: "text-emerald-800",
      border: "border-slate-200/90 hover:border-emerald-400 shadow-sm",
    },
    bad: {
      bg: "bg-white",
      iconBg: "bg-rose-50 text-rose-700 border border-rose-200",
      text: "text-rose-800",
      border: "border-slate-200/90 hover:border-rose-400 shadow-sm",
    },
    warn: {
      bg: "bg-white",
      iconBg: "bg-amber-50 text-amber-700 border border-amber-200",
      text: "text-amber-800",
      border: "border-slate-200/90 hover:border-amber-400 shadow-sm",
    },
    info: {
      bg: "bg-white",
      iconBg: "bg-forest-50 text-forest-700 border border-forest-200",
      text: "text-forest-800",
      border: "border-slate-200/90 hover:border-forest-400 shadow-sm",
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
