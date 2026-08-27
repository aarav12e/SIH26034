"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats, fetchInspections, fetchEnforcementActivity, reportPdfUrl, reportDocxUrl } from "@/lib/api";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";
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
} from "lucide-react";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({ queryKey: ["stats"], queryFn: fetchDashboardStats, retry: false });
  const { data: inspections, isLoading: inspectionsLoading } = useQuery({
    queryKey: ["inspections"],
    queryFn: () => fetchInspections(),
  });
  const { data: enforcement, isLoading: enforcementLoading } = useQuery({
    queryKey: ["enforcement-activity"],
    queryFn: fetchEnforcementActivity,
    retry: false,
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold mb-3">
            <Activity size={13} className="animate-pulse" /> Live Monitoring Active
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Legal Metrology Command Center</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Real-time compliance monitoring, automated package declaration verification, and enforcement tracking across jurisdictions.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <Link
            href="/violations"
            className="inline-flex items-center gap-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm"
          >
            <AlertTriangle size={16} />
            <span>Violations Feed</span>
          </Link>
          <Link
            href="/inspections"
            className="btn-primary"
          >
            <span>All Inspections</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Ambient Glow background */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
        <div className="card p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Enforcement Activity & Top Infractions</h2>
                <p className="text-xs text-slate-500">Most frequent non-compliance rule failures detected by AI audit</p>
              </div>
              <Link href="/violations" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                View All Infractions →
              </Link>
            </div>

            <div className="mt-5 space-y-3.5">
              {enforcementLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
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
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.rule_title}</p>
                        <p className="text-xs text-slate-500 font-mono">{item.rule_code}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                        {item.count} detected
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 text-sm">
                  No active infraction records found. All inspected products are compliant.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <TrendingUp size={14} className="text-emerald-500" />
              Automated Legal Metrology validation active
            </span>
            <span>LM(PC) Rules, 2011 Engine v2.0</span>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900 pb-2">Officer Fast Actions</h2>
            <p className="text-xs text-slate-500 mb-6">Quick shortcuts to core inspection & report tools</p>

            <div className="space-y-3">
              <Link
                href="/products"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-brand-400 hover:shadow-sm transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Package size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Search Products</p>
                  <p className="text-xs text-slate-400">Lookup barcode or manufacturer</p>
                </div>
              </Link>

              <Link
                href="/violations"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-rose-400 hover:shadow-sm transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Review Violations</p>
                  <p className="text-xs text-slate-400">Approve or acknowledge findings</p>
                </div>
              </Link>

              <Link
                href="/rules"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-400 hover:shadow-sm transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <FileText size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Rule Repository</p>
                  <p className="text-xs text-slate-400">Statutory clauses & amendments</p>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
            Official government field inspection portal for authorized officers.
          </div>
        </div>
      </div>

      {/* Recent Inspections Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Product Inspections</h2>
            <p className="text-xs text-slate-500">Latest field audit logs and AI declaration extractions</p>
          </div>
          <Link href="/inspections" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            View all records →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70">
                <th className="px-6 py-3.5 font-semibold">Inspection #</th>
                <th className="px-6 py-3.5 font-semibold">Product Name</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 font-semibold">Compliance Outcome</th>
                <th className="px-6 py-3.5 font-semibold">Date Inspected</th>
                <th className="px-6 py-3.5 font-semibold text-right">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspectionsLoading ? (
                Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : (
                <>
                  {(inspections || []).slice(0, 6).map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold">
                        <Link href={`/inspections/${i.id}`} className="text-brand-600 hover:text-brand-700 hover:underline">
                          {i.inspection_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{i.product?.name || "—"}</td>
                      <td className="px-6 py-4"><Badge value={i.status} /></td>
                      <td className="px-6 py-4"><Badge value={i.outcome} /></td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{new Date(i.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <a
                            href={reportPdfUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download PDF"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 border border-slate-200 transition-colors"
                          >
                            <FileDown size={14} />
                          </a>
                          <a
                            href={reportDocxUrl(i.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download Editable Word DOCX"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 transition-colors"
                          >
                            <FileText size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!inspections || inspections.length === 0) && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No inspections recorded yet. Start an inspection from the mobile app.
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
