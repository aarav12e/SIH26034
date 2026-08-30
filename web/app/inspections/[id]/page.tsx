"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchInspection, reportPdfUrl, reportDocxUrl, dispatchInspectionNotice } from "@/lib/api";
import Badge from "@/components/Badge";
import { DetailHeaderSkeleton, CardSkeleton } from "@/components/SkeletonLoader";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FileDown,
  FileText,
  MapPin,
  Barcode,
  Calendar,
  ShieldCheck,
  Package,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Clock,
  Sparkles,
  Send,
  Loader2,
  X,
  Mail,
} from "lucide-react";
import clsx from "clsx";

export default function InspectionDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  const { data: inspection, isLoading, refetch } = useQuery({
    queryKey: ["inspection", id],
    queryFn: () => fetchInspection(id),
    enabled: !!id,
  });

  async function handleDispatchNotice() {
    if (!id || !recipientEmail.trim()) return;
    setIsDispatching(true);
    try {
      const res = await dispatchInspectionNotice(id, {
        recipient_email: recipientEmail.trim(),
        recipient_phone: recipientPhone.trim() || undefined,
        subject: `Section 39 Legal Metrology Notice — Ref: ${inspection?.inspection_number || id}`,
      });
      setDispatchSuccess(res.message);
      refetch();
      setTimeout(() => {
        setDispatchModalOpen(false);
        setDispatchSuccess(null);
      }, 2500);
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to dispatch notice.");
    } finally {
      setIsDispatching(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <DetailHeaderSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={5} />
        </div>
      </div>
    );
  }

  if (!inspection) {
    return (
      <div className="card p-12 text-center max-w-lg mx-auto">
        <AlertTriangle size={40} className="text-amber-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">Inspection Not Found</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">The requested inspection record could not be loaded.</p>
        <Link href="/inspections" className="btn-primary">
          Return to Inspections
        </Link>
      </div>
    );
  }

  const OUTCOME_STYLES: Record<string, { bg: string; border: string; text: string; label: string; icon: any }> = {
    compliant: {
      bg: "bg-emerald-50/80",
      border: "border-emerald-200",
      text: "text-emerald-800",
      label: "COMPLIANT — All Evaluated Checks Passed",
      icon: CheckCircle2,
    },
    non_compliant: {
      bg: "bg-rose-50/80",
      border: "border-rose-200",
      text: "text-rose-800",
      label: "NON-COMPLIANT — Statutory Violations Identified",
      icon: AlertTriangle,
    },
    partially_compliant: {
      bg: "bg-amber-50/80",
      border: "border-amber-200",
      text: "text-amber-800",
      label: "PARTIALLY COMPLIANT — Passing & Failing Checks",
      icon: HelpCircle,
    },
    inconclusive: {
      bg: "bg-slate-100",
      border: "border-slate-300",
      text: "text-slate-800",
      label: "INCONCLUSIVE — Manual Officer Review Required",
      icon: Clock,
    },
  };

  const outcomeKey = inspection.outcome || "inconclusive";
  const outcomeStyle = OUTCOME_STYLES[outcomeKey] || OUTCOME_STYLES.inconclusive;
  const OutcomeIcon = outcomeStyle.icon;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back Button */}
      <Link href="/inspections" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft size={14} /> Back to Inspections
      </Link>

      {/* Hero Header Card */}
      <div className="card p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-white border border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded border border-brand-200 font-mono">
              {inspection.inspection_number}
            </span>
            <Badge value={inspection.status} />
            {inspection.notice_dispatched_at && (
              <span className="text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <Send size={10} /> Notice Dispatched
              </span>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <span>{inspection.product?.name || "Uncategorized Commodity"}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Inspected under the Legal Metrology (Packaged Commodities) Rules, 2011 & E-Commerce Rules
          </p>
        </div>

        {/* Report Downloads & Legal Notice Dispatch */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const careField = inspection.declarations?.find(
                (d) =>
                  d.field_key.toLowerCase().includes("consumer") ||
                  d.field_key.toLowerCase().includes("care") ||
                  d.field_label.toLowerCase().includes("care")
              );
              const emailMatch = careField?.normalized_value?.match(/[\w.-]+@[\w.-]+\.\w+/);
              setRecipientEmail(emailMatch ? emailMatch[0] : "care@manufacturer.com");
              setDispatchModalOpen(true);
            }}
            className="btn-secondary gap-2 text-xs font-bold"
          >
            <Send size={15} className="text-forest-700" /> Dispatch Notice
          </button>
          <a
            href={reportPdfUrl(inspection.id)}
            target="_blank"
            rel="noreferrer"
            className="btn-primary gap-2 text-xs font-bold"
          >
            <FileDown size={16} /> Download PDF
          </a>
          <a
            href={reportDocxUrl(inspection.id)}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary gap-2 text-xs font-bold"
          >
            <FileText size={16} className="text-brand-600" /> Word DOCX
          </a>
        </div>
      </div>

      {/* Outcome Banner */}
      <div className={clsx("p-5 rounded-2xl border flex items-center justify-between", outcomeStyle.bg, outcomeStyle.border)}>
        <div className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
            <OutcomeIcon size={22} className={outcomeStyle.text} />
          </div>
          <div>
            <p className={clsx("text-sm font-bold", outcomeStyle.text)}>
              {outcomeStyle.label}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              AI-assisted legal metrology audit determination based on extracted package declarations.
            </p>
          </div>
        </div>
        <div className="hidden md:block">
          <span className="text-xs font-semibold text-slate-500 bg-white/80 px-3 py-1.5 rounded-lg border border-slate-200">
            Audit Level: Deterministic Engine
          </span>
        </div>
      </div>

      {/* Metadata Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Barcode size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Barcode / EAN</p>
            <p className="text-sm font-bold font-mono text-slate-800">{inspection.product?.barcode || "—"}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <MapPin size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location / Venue</p>
            <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{inspection.location_note || "Standard Inspection"}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Calendar size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Timestamp</p>
            <p className="text-sm font-bold text-slate-800">
              {new Date(inspection.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
        </div>
      </div>

      {/* Split Details: Declarations & Rule Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Declarations Card */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Extracted Declarations</h2>
              <p className="text-xs text-slate-500">Statutory fields parsed from package packaging</p>
            </div>
            <span className="text-xs font-semibold bg-white text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
              {inspection.declarations.length} Found
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 bg-white text-xs">
                  <th className="px-6 py-3 font-semibold">Statutory Field</th>
                  <th className="px-6 py-3 font-semibold">Declared Value</th>
                  <th className="px-6 py-3 font-semibold">Confidence</th>
                  <th className="px-6 py-3 font-semibold text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspection.declarations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-3.5 font-semibold text-slate-800 text-xs">{d.field_label}</td>
                    <td className="px-6 py-3.5 text-slate-900 font-medium">
                      {d.normalized_value || <span className="text-slate-400 italic">Not found</span>} {d.unit ? <span className="text-xs text-slate-500">({d.unit})</span> : ""}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={clsx(
                              "h-full rounded-full",
                              d.confidence >= 80 ? "bg-emerald-500" : d.confidence >= 50 ? "bg-amber-500" : "bg-rose-500"
                            )}
                            style={{ width: `${Math.min(100, Math.max(0, d.confidence))}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600 font-mono">{d.confidence.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Badge value={d.review_status} />
                    </td>
                  </tr>
                ))}
                {inspection.declarations.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-xs">
                      No statutory declarations extracted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rule Findings Card */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Legal Metrology Rule Findings</h2>
              <p className="text-xs text-slate-500">Statutory test results under LM(PC) Rules, 2011</p>
            </div>
            <span className="text-xs font-semibold bg-white text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
              {inspection.violations.length} Checks
            </span>
          </div>

          <div className="p-6 space-y-3 divide-y divide-slate-100">
            {inspection.violations.map((v) => (
              <div key={v.id} className="pt-3 first:pt-0">
                <div className="flex items-center justify-between mb-1.5">
                  <Badge value={v.result} />
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {v.explanation}
                </p>
              </div>
            ))}
            {inspection.violations.length === 0 && (
              <div className="py-10 text-center text-slate-400 text-xs">
                No statutory violations recorded for this package.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Source Images Gallery */}
      {inspection.images && inspection.images.length > 0 && (
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-1">Photographic Evidence Surfaces</h2>
          <p className="text-xs text-slate-500 mb-4">Captured package surfaces for OCR verification and audit records</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {inspection.images.map((img) => (
              <div
                key={img.id}
                className="aspect-square rounded-xl bg-slate-900 text-white flex flex-col items-center justify-center p-3 text-center border border-slate-800 relative overflow-hidden group shadow-sm"
              >
                <Sparkles size={20} className="text-brand-400 mb-2" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  {img.surface_label || "Surface"}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1">Image Evidence</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DISPATCH NOTICE MODAL DIALOG */}
      {dispatchModalOpen && (
        <div className="fixed inset-0 z-[1050] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center">
                  <Send size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    Dispatch Notice to Manufacturer
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Ref: {inspection.inspection_number} · Section 39 Notice
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Manufacturer Consumer Care Email:
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-forest-600 focus:ring-1 focus:ring-forest-500 outline-none"
                  placeholder="care@manufacturer.com"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  SMS / Mobile Helpline (Optional):
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-forest-600 focus:ring-1 focus:ring-forest-500 outline-none"
                  placeholder="+91-1800-200-1122"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block">Section 65B Electronic Transmission:</span>
                <p>
                  Official digital violation notice and tamper-evident SHA-256 sealed PDF will be dispatched to the manufacturer.
                </p>
              </div>

              {dispatchSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-[11px] font-bold flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{dispatchSuccess}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDispatchNotice}
                disabled={isDispatching || !recipientEmail.trim()}
                className="btn-forest px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isDispatching ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Transmitting…</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Transmit Notice Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
