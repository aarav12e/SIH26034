"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchInspections, reportPdfUrl, reportDocxUrl } from "@/lib/api";
import Badge from "@/components/Badge";
import { TableRowSkeleton } from "@/components/SkeletonLoader";
import Link from "next/link";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, FileDown, FileText, Package } from "lucide-react";
import clsx from "clsx";

function InspectionsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";

  const { data: inspections, isLoading } = useQuery({ queryKey: ["inspections"], queryFn: () => fetchInspections() });
  const [search, setSearch] = useState(initialQuery);
  const [selectedOutcome, setSelectedOutcome] = useState("ALL");

  useEffect(() => {
    if (initialQuery) {
      setSearch(initialQuery);
    }
  }, [initialQuery]);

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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Inspection Records</h1>
          <p className="text-sm text-slate-500">
            Official repository of legal metrology package verifications and evidence audits.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search by #, product, or barcode…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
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
              "px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border",
              selectedOutcome === tab.key
                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {tab.label} {tab.count !== undefined && <span className="ml-1 opacity-60">({tab.count})</span>}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70">
                <th className="px-6 py-3.5 font-semibold">Inspection Number</th>
                <th className="px-6 py-3.5 font-semibold">Product Identity</th>
                <th className="px-6 py-3.5 font-semibold">Barcode / EAN</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 font-semibold">Outcome</th>
                <th className="px-6 py-3.5 font-semibold">Date Created</th>
                <th className="px-6 py-3.5 font-semibold text-right">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
              ) : (
                <>
                  {filtered.map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold">
                        <Link href={`/inspections/${i.id}`} className="text-brand-600 hover:text-brand-700 hover:underline">
                          {i.inspection_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                        <Package size={16} className="text-slate-400" />
                        <span>{i.product?.name || "—"}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                        {i.product?.barcode || "—"}
                      </td>
                      <td className="px-6 py-4"><Badge value={i.status} /></td>
                      <td className="px-6 py-4"><Badge value={i.outcome} /></td>
                      <td className="px-6 py-4 text-slate-500 text-xs">
                        {new Date(i.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <a
                            href={reportPdfUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download PDF Report"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-brand-600 bg-slate-50 hover:bg-brand-50 border border-slate-200 transition-colors"
                          >
                            <FileDown size={13} />
                            <span>PDF</span>
                          </a>
                          <a
                            href={reportDocxUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Editable Word Report"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 border border-slate-200 transition-colors"
                          >
                            <FileText size={13} />
                            <span>DOCX</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        No inspections found matching your filter criteria.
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
