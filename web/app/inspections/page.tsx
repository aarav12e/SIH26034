"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchInspections, reportPdfUrl, reportDocxUrl } from "@/lib/api";
import Badge from "@/components/Badge";
import { TableRowSkeleton } from "@/components/SkeletonLoader";
import Link from "next/link";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, FileDown, FileText, Package, X, Copy, Check, Calendar, ArrowRight, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { useToast } from "@/components/Toast";

function InspectionsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";
  const { success } = useToast();

  const { data: inspections, isLoading } = useQuery({ queryKey: ["inspections"], queryFn: () => fetchInspections() });
  const [search, setSearch] = useState(initialQuery);
  const [selectedOutcome, setSelectedOutcome] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) {
      setSearch(initialQuery);
    }
  }, [initialQuery]);

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    success("Copied to Clipboard", text);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const filtered = (inspections || []).filter((i) => {
    const q = search.toLowerCase();
    const matchesSearch =
      i.inspection_number.toLowerCase().includes(q) ||
      i.product?.name?.toLowerCase().includes(q) ||
      i.product?.barcode?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (selectedOutcome === "COMPLIANT") return i.outcome === "compliant";
    if (selectedOutcome === "NON_COMPLIANT") return i.outcome === "non_compliant";
    if (selectedOutcome === "PARTIAL") return i.outcome === "partially_compliant";
    if (selectedOutcome === "INCONCLUSIVE") return i.outcome === "inconclusive";
    if (selectedOutcome === "PENDING") return !i.outcome;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Inspection Records</h1>
            {inspections && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-forest-100 text-forest-800 border border-forest-200">
                {inspections.length} total
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Official repository of legal metrology package verifications and evidence audits.
          </p>
        </div>

        {/* Search Bar with Reactive Clear Button */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            className="input pl-10 pr-9 transition-all focus:ring-2 focus:ring-forest-500/20"
            placeholder="Search by #, product, or barcode…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search.length > 0 && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-colors"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs with Live Reactive Counts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
        {[
          { key: "ALL", label: "All Records", count: inspections?.length },
          { key: "COMPLIANT", label: "Compliant", count: inspections?.filter((i) => i.outcome === "compliant").length },
          { key: "NON_COMPLIANT", label: "Non-Compliant", count: inspections?.filter((i) => i.outcome === "non_compliant").length },
          { key: "PARTIAL", label: "Partially Compliant", count: inspections?.filter((i) => i.outcome === "partially_compliant").length },
          { key: "INCONCLUSIVE", label: "Inconclusive", count: inspections?.filter((i) => i.outcome === "inconclusive").length },
          { key: "PENDING", label: "Pending Analysis", count: inspections?.filter((i) => !i.outcome).length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedOutcome(tab.key)}
            className={clsx(
              "px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer active:scale-95",
              selectedOutcome === tab.key
                ? "bg-forest-850 text-white border-forest-850 shadow-sm shadow-forest-900/20"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
            )}
          >
            {tab.label} {tab.count !== undefined && <span className="ml-1 opacity-70">({tab.count})</span>}
          </button>
        ))}
      </div>

      {/* MOBILE-RESPONSIVE VIEW (< md screens) */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-4 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-5 bg-slate-100 rounded w-2/3" />
              <div className="h-4 bg-slate-100 rounded w-1/2" />
            </div>
          ))
        ) : (
          <>
            {filtered.map((i) => (
              <div key={i.id} className="card p-4 space-y-3 hover:border-forest-300 transition-all shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Link href={`/inspections/${i.id}`} className="font-mono text-xs font-bold text-forest-800 hover:underline">
                        {i.inspection_number}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCopy(i.inspection_number)}
                        className="text-slate-400 hover:text-slate-600 p-1"
                        title="Copy"
                      >
                        {copiedId === i.inspection_number ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <Calendar size={12} />
                      <span>{new Date(i.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
                    </div>
                  </div>
                  <Badge value={i.outcome} />
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 text-sm font-semibold text-slate-900">
                  <Package size={16} className="text-slate-400 shrink-0" />
                  <span className="line-clamp-1">{i.product?.name || "Uncataloged Package"}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-mono">{i.product?.barcode || "No barcode"}</span>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={reportPdfUrl(i.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg text-slate-600 bg-slate-50 hover:bg-forest-50 border border-slate-200"
                      title="PDF Dossier"
                    >
                      <FileDown size={14} />
                    </a>
                    <Link
                      href={`/inspections/${i.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-200 hover:bg-forest-100 active:scale-95"
                    >
                      <span>View</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="card p-8 text-center space-y-3">
                <p className="text-sm text-slate-400">No inspections found matching your filter criteria.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedOutcome("ALL");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-200"
                >
                  <RotateCcw size={13} />
                  <span>Reset Filters</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* DESKTOP TABLE VIEW (>= md screens) */}
      <div className="hidden md:block card overflow-hidden shadow-sm border-slate-200/90">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70 text-xs">
                <th className="px-6 py-3.5 font-bold">Inspection Number</th>
                <th className="px-6 py-3.5 font-bold">Product Identity</th>
                <th className="px-6 py-3.5 font-bold">Barcode / EAN</th>
                <th className="px-6 py-3.5 font-bold">Status</th>
                <th className="px-6 py-3.5 font-bold">Outcome</th>
                <th className="px-6 py-3.5 font-bold">Date Created</th>
                <th className="px-6 py-3.5 font-bold text-right">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
              ) : (
                <>
                  {filtered.map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/90 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs font-bold">
                        <div className="flex items-center gap-1.5">
                          <Link href={`/inspections/${i.id}`} className="text-forest-800 hover:text-forest-950 hover:underline">
                            {i.inspection_number}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleCopy(i.inspection_number)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-600 p-0.5"
                            title="Copy number"
                          >
                            {copiedId === i.inspection_number ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                        <Package size={16} className="text-slate-400" />
                        <span>{i.product?.name || "—"}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                        {i.product?.barcode || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap"><Badge value={i.status} /></td>
                      <td className="px-6 py-4 whitespace-nowrap"><Badge value={i.outcome} /></td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                        {new Date(i.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <a
                            href={reportPdfUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Section 65B Certified PDF Dossier"
                            className="p-2 rounded-xl text-slate-600 hover:text-forest-850 hover:bg-forest-50 border border-slate-200 transition-all shadow-xs active:scale-95"
                          >
                            <FileDown size={14} />
                          </a>
                          <a
                            href={reportDocxUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Word DOCX Seizure Notice"
                            className="p-2 rounded-xl text-slate-600 hover:text-forest-850 hover:bg-forest-50 border border-slate-200 transition-all shadow-xs active:scale-95"
                          >
                            <FileText size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        <div className="space-y-3">
                          <p>No inspections found matching your filter criteria.</p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setSelectedOutcome("ALL");
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-200 hover:bg-forest-100 transition-colors"
                          >
                            <RotateCcw size={13} />
                            <span>Reset Filters</span>
                          </button>
                        </div>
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

export default function InspectionsPage() {
  return (
    <Suspense fallback={<div className="card p-12 text-center text-slate-400">Loading inspections repository…</div>}>
      <InspectionsContent />
    </Suspense>
  );
}

