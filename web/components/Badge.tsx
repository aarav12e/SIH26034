import clsx from "clsx";

const STYLES: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  compliant: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    border: "border-emerald-200/80",
  },
  non_compliant: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    dot: "bg-rose-500",
    border: "border-rose-200/80",
  },
  partially_compliant: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-500",
    border: "border-amber-200/80",
  },
  inconclusive: {
    bg: "bg-slate-100",
    text: "text-slate-700",
    dot: "bg-slate-400",
    border: "border-slate-200",
  },
  finalized: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    dot: "bg-blue-500",
    border: "border-blue-200/80",
  },
  in_progress: {
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
    border: "border-indigo-200/80",
  },
  requires_review: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-500",
    border: "border-amber-200/80",
  },
  auto_verified: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    border: "border-emerald-200/80",
  },
  reviewed_corrected: {
    bg: "bg-sky-50",
    text: "text-sky-700",
    dot: "bg-sky-500",
    border: "border-sky-200/80",
  },
  pass: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    border: "border-emerald-200/80",
  },
  fail: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    dot: "bg-rose-500",
    border: "border-rose-200/80",
  },
};

export default function Badge({ value }: { value?: string | null }) {
  if (!value) return <span className="text-slate-400 text-xs">—</span>;

  const style = STYLES[value] || {
    bg: "bg-slate-100",
    text: "text-slate-600",
    dot: "bg-slate-400",
    border: "border-slate-200",
  };

  const label = value.replace(/_/g, " ");

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border capitalize whitespace-nowrap shrink-0 transition-all",
        style.bg,
        style.text,
        style.border
      )}
    >
      <span className={clsx("h-1.5 w-1.5 rounded-full shrink-0", style.dot)} />
      <span>{label}</span>
    </span>
  );
}
