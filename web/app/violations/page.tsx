"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchViolations, reviewViolation, batchReviewViolations } from "@/lib/api";
import Badge from "@/components/Badge";
import { TableRowSkeleton } from "@/components/SkeletonLoader";
import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Filter,
  ShieldAlert,
  Check,
  CheckCheck,
  Sparkles,
  CheckSquare,
  Square,
} from "lucide-react";
import clsx from "clsx";

export default function ViolationsPage() {
  const queryClient = useQueryClient();
  const [filterResult, setFilterResult] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: violations, isLoading } = useQuery({
    queryKey: ["violations", filterResult],
    queryFn: () => fetchViolations(filterResult || undefined),
  });

  const reviewMutation = useMutation({
    mutationFn: (id: string) => reviewViolation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["violations"] });
    },
  });

  const batchMutation = useMutation({
    mutationFn: (payload: { result?: string; violation_ids?: string[] }) => batchReviewViolations(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["violations"] });
      setSelectedIds([]);
    },
  });

  const total = violations?.length ?? 0;
  const failCount = violations?.filter((v) => v.result === "fail").length ?? 0;
  const reviewedCount = violations?.filter((v) => v.reviewed).length ?? 0;
  const pendingInconclusiveCount = violations?.filter((v) => !v.reviewed && v.result === "inconclusive").length ?? 0;
  const unreviewedList = violations?.filter((v) => !v.reviewed) ?? [];

  function handleToggleSelectAll() {
    if (selectedIds.length === unreviewedList.length && unreviewedList.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(unreviewedList.map((v) => v.id));
    }
  }

  function handleToggleSelect(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-2">
            <ShieldAlert size={13} /> Enforcement & Monitoring
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Statutory Violations & Infractions</h1>
          <p className="text-sm text-slate-500">
            Track, audit, and acknowledge non-compliance detections under Legal Metrology Rules.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Batch Verify Inconclusive Button */}
          {pendingInconclusiveCount > 0 && (
            <button
              type="button"
              onClick={() => batchMutation.mutate({ result: "inconclusive" })}
              disabled={batchMutation.isPending}
              className="btn-forest text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              title="Acknowledge and mark all pending inconclusive checks as officer reviewed"
            >
              <CheckCheck size={16} />
              <span>
                {batchMutation.isPending
                  ? "Verifying Checks…"
                  : `Verify All Inconclusive (${pendingInconclusiveCount})`}
              </span>
            </button>
          )}

          {/* Batch Verify Selected Items */}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => batchMutation.mutate({ violation_ids: selectedIds })}
              disabled={batchMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <CheckSquare size={15} />
              <span>Verify Selected ({selectedIds.length})</span>
            </button>
          )}

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/80">
            {[
              { key: "", label: "All" },
              { key: "fail", label: "Non-Compliant" },
              { key: "inconclusive", label: "Inconclusive" },
              { key: "pass", label: "Passes" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilterResult(tab.key)}
                className={clsx(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                  filterResult === tab.key
                    ? "bg-white text-slate-900 shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center justify-between border-l-4 border-l-rose-500 shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Non-Compliant Findings</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">{failCount}</p>
          </div>
          <AlertTriangle size={24} className="text-rose-500/50" />
        </div>

        <div className="card p-4 flex items-center justify-between border-l-4 border-l-emerald-500 shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reviewed Infractions</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{reviewedCount}</p>
          </div>
          <CheckCircle2 size={24} className="text-emerald-500/50" />
        </div>

        <div className="card p-4 flex items-center justify-between border-l-4 border-l-forest-500 shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Rule Checks</p>
            <p className="text-2xl font-extrabold text-forest-700 mt-1">{total}</p>
          </div>
          <ShieldAlert size={24} className="text-forest-500/50" />
        </div>
      </div>

      {/* Violations Table */}
      <div className="card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70">
                <th className="px-4 py-3.5 w-10 text-center">
                  <button
                    type="button"
                    onClick={handleToggleSelectAll}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    title="Select/Deselect all unreviewed items"
                  >
                    {unreviewedList.length > 0 && selectedIds.length === unreviewedList.length ? (
                      <CheckSquare size={16} className="text-forest-700" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3.5 font-semibold">Outcome</th>
                <th className="px-6 py-3.5 font-semibold">Statutory Rule / Violation Details</th>
                <th className="px-6 py-3.5 font-semibold">Enforcement Status</th>
                <th className="px-6 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : (
                <>
                  {violations?.map((v) => (
                    <tr
                      key={v.id}
                      className={clsx(
                        "hover:bg-slate-50/80 transition-colors",
                        selectedIds.includes(v.id) && "bg-forest-50/40"
                      )}
                    >
                      <td className="px-4 py-4 text-center align-top">
                        {!v.reviewed && (
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(v.id)}
                            onChange={() => handleToggleSelect(v.id)}
                            className="rounded text-forest-600 focus:ring-forest-500 h-4 w-4 cursor-pointer"
                          />
                        )}
                      </td>
                      <td className="px-6 py-4 align-top">
                        <Badge value={v.result} />
                      </td>
                      <td className="px-6 py-4 text-slate-800 leading-relaxed max-w-2xl">
                        <p className="font-semibold text-slate-900 text-sm mb-0.5">{v.explanation}</p>
                        <p className="text-xs text-slate-400 font-mono">Rule ID: {v.rule_id}</p>
                      </td>
                      <td className="px-6 py-4 align-top">
                        {v.reviewed ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                            <Check size={12} /> Officer Reviewed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-semibold border border-amber-200">
                            <AlertTriangle size={12} /> Pending Action
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right align-top">
                        {!v.reviewed && (
                          <button
                            onClick={() => reviewMutation.mutate(v.id)}
                            disabled={reviewMutation.isPending}
                            className="inline-flex items-center gap-1 text-xs font-bold bg-forest-850 text-white px-3.5 py-1.5 rounded-xl hover:bg-forest-900 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                          >
                            <Check size={13} />
                            <span>{v.result === "fail" ? "Acknowledge" : "Verify & Close"}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {(!violations || violations.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No violations matching your filter criteria.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
