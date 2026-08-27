import clsx from "clsx";

export function Skeleton({
  className,
  rounded = "rounded-lg",
}: {
  className?: string;
  rounded?: string;
}) {
  return <div className={clsx("skeleton", rounded, className)} />;
}

export function StatCardSkeleton() {
  return (
    <div className="card p-5 flex flex-col justify-between border border-slate-200/80">
      <div className="flex items-center justify-between mb-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-10 w-10" rounded="rounded-xl" />
      </div>
      <div className="flex items-baseline justify-between mt-2">
        <Skeleton className="h-7 w-16" />
        <Skeleton className="h-3 w-10" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <Skeleton className={clsx("h-4", i === 0 ? "w-24" : i === 1 ? "w-40" : "w-20")} />
        </td>
      ))}
    </tr>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={clsx("h-3.5", i === lines - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

export function DetailHeaderSkeleton() {
  return (
    <div className="card p-8 bg-white border border-slate-200 space-y-4">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-8 w-80" />
      <Skeleton className="h-3.5 w-60" />
    </div>
  );
}
