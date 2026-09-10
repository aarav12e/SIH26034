"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchRuleVersions } from "@/lib/api";
import { CardSkeleton } from "@/components/SkeletonLoader";
import {
  BookOpen,
  ExternalLink,
  ShieldCheck,
  Scale,
  CheckCircle2,
  Search,
  X,
  Copy,
  Check,
  AlertCircle,
  FileText,
} from "lucide-react";
import clsx from "clsx";
import { useState, useMemo } from "react";
import { useToast } from "@/components/Toast";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [copiedRuleCode, setCopiedRuleCode] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: versions, isLoading } = useQuery<RuleVersion[]>({
    queryKey: ["rule-versions"],
    queryFn: fetchRuleVersions,
  });

  const handleCopyCitation = (rule: Rule) => {
    const citation = `${rule.title} [${rule.section_reference}] - ${rule.description}`;
    navigator.clipboard.writeText(citation);
    setCopiedRuleCode(rule.code);
    toast({
      type: "info",
      title: "Statutory Citation Copied",
      message: `Copied citation for ${rule.section_reference}`,
    });
    setTimeout(() => setCopiedRuleCode(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-100 border border-forest-300 text-forest-850 text-xs font-bold mb-2">
            <Scale size={14} /> Statutory Repository
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Legal Metrology Rules & Versions</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Statutory compliance rules derived from the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
          </p>
        </div>

        {/* Live Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            className="input pl-10 pr-9 w-full text-xs sm:text-sm"
            placeholder="Search Rule 6, MRP, net quantity, section…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-colors"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Severity Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: "All Rules" },
          { id: "major", label: "Major Violations" },
          { id: "minor", label: "Minor Violations" },
        ].map((tab) => {
          const isSelected = selectedSeverity === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedSeverity(tab.id)}
              className={clsx(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer active:scale-95",
                isSelected
                  ? "bg-forest-800 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading && (
        <div className="space-y-6">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      )}

      {(versions || []).map((v) => {
        const filteredRules = v.rules.filter((r) => {
          const matchesSearch =
            !searchTerm ||
            r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.section_reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.field_key.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.code.toLowerCase().includes(searchTerm.toLowerCase());

          const matchesSeverity =
            selectedSeverity === "all" || r.severity.toLowerCase() === selectedSeverity.toLowerCase();

          return matchesSearch && matchesSeverity;
        });

        return (
          <div key={v.id} className="card overflow-hidden shadow-xs border border-slate-200/90 bg-white">
            {/* Version Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-forest-100 text-forest-850 flex items-center justify-center shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{v.version_label}</h2>
                    <span
                      className={clsx(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                        v.is_published
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      )}
                    >
                      {v.is_published ? "Active Statutory Version" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Effective {v.effective_from} {v.effective_to ? `– ${v.effective_to}` : "– Present"} •{" "}
                    <strong>{filteredRules.length}</strong> rules matching
                  </p>
                </div>
              </div>

              {v.source_url && (
                <a
                  href={v.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-750 hover:text-forest-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition-colors shadow-xs self-start sm:self-auto active:scale-95"
                >
                  <span>Official Gazette Source</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>

            <div className="px-5 sm:px-6 py-3 text-xs text-slate-500 bg-white border-b border-slate-100 flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <span className="truncate">
                <strong className="text-slate-700">Source:</strong> {v.source_document}
              </span>
            </div>

            {/* MOBILE CARDS VIEW (< md) */}
            <div className="block md:hidden divide-y divide-slate-100">
              {filteredRules.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No rules matched your search or severity filters.
                </div>
              ) : (
                filteredRules.map((r) => (
                  <div key={r.id} className="p-4 space-y-2.5 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-mono font-bold text-forest-750 bg-forest-50 border border-forest-200 px-2 py-0.5 rounded">
                            {r.section_reference}
                          </span>
                          <span
                            className={clsx(
                              "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
                              r.severity === "major"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            )}
                          >
                            {r.severity}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">{r.title}</h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyCitation(r)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
                        title="Copy Statutory Citation"
                      >
                        {copiedRuleCode === r.code ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>

                    <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500 font-mono">
                      <span>
                        Field: <strong className="text-slate-700">{r.field_key}</strong>
                      </span>
                      <span className="capitalize">Applies: {r.applicability_condition || "Always"}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* DESKTOP RULES TABLE (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-100 bg-slate-50/40 text-xs">
                    <th className="px-6 py-3 font-semibold">Rule Title & Description</th>
                    <th className="px-6 py-3 font-semibold">Statutory Reference</th>
                    <th className="px-6 py-3 font-semibold">Field Key</th>
                    <th className="px-6 py-3 font-semibold">Applicability</th>
                    <th className="px-6 py-3 font-semibold text-center">Severity</th>
                    <th className="px-6 py-3 font-semibold text-right">Citation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredRules.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-400">
                        No statutory rules found matching &quot;{searchTerm}&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredRules.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-4 max-w-md">
                          <p className="font-bold text-slate-900 text-sm">{r.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{r.description}</p>
                        </td>
                        <td className="px-6 py-4 text-xs font-mono font-semibold text-slate-700">{r.section_reference}</td>
                        <td className="px-6 py-4 text-xs font-mono font-semibold text-forest-750">{r.field_key}</td>
                        <td className="px-6 py-4 text-xs text-slate-600 capitalize">
                          {r.applicability_condition || "Always"}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span
                            className={clsx(
                              "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border inline-block",
                              r.severity === "major"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            )}
                          >
                            {r.severity}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleCopyCitation(r)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-forest-750 bg-slate-50 hover:bg-forest-50 px-2.5 py-1 rounded border border-slate-200 transition-colors cursor-pointer"
                            title="Copy Section 65B Rule Citation"
                          >
                            {copiedRuleCode === r.code ? (
                              <>
                                <Check size={12} className="text-emerald-600" />
                                <span className="text-emerald-700 font-bold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={12} />
                                <span>Cite</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      {!isLoading && (!versions || versions.length === 0) && (
        <div className="card p-12 text-center text-slate-400 text-sm">
          No rule versions found.
        </div>
      )}
    </div>
  );
}
