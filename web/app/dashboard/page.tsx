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
  Landmark,
  Scale,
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
      {/* Government of India Official Legal Metrology Command Center Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs p-5 sm:p-7 relative overflow-hidden">
        {/* Tricolor Government Ribbon */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-slate-200 to-emerald-600" />

        <div className="space-y-4">
          {/* Official Department Identifier & Grid Status */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/80">
                <span className="text-sm leading-none" role="img" aria-label="India flag">🇮🇳</span>
                <span>भारत सरकार · Government of India</span>
              </span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="text-xs font-semibold text-slate-600 hidden md:inline">
                उपभोक्ता मामले विभाग · Department of Consumer Affairs
              </span>
              <span className="text-slate-300 hidden lg:inline">•</span>
              <span className="text-[11px] font-medium text-slate-500 hidden lg:inline">
                Legal Metrology Division (Package Commodities Section)
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-xs ml-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>National Surveillance Grid Active</span>
            </div>
          </div>

          {/* Main Title, Mandate & Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-start gap-3.5 max-w-3xl">
              <div className="w-11 h-11 rounded-xl bg-forest-50 border border-forest-200/80 flex items-center justify-center shrink-0 text-forest-700 mt-0.5 shadow-2xs">
                <Landmark size={22} className="stroke-[2.2]" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
                    Legal Metrology Command Center
                  </h1>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    PORTAL v2.4
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Central statutory surveillance &amp; declaration auditing console under the{" "}
                  <strong className="text-slate-800 font-semibold">Legal Metrology Act, 2009</strong> and the{" "}
                  <strong className="text-slate-800 font-semibold">Legal Metrology (Packaged Commodities) Rules, 2011</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded">
                    <ShieldCheck size={12} className="text-forest-600" />
                    Rule 6 Mandatory Declarations
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded">
                    <Scale size={12} className="text-forest-600" />
                    Rule 18 Dual MRP &amp; Unit Pricing
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded">
                    <Activity size={12} className="text-forest-600" />
                    Sec 65B Certified Audit Trail
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 lg:pt-0">
              <button
                type="button"
                onClick={() => openScan("camera")}
                className="bg-forest-800 hover:bg-forest-900 text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer border border-forest-900"
              >
                <Camera size={16} className="stroke-[2.2]" />
                <span>Scan Product</span>
              </button>

              <Link
                href="/violations"
                className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs"
              >
                <AlertTriangle size={14} />
                <span>Violations Queue</span>
              </Link>

              <Link
                href="/inspections"
                className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs"
              >
                <span>All Records</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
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
