"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchViolations, reviewViolation, batchReviewViolations } from "@/lib/api";
import Badge from "@/components/Badge";
import { TableRowSkeleton } from "@/components/SkeletonLoader";
import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Check,
  CheckCheck,
  CheckSquare,
  Square,
  Search,
  X,
  RotateCcw,
} from "lucide-react";
import clsx from "clsx";
import { useToast } from "@/components/Toast";

export default function ViolationsPage() {
  const queryClient = useQueryClient();
  const { success } = useToast();
  const [filterResult, setFilterResult] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: rawViolations, isLoading } = useQuery({
    queryKey: ["violations", filterResult],
    queryFn: () => fetchViolations(filterResult || undefined),
  });

  const violations = (rawViolations || []).filter((v) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      v.explanation?.toLowerCase().includes(q) ||
      v.rule_id?.toLowerCase().includes(q) ||
      v.result?.toLowerCase().includes(q)
    );
  });

  const reviewMutation = useMutation({
    mutationFn: (id: string) => reviewViolation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["violations"] });
      success("Infraction Reviewed", "Marked as officer verified");
    },
  });

  const batchMutation = useMutation({
    mutationFn: (payload: { result?: string; violation_ids?: string[] }) => batchReviewViolations(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["violations"] });
      setSelectedIds([]);
      success("Batch Verification Complete", "Selected infractions updated successfully");
    },
  });

  const total = rawViolations?.length ?? 0;
  const failCount = rawViolations?.filter((v) => v.result === "fail").length ?? 0;
  const reviewedCount = rawViolations?.filter((v) => v.reviewed).length ?? 0;
  const pendingInconclusiveCount = rawViolations?.filter((v) => !v.reviewed && v.result === "inconclusive").length ?? 0;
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
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-2">
            <ShieldAlert size={13} /> Enforcement & Monitoring
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Statutory Violations & Infractions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track, audit, and acknowledge non-compliance detections under Legal Metrology Rules.
          </p>
        </div>

        {/* Action Toolbar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              className="input pl-9 pr-8 text-xs sm:text-sm py-2"
              placeholder="Search rule or keyword…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-colors"
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/80 overflow-x-auto scrollbar-none">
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
                  "px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap active:scale-95",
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="card p-4 flex items-center justify-between border-l-4 border-l-rose-500 shadow-sm hover:-translate-y-0.5 transition-transform">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Non-Compliant Findings</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">{failCount}</p>
          </div>
          <AlertTriangle size={24} className="text-rose-500/40" />
        </div>

        <div className="card p-4 flex items-center justify-between border-l-4 border-l-emerald-500 shadow-sm hover:-translate-y-0.5 transition-transform">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reviewed Infractions</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{reviewedCount}</p>
          </div>
          <CheckCircle2 size={24} className="text-emerald-500/40" />
        </div>

        <div className="card p-4 flex items-center justify-between border-l-4 border-l-forest-500 shadow-sm hover:-translate-y-0.5 transition-transform">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Rule Checks</p>
            <p className="text-2xl font-extrabold text-forest-700 mt-1">{total}</p>
          </div>
          <ShieldAlert size={24} className="text-forest-500/40" />
        </div>
      </div>

      {/* MOBILE-RESPONSIVE VIEW (< md screens) */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-4 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/4" />
              <div className="h-5 bg-slate-100 rounded w-full" />
              <div className="h-4 bg-slate-100 rounded w-1/3" />
            </div>
          ))
        ) : (
          <>
            {violations.map((v) => (
              <div
                key={v.id}
                className={clsx(
                  "card p-4 space-y-3 transition-all shadow-xs",
                  selectedIds.includes(v.id) ? "border-forest-400 bg-forest-50/30" : "hover:border-slate-300"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!v.reviewed && (
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(v.id)}
                        onChange={() => handleToggleSelect(v.id)}
                        className="rounded text-forest-600 focus:ring-forest-500 h-4 w-4 cursor-pointer"
                      />
                    )}
                    <span className="font-mono text-xs font-bold text-slate-500">Rule ID: {v.rule_id}</span>
                  </div>
                  <Badge value={v.result} />
                </div>

                <p className="text-sm font-semibold text-slate-900 leading-relaxed">{v.explanation}</p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  {v.reviewed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                      <Check size={12} /> Officer Reviewed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-semibold border border-amber-200">
                      <AlertTriangle size={12} /> Pending Action
                    </span>
                  )}

                  {!v.reviewed && (
                    <button
                      onClick={() => reviewMutation.mutate(v.id)}
                      disabled={reviewMutation.isPending}
                      className="inline-flex items-center gap-1 text-xs font-bold bg-forest-850 text-white px-3 py-1.5 rounded-xl hover:bg-forest-900 transition-all shadow-xs active:scale-95 cursor-pointer"
                    >
                      <Check size={12} />
                      <span>{v.result === "fail" ? "Acknowledge" : "Verify"}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {violations.length === 0 && (
              <div className="card p-8 text-center space-y-3">
                <p className="text-sm text-slate-400">No violations matching your filter criteria.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterResult("");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-200"
                >
                  <RotateCcw size={13} />
                  <span>Reset Search</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* DESKTOP TABLE VIEW (>= md screens) */}
      <div className="hidden md:block card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70 text-xs">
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
                <th className="px-6 py-3.5 font-bold">Outcome</th>
                <th className="px-6 py-3.5 font-bold">Statutory Rule / Violation Details</th>
                <th className="px-6 py-3.5 font-bold">Enforcement Status</th>
                <th className="px-6 py-3.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : (
                <>
                  {violations.map((v) => (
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
                            className="inline-flex items-center gap-1 text-xs font-bold bg-forest-850 text-white px-3.5 py-1.5 rounded-xl hover:bg-forest-900 transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
                          >
                            <Check size={13} />
                            <span>{v.result === "fail" ? "Acknowledge" : "Verify & Close"}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {violations.length === 0 && (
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

      {/* Floating Batch Review Action Bar */}
      {(selectedIds.length > 0 || pendingInconclusiveCount > 0) && (
        <div className="fixed bottom-6 inset-x-0 mx-auto max-w-md px-4 z-40 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 backdrop-blur-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 pl-2">
              <ShieldAlert size={16} className="text-amber-400" />
              <span className="text-xs font-bold">
                {selectedIds.length > 0 ? `${selectedIds.length} items selected` : `${pendingInconclusiveCount} inconclusive`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => batchMutation.mutate({ violation_ids: selectedIds })}
                  disabled={batchMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                >
                  <CheckSquare size={14} />
                  <span>Verify ({selectedIds.length})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => batchMutation.mutate({ result: "inconclusive" })}
                  disabled={batchMutation.isPending}
                  className="bg-forest-750 hover:bg-forest-700 active:scale-95 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck size={14} />
                  <span>Verify All</span>
                </button>
              )}

              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Clear Selection"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
