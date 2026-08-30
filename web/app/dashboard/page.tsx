"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchDashboardStats,
  fetchInspections,
  fetchEnforcementActivity,
  reportPdfUrl,
  reportDocxUrl,
} from "@/lib/api";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";
import ScanModal from "@/components/ScanModal";
import { StatCardSkeleton, TableRowSkeleton, Skeleton } from "@/components/SkeletonLoader";
import Link from "next/link";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Eye,
  AlertTriangle,
  FileText,
  FileDown,
  ArrowRight,
  TrendingUp,
  Package,
  Activity,
  Camera,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function DashboardPage() {
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<"camera" | "upload" | "sample">("camera");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: fetchDashboardStats,
    retry: false,
  });

  const { data: inspections, isLoading: inspectionsLoading } = useQuery({
    queryKey: ["inspections"],
    queryFn: () => fetchInspections(),
  });

  const { data: enforcement, isLoading: enforcementLoading } = useQuery({
    queryKey: ["enforcement-activity"],
    queryFn: fetchEnforcementActivity,
    retry: false,
  });

  function openScan(tab: "camera" | "upload" | "sample" = "camera") {
    setScanModalTab(tab);
    setScanModalOpen(true);
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner with Forest & Slate Theme */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 bg-gradient-to-r from-forest-950 via-slate-900 to-forest-900 p-5 sm:p-8 rounded-2xl sm:rounded-3xl text-white shadow-2xl relative overflow-hidden border border-forest-800/40">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-500/20 border border-forest-400/30 text-forest-300 text-xs font-extrabold tracking-wide">
            <Activity size={13} className="animate-pulse text-emerald-400" />
            <span>Market Surveillance Engine · Active</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Legal Metrology Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Real-time compliance monitoring, automated package declaration verification, and statutory enforcement
            tracking under the Legal Metrology (Packaged Commodities) Rules, 2011.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 relative z-10">
          <button
            type="button"
            onClick={() => openScan("camera")}
            className="btn-forest px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-lg shadow-forest-950/40 hover:scale-105 transition-all cursor-pointer border border-white/20"
          >
            <Camera size={16} className="stroke-[2.2]" />
            <span>Scan Product</span>
          </button>

          <Link
            href="/violations"
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <AlertTriangle size={14} />
            <span>Violations Queue</span>
          </Link>

          <Link
            href="/inspections"
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs font-bold transition-all"
          >
            <span>All Records</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Ambient Decorative Orbs */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-forest-600/15 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
        {statsLoading ? (
          Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              label="Total Records"
              value={stats?.total_inspections ?? "—"}
              icon={ClipboardList}
              tone="default"
            />
            <StatCard
              label="Compliant"
              value={stats?.compliant ?? "—"}
              icon={CheckCircle2}
              tone="good"
            />
            <StatCard
              label="Non-Compliant"
              value={stats?.non_compliant ?? "—"}
              icon={XCircle}
              tone="bad"
            />
            <StatCard
              label="Partial Passes"
              value={stats?.partially_compliant ?? "—"}
              icon={HelpCircle}
              tone="warn"
            />
            <StatCard
              label="Inconclusive"
              value={stats?.inconclusive ?? "—"}
              icon={HelpCircle}
              tone="default"
            />
            <StatCard
              label="Needs Review"
              value={stats?.pending_review ?? "—"}
              icon={Eye}
              tone="warn"
            />
          </>
        )}
      </div>

      {/* Analytics & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Infractions Widget */}
        <div className="card p-6 lg:col-span-2 flex flex-col justify-between shadow-sm border-slate-200/90">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Enforcement Activity & Top Infractions
                </h2>
                <p className="text-xs text-slate-500">
                  Most frequent non-compliance rule failures detected by AI audit
                </p>
              </div>
              <Link
                href="/violations"
                className="text-xs font-extrabold text-forest-800 hover:text-forest-950 flex items-center gap-1"
              >
                View All Infractions →
              </Link>
            </div>

            <div className="mt-5 space-y-3.5">
              {enforcementLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-7 w-7" rounded="rounded-lg" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-20" rounded="rounded-full" />
                  </div>
                ))
              ) : enforcement?.top_infractions && enforcement.top_infractions.length > 0 ? (
                enforcement.top_infractions.slice(0, 4).map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/80 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.rule_title}</p>
                        <p className="text-xs text-slate-500 font-mono">{item.rule_code}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                        {item.count} breaches detected
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 px-4 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
                    <ShieldCheck size={26} />
                  </div>
                  <p className="text-sm font-bold text-slate-700">
                    No active infraction records flagged
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    All currently analyzed packages comply with Rule 6 mandatory declarations.
                  </p>
                  <button
                    type="button"
                    onClick={() => openScan("camera")}
                    className="btn-forest text-xs py-2 px-4 rounded-xl inline-flex items-center gap-1.5"
                  >
                    <Camera size={14} /> Scan New Package
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <TrendingUp size={14} className="text-forest-700" />
              Automated Legal Metrology validation active
            </span>
            <span className="font-mono text-slate-600">LM(PC) Rules, 2011 Engine v2.0</span>
          </div>
        </div>

        {/* Officer Fast Actions Card */}
        <div className="card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-forest-50/20 shadow-sm border-slate-200/90">
          <div>
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-base font-extrabold text-slate-900">Officer Fast Actions</h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest-800 bg-forest-100 px-2 py-0.5 rounded-full">
                Quick Hub
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">Shortcuts to core surveillance & audit tools</p>

            <div className="space-y-3">
              {/* Action 1: Instant Camera Scan */}
              <button
                type="button"
                onClick={() => openScan("camera")}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-forest-200/80 hover:border-forest-500 hover:shadow-md transition-all text-left group cursor-pointer"
              >
                <div className="h-10 w-10 rounded-xl bg-forest-100 text-forest-850 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  <Camera size={20} className="stroke-[2.2]" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-forest-950">Quick Package Scan</p>
                  <p className="text-xs text-slate-500">Open camera & check Rule 6 labels</p>
                </div>
              </button>

              {/* Action 2: Products Catalog */}
              <Link
                href="/products"
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-forest-400 hover:shadow-md transition-all group"
              >
                <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  <Package size={20} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Search Products Registry</p>
                  <p className="text-xs text-slate-500">Lookup barcode or manufacturer entity</p>
                </div>
              </Link>

              {/* Action 3: Review Violations */}
              <Link
                href="/violations"
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-rose-400 hover:shadow-md transition-all group"
              >
                <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Review Violations Queue</p>
                  <p className="text-xs text-slate-500">Approve or acknowledge field infractions</p>
                </div>
              </Link>

              {/* Action 4: Statutory Rules */}
              <Link
                href="/rules"
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-forest-400 hover:shadow-md transition-all group"
              >
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Statutory Rules Gazette</p>
                  <p className="text-xs text-slate-500">LM (PC) Rules, 2011 clauses & amendments</p>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-forest-700" />
            <span>Section 65B certified evidence dossier generation enabled.</span>
          </div>
        </div>
      </div>

      {/* Recent Inspections Table */}
      <div className="card overflow-hidden shadow-sm border-slate-200/90">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Recent Product Inspections</h2>
            <p className="text-xs text-slate-500">Latest field audit logs and AI declaration extractions</p>
          </div>
          <Link
            href="/inspections"
            className="text-xs font-extrabold text-forest-800 hover:text-forest-950 flex items-center gap-1"
          >
            View all records →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-600 border-b border-slate-100 bg-slate-50/80 text-xs">
                <th className="px-6 py-3.5 font-bold">Inspection #</th>
                <th className="px-6 py-3.5 font-bold">Product Name</th>
                <th className="px-6 py-3.5 font-bold">Status</th>
                <th className="px-6 py-3.5 font-bold">Compliance Outcome</th>
                <th className="px-6 py-3.5 font-bold">Date Inspected</th>
                <th className="px-6 py-3.5 font-bold text-right">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspectionsLoading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : (
                <>
                  {(inspections || []).slice(0, 6).map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/90 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-bold">
                        <Link
                          href={`/inspections/${i.id}`}
                          className="text-forest-800 hover:text-forest-950 hover:underline"
                        >
                          {i.inspection_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800 max-w-xs truncate">
                        {i.product?.name || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge value={i.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge value={i.outcome} />
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                        {new Date(i.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <a
                            href={reportPdfUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Official PDF Dossier"
                            className="p-2 rounded-xl text-slate-600 hover:text-forest-850 hover:bg-forest-50 border border-slate-200 transition-colors shadow-sm"
                          >
                            <FileDown size={15} />
                          </a>
                          <a
                            href={reportDocxUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Word DOCX Seizure Notice"
                            className="p-2 rounded-xl text-slate-600 hover:text-forest-850 hover:bg-forest-50 border border-slate-200 transition-colors shadow-sm"
                          >
                            <FileText size={15} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!inspections || inspections.length === 0) && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        <p className="text-sm font-medium">No inspections recorded yet.</p>
                        <button
                          type="button"
                          onClick={() => openScan("camera")}
                          className="mt-3 btn-forest text-xs py-2 px-4 rounded-xl inline-flex items-center gap-1.5"
                        >
                          <Camera size={14} /> Scan First Package
                        </button>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Scan Modal available from the Dashboard */}
      <ScanModal
        isOpen={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
        defaultTab={scanModalTab}
      />
    </div>
  );
}
