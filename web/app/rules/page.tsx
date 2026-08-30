"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchRuleVersions } from "@/lib/api";
import { CardSkeleton } from "@/components/SkeletonLoader";
import { BookOpen, ExternalLink, ShieldCheck, Scale, CheckCircle2 } from "lucide-react";
import clsx from "clsx";

interface Rule {
  id: string;
  code: string;
  title: string;
  section_reference: string;
  description: string;
  applicability_condition?: string;
  field_key: string;
  severity: string;
}

interface RuleVersion {
  id: string;
  version_label: string;
  effective_from: string;
  effective_to?: string | null;
  is_published: boolean;
  source_document: string;
  source_url?: string | null;
  rules: Rule[];
}

export default function RulesPage() {
  const { data: versions, isLoading } = useQuery<RuleVersion[]>({
    queryKey: ["rule-versions"],
    queryFn: fetchRuleVersions,
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-100 border border-forest-300 text-forest-850 text-xs font-bold mb-2">
          <Scale size={14} /> Statutory Repository
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Legal Metrology Rules & Versions</h1>
        <p className="text-sm text-slate-500">
          Statutory compliance rules derived from the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
        </p>
      </div>

      {isLoading && (
        <div className="space-y-6">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      )}

      {(versions || []).map((v) => (
        <div key={v.id} className="card overflow-hidden shadow-sm border-slate-200/90">
          {/* Version Header */}
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-forest-100 text-forest-850 flex items-center justify-center shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">{v.version_label}</h2>
                  <span className={clsx(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                    v.is_published ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"
                  )}>
                    {v.is_published ? "Active Statutory Version" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Effective {v.effective_from} {v.effective_to ? `– ${v.effective_to}` : "– Present"}
                </p>
              </div>
            </div>

            {v.source_url && (
              <a
                href={v.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition-colors shadow-sm self-start sm:self-auto"
              >
                <span>Official Gazette Source</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="px-6 py-3 text-xs text-slate-500 bg-white border-b border-slate-100 flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
            <span><strong className="text-slate-700">Source:</strong> {v.source_document}</span>
          </div>

          {/* Rules Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 bg-slate-50/40 text-xs">
                  <th className="px-6 py-3 font-semibold">Rule Title & Description</th>
                  <th className="px-6 py-3 font-semibold">Statutory Reference</th>
                  <th className="px-6 py-3 font-semibold">Field Key</th>
                  <th className="px-6 py-3 font-semibold">Applicability</th>
                  <th className="px-6 py-3 font-semibold text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {v.rules.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 max-w-md">
                      <p className="font-bold text-slate-900 text-sm">{r.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{r.description}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-600">{r.section_reference}</td>
                    <td className="px-6 py-4 text-xs font-mono font-semibold text-brand-600">{r.field_key}</td>
                    <td className="px-6 py-4 text-xs text-slate-600 capitalize">{r.applicability_condition || "Always"}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={clsx(
                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
                        r.severity === "major" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-100 text-slate-600 border-slate-200"
                      )}>
                        {r.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {!isLoading && (!versions || versions.length === 0) && (
        <div className="card p-12 text-center text-slate-400 text-sm">
          No rule versions found.
        </div>
      )}
    </div>
  );
}
