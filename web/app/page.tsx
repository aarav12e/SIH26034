"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera,
  Upload,
  ShieldCheck,
  FileText,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Scale,
  Shield,
  ChevronRight,
  Barcode,
  ScanLine,
  UserCheck,
  Building2,
  Check,
  XCircle,
  Hash,
  Cpu,
  Layers,
  Search,
  ExternalLink,
  Lock,
  Eye,
  Info,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScanModal from "@/components/ScanModal";
import LoginModal from "@/components/LoginModal";

interface DemoSample {
  id: string;
  name: string;
  category: string;
  badge: "Compliant" | "Violation Detected" | "Review Required";
  badgeColor: string;
  barcode: string;
  confidence: string;
  latency: string;
  hash: string;
  declarations: {
    rule: string;
    label: string;
    extracted: string;
    status: "pass" | "fail" | "warn";
    note: string;
  }[];
}

const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "snack-pack",
    name: "Haldiram's Bhujia 150g",
    category: "Packaged Snacks & Savouries",
    badge: "Compliant",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barcode: "8904004401201",
    confidence: "99.4%",
    latency: "1.12s",
    hash: "sha256:4f8e2c7a...890b",
    declarations: [
      {
        rule: "Rule 6(1)(a)",
        label: "Manufacturer & Packer",
        extracted: "Haldiram Snacks Pvt. Ltd., Noida (UP) - 201301",
        status: "pass",
        note: "Valid entity name and 6-digit postal pin code present",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "150 g",
        status: "pass",
        note: "Standard SI unit symbol (g) compliant with First Schedule",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Month & Year of Mfg",
        extracted: "05/2024 (Best Before: 6 Months)",
        status: "pass",
        note: "Month and year unambiguously declared",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 45.00 (Incl. of all taxes)",
        status: "pass",
        note: "Indian Rupee symbol (₹) and statutory inclusive phrase present",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "₹ 0.30 per g",
        status: "pass",
        note: "Properly computed per gram for packages > 50g",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Care Details",
        extracted: "customercare@haldiram.com / 1800-102-1234",
        status: "pass",
        note: "Complete telephone, email, and address declared",
      },
    ],
  },
  {
    id: "imported-chocolate",
    name: "Milka Alpine Milk 100g (Imported)",
    category: "Confectionery / Import",
    badge: "Violation Detected",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
    barcode: "7622210403332",
    confidence: "98.7%",
    latency: "1.24s",
    hash: "sha256:9a3f110c...3d7e",
    declarations: [
      {
        rule: "Rule 6(1)(a)",
        label: "Importer Address",
        extracted: "EuroTreats India Ltd., Mumbai [PIN MISSING]",
        status: "fail",
        note: "Statutory postal PIN code missing from importer label",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "100 g",
        status: "pass",
        note: "Standard metric unit verified",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Date of Import & Packing",
        extracted: "Import: 03/2024",
        status: "pass",
        note: "Month and year of import confirmed",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "Rs. 180/- (Incl. all taxes)",
        status: "warn",
        note: "Recommended to use standard Indian Rupee symbol (₹)",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "NOT DECLARED ON OVER-STICKER",
        status: "fail",
        note: "Mandatory declaration under Rule 6(1)(e) completely absent",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Grievance",
        extracted: "support@eurotreats.in",
        status: "pass",
        note: "Consumer support email declared",
      },
    ],
  },
  {
    id: "edible-oil",
    name: "Fortune Sunlite Refined Oil 1L",
    category: "Edible Oils & Fats",
    badge: "Compliant",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barcode: "8906007281056",
    confidence: "99.8%",
    latency: "1.08s",
    hash: "sha256:8b11dc22...e541",
    declarations: [
      {
        rule: "Rule 6(1)(a)",
        label: "Manufacturer & Packer",
        extracted: "Adani Wilmar Ltd., Mithirohar, Gandhidham - 370201",
        status: "pass",
        note: "Complete physical address and postal index verified",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "1 L / 910 g (At 30°C)",
        status: "pass",
        note: "Volume declared with equivalent mass at reference temperature",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Packing Date & Batch",
        extracted: "PKD: 04/2024 | Batch: BW2481",
        status: "pass",
        note: "Standard packing declaration compliant",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 155.00 (Incl. of all taxes)",
        status: "pass",
        note: "Maximum retail price declared in compliance with Rule 6(1)(d)",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "₹ 0.155 per ml",
        status: "pass",
        note: "Unit sale price declared in standard metric units",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "care@adaniwilmar.in / 1800-233-9999",
        status: "pass",
        note: "Dedicated consumer helpline and email address verified",
      },
    ],
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<"camera" | "sample" | "upload">("camera");
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);

  const activeSample = DEMO_SAMPLES[activeSampleIndex];

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lm_user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      setUser(null);
    }
  }, []);

  function handleProtectedAction(targetHref: string) {
    if (!user) {
      setLoginModalOpen(true);
    } else {
      router.push(targetHref);
    }
  }

  function openScan(tab: "camera" | "sample" | "upload" = "camera") {
    setScanModalTab(tab);
    setScanModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-forest-100 selection:text-forest-900">
      {/* Navigation Bar */}
      <Navbar onOpenScan={() => openScan("camera")} />

      {/* ========================================================================= */}
      {/* HERO SECTION: Modern Minimalist B2B SaaS                                  */}
      {/* ========================================================================= */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 overflow-hidden border-b border-slate-200/80 bg-white">
        {/* Subtle Engineering Grid Background */}
        <div className="absolute inset-0 bg-grid-subtle pointer-events-none opacity-40" />

        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-5xl h-72 bg-gradient-to-b from-forest-100/40 via-forest-50/20 to-transparent blur-3xl pointer-events-none -z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Top Pill / Regulatory Standard */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 border border-slate-200 text-slate-700 text-xs font-semibold shadow-xs">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-slate-600">Restricted Enforcement System</span>
              <span className="text-slate-300">•</span>
              <span className="text-forest-800 font-bold">Field Inspectors & Admin HQ Only</span>
            </div>
          </div>

          {/* Hero Typography */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-950 leading-[1.12]">
              Statutory Packaging Compliance & Enforcement Platform
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
              Official computer vision and rule verification suite for Legal Metrology Officers and Central Administrators. Rapid on-site label auditing, Rule 6 statutory validation, and Section 65B judicial dossiers.
            </p>
          </div>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-7">
            <button
              type="button"
              onClick={() => openScan("camera")}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-forest-850 hover:bg-forest-900 text-white font-semibold text-sm shadow-sm transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Camera size={18} className="stroke-[2.2]" />
              <span>Launch Field Scanner</span>
            </button>

            <button
              type="button"
              onClick={() => openScan("upload")}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 shadow-2xs transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Upload size={18} className="stroke-[2]" />
              <span>Upload Seized Evidence</span>
            </button>

            <button
              type="button"
              onClick={() => handleProtectedAction("/dashboard")}
              className="w-full sm:w-auto px-5 py-3 rounded-xl text-slate-600 hover:text-slate-900 font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Command Dashboard</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Core Trust Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 pt-10 mt-6 border-t border-slate-100 max-w-4xl mx-auto">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                <Check size={16} className="stroke-[2.5]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Rule 6 Verified</div>
                <div className="text-[11px] text-slate-500">6 Mandatory declarations</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-100">
                <Cpu size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">&lt; 1.8s Latency</div>
                <div className="text-[11px] text-slate-500">Fast OCR + Rule validation</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-100">
                <Scale size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Section 65B Certified</div>
                <div className="text-[11px] text-slate-500">Judicial evidence standard</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                <Hash size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">SHA-256 Hashing</div>
                <div className="text-[11px] text-slate-500">Tamper-proof audit logs</div>
              </div>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* HIGH-FIDELITY INTERACTIVE COMPLIANCE CONSOLE (Light SaaS Interface)     */}
          {/* ======================================================================= */}
          <div className="mt-12 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.06)] border border-slate-200/90 overflow-hidden text-slate-900">
              {/* Window Header */}
              <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                  </div>
                  <span className="text-xs font-semibold text-slate-800 pl-2.5 border-l border-slate-200 flex items-center gap-1.5">
                    <Scale size={14} className="text-forest-700" />
                    <span>Statutory Compliance Inspector</span>
                    <span className="text-slate-400 font-normal text-[11px]">• v2.4</span>
                  </span>
                </div>

                {/* Sample Selector Tabs */}
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl text-xs">
                  {DEMO_SAMPLES.map((sample, idx) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setActiveSampleIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeSampleIndex === idx
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                      }`}
                    >
                      {sample.name.split(" ")[0]} ({sample.badge === "Compliant" ? "Pass" : "Breach"})
                    </button>
                  ))}
                </div>
              </div>

              {/* Console Main Body: Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* LEFT PANE: Scanned Label & Bounding Box Extraction */}
                <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        OPTICAL ANALYSIS VIEWPORT
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        OCR Confidence {activeSample.confidence}
                      </span>
                    </div>

                    {/* High-Res Packaging Artwork Viewport (Light theme) */}
                    <div className="relative rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-3 shadow-2xs">
                      {/* Bounding Box 1: Net Qty */}
                      <div className="p-3 rounded-lg border-2 border-emerald-500/80 bg-emerald-50/20 relative">
                        <span className="absolute -top-2.5 right-2.5 text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold shadow-xs">
                          Rule 6(1)(b)
                        </span>
                        <div className="text-slate-500 text-[10px] font-semibold uppercase">NET QUANTITY / NET WT.</div>
                        <div className="text-slate-900 font-bold text-sm tracking-wide mt-0.5">
                          {activeSample.declarations[1].extracted}
                        </div>
                      </div>

                      {/* Bounding Box 2: MRP & USP */}
                      <div
                        className={`p-3 rounded-lg border-2 relative ${
                          activeSample.declarations[4].status === "fail"
                            ? "border-rose-500 bg-rose-50/30"
                            : "border-emerald-500/80 bg-emerald-50/20"
                        }`}
                      >
                        <span
                          className={`absolute -top-2.5 right-2.5 text-[10px] text-white px-2 py-0.5 rounded-full font-bold shadow-xs ${
                            activeSample.declarations[4].status === "fail" ? "bg-rose-600" : "bg-emerald-600"
                          }`}
                        >
                          Rule 6(1)(d) & 6(1)(e)
                        </span>
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase">
                          <span>MRP (INCL. TAXES)</span>
                          <span>UNIT SALE PRICE</span>
                        </div>
                        <div className="flex justify-between items-center font-bold text-slate-900 text-xs mt-0.5">
                          <span>{activeSample.declarations[3].extracted}</span>
                          <span
                            className={
                              activeSample.declarations[4].status === "fail" ? "text-rose-600" : "text-emerald-700"
                            }
                          >
                            {activeSample.declarations[4].extracted}
                          </span>
                        </div>
                      </div>

                      {/* Bounding Box 3: Manufacturer Info */}
                      <div
                        className={`p-3 rounded-lg border-2 relative ${
                          activeSample.declarations[0].status === "fail"
                            ? "border-rose-500 bg-rose-50/30"
                            : "border-slate-200 bg-slate-50/60"
                        }`}
                      >
                        <span
                          className={`absolute -top-2.5 right-2.5 text-[10px] text-white px-2 py-0.5 rounded-full font-bold shadow-xs ${
                            activeSample.declarations[0].status === "fail" ? "bg-rose-600" : "bg-slate-700"
                          }`}
                        >
                          Rule 6(1)(a)
                        </span>
                        <div className="text-slate-500 text-[10px] font-semibold uppercase">MFD. & PACKED BY / IMPORTER</div>
                        <div className="text-slate-800 text-xs font-medium leading-snug mt-0.5">
                          {activeSample.declarations[0].extracted}
                        </div>
                      </div>

                      {/* Metadata telemetry pill */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                        <span className="flex items-center gap-1.5">
                          <Barcode size={14} className="text-slate-400" />
                          <span>BARCODE: {activeSample.barcode}</span>
                        </span>
                        <span>LATENCY: {activeSample.latency}</span>
                      </div>
                    </div>
                  </div>

                  {/* Evidence Dossier Stamp */}
                  <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-mono text-slate-500 flex items-center justify-between">
                    <span className="truncate">EVIDENCE HASH: {activeSample.hash}</span>
                    <span className="text-emerald-700 shrink-0 font-semibold flex items-center gap-1">
                      <Lock size={12} /> SEC 65B CERTIFIED
                    </span>
                  </div>
                </div>

                {/* RIGHT PANE: Statutory Rule Evaluation Checklist */}
                <div className="lg:col-span-7 p-5 bg-white flex flex-col justify-between">
                  <div>
                    {/* Header Verdict Card */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                      <div>
                        <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">COMMODITY AUDITED</div>
                        <h3 className="text-base font-bold text-slate-900">{activeSample.name}</h3>
                        <p className="text-xs text-slate-500">{activeSample.category}</p>
                      </div>

                      <div className="sm:text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${activeSample.badgeColor}`}
                        >
                          {activeSample.badge === "Compliant" ? (
                            <CheckCircle2 size={13} className="stroke-[2.5]" />
                          ) : (
                            <AlertTriangle size={13} className="stroke-[2.5]" />
                          )}
                          {activeSample.badge}
                        </span>
                      </div>
                    </div>

                    {/* Rule 6 Checklist Grid */}
                    <div className="space-y-2.5">
                      {activeSample.declarations.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 transition-colors flex items-start gap-3"
                        >
                          <div className="mt-0.5 shrink-0">
                            {item.status === "pass" && (
                              <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                                <Check size={12} className="stroke-[3]" />
                              </div>
                            )}
                            {item.status === "fail" && (
                              <div className="h-5 w-5 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
                                <XCircle size={13} className="stroke-[2.5]" />
                              </div>
                            )}
                            {item.status === "warn" && (
                              <div className="h-5 w-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                                <AlertTriangle size={12} className="stroke-[2.5]" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-xs mb-0.5">
                              <span className="font-mono font-bold text-slate-900">{item.rule}</span>
                              <span className="text-[11px] text-slate-500 font-medium">{item.label}</span>
                            </div>
                            <div className="text-xs font-semibold text-slate-800 truncate">{item.extracted}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{item.note}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Console Action Bar */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs text-slate-500">
                      Evaluated under <span className="text-slate-800 font-semibold">Rule 6, PCR 2011</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openScan("sample")}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-forest-850 hover:bg-forest-900 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>Inspect in Full Scanner</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: STATUTORY RULE 6 REGULATORY ARCHITECTURE MATRIX                  */}
      {/* ========================================================================= */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-forest-50 text-forest-800 text-xs font-bold border border-forest-200 mb-3">
              <Scale size={13} />
              <span>STATUTORY COMPLIANCE FRAMEWORK</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Legal Metrology (Packaged Commodities) Rules, 2011
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Every pre-packaged commodity distributed or sold in India must strictly adhere to the mandatory declarations prescribed under Rule 6. NirikshanAI automates verification against each statutory clause:
            </p>
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Rule 6(1)(a) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(a)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Identity</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Manufacturer & Packer Identity</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Full legal name and complete physical address of the manufacturer, packer, or importer. Must include the exact street address, city, state, and 6-digit postal PIN code.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Validates postal index existence and registered corporate entity name against ministry databases.
              </div>
            </div>

            {/* Rule 6(1)(b) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(b)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Quantity</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Standard Net Quantity Declaration</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Expressed strictly in standard SI metric units (g, kg, ml, L) with proper unit symbols. Non-metric notations (&quot;gms&quot;, &quot;kilos&quot;, &quot;lbs&quot;) constitute a statutory offense.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Verifies metric notation syntax, font height compliance table, and Second Schedule standard pack sizes.
              </div>
            </div>

            {/* Rule 6(1)(c) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(c)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Timeline</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Month & Year of Manufacture</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Unambiguous statement of the month and year of manufacturing, packaging, or pre-packing. For imported goods, the month and year of import must also be declared.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Flags ambiguous numeric date formats (MM/YY vs DD/MM) and flags pre-dated or expired stock batches.
              </div>
            </div>

            {/* Rule 6(1)(d) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(d)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Pricing</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Maximum Retail Price (MRP)</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Retail sale price clearly printed with the Indian Rupee symbol (₹) and the mandatory qualifier &quot;inclusive of all taxes&quot;. Overwriting, dual-MRP, or sticker alterations are prohibited.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Detects sticker smudges, tampered pricing, absence of inclusive tax clauses, and overcharging complaints.
              </div>
            </div>

            {/* Rule 6(1)(e) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(e)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Consumer Math</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Unit Sale Price (USP)</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Mandatory price per gram or per milliliter for packages containing under 1kg/1L, and per kilogram or per liter for packages containing over 1kg/1L to facilitate direct price comparison.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Dynamically calculates MRP ÷ Net Quantity to verify arithmetic accuracy down to two decimal places.
              </div>
            </div>

            {/* Rule 6(1)(f) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(f)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Grievance</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Consumer Care Contact Redressal</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Every pre-packed commodity must prominently state the official name, complete address, active telephone number, and valid email address of the designated consumer redressal officer.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Validates syntax for emails, phone numbers, and physical redressal address presence.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: 4-STEP AUDIT & ENFORCEMENT WORKFLOW PIPELINE                     */}
      {/* ========================================================================= */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-forest-800 uppercase tracking-widest block mb-2">
              End-to-End Compliance Pipeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              From Physical Package to Tamper-Proof Legal Evidence
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              How NirikshanAI processes packaged commodities on-site and inside automated compliance pipelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
              <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center mb-4 border border-forest-200">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Optical Label Capture</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Capture packaging artwork or live labels via mobile camera or flatbed scan with automated geometric dewarping and glare compensation.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
              <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center mb-4 border border-forest-200">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Entity Extraction</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deep-learning OCR parses text, barcodes, dates, addresses, and pricing numbers into structured, typed compliance entities.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
              <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center mb-4 border border-forest-200">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Statutory Rule Engine</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Algorithms validate parsed data against the Legal Metrology Act, 2009 and Packaged Commodities Rules, 2011 to catch discrepancies.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
              <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center mb-4 border border-forest-200">
                04
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Certified Legal Dossier</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generates a cryptographically hashed Section 65B Indian Evidence Act compliant PDF seizure memo or compliance clearance certificate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: FIELD OFFICERS & CENTRAL CONTROLLERS ARCHITECTURE                */}
      {/* ========================================================================= */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
              Role-Based Enforcement Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Purpose-Built for Field Officers & Central Authorities
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Equip Legal Metrology inspectors on market surveillance with real-time tools while granting headquarters complete analytical oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Field Inspector Card */}
            <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center mb-4 border border-forest-200">
                  <UserCheck size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Field Inspector App</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Perform comprehensive on-site inspections at retail marts, wholesale mandis, and manufacturer warehouses with offline-capable scanning.
                </p>

                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-forest-700 shrink-0 stroke-[2.5]" />
                    <span>Instant offline OCR and barcode parsing in under 2 seconds</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-forest-700 shrink-0 stroke-[2.5]" />
                    <span>Automated GPS geolocation and timestamp evidence logging</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-forest-700 shrink-0 stroke-[2.5]" />
                    <span>One-tap digital seizure memo and legal notice generation</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-forest-850 hover:bg-forest-900 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Sign In as Field Inspector
                </button>
              </div>
            </div>

            {/* Central Admin Console */}
            <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center mb-4 border border-indigo-200">
                  <Building2 size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Central Controller & Admin Console</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Centralized command visibility into state-wide compliance statistics, repeat offender registries, and compounding fee collections.
                </p>

                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-indigo-700 shrink-0 stroke-[2.5]" />
                    <span>State and district-level non-compliance analytics & heatmaps</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-indigo-700 shrink-0 stroke-[2.5]" />
                    <span>Gazette rule amendment management and custom rule definitions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-indigo-700 shrink-0 stroke-[2.5]" />
                    <span>Cryptographic verification of Section 65B certified legal notices</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Sign In as Central Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ENTERPRISE CALL TO ACTION BANNER                                          */}
      {/* ========================================================================= */}
      <section className="py-20 bg-gradient-to-b from-white to-slate-50 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-forest-900 text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-xl">
            <div className="absolute inset-0 bg-grid-dark pointer-events-none opacity-20" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Ready to verify statutory packaging compliance?
              </h2>
              <p className="text-xs sm:text-sm text-forest-100 leading-relaxed font-normal">
                Launch the live scanner on your device, test sample packages, or sign in to access the full legal metrology enforcement suite.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => openScan("camera")}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-forest-50 text-forest-950 font-semibold text-xs shadow-sm transition-colors cursor-pointer"
                >
                  Launch Live Scanner
                </button>

                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-forest-800/80 hover:bg-forest-800 text-white font-semibold text-xs border border-forest-600/40 transition-colors cursor-pointer"
                >
                  Sign In to Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer
        onOpenLogin={() => setLoginModalOpen(true)}
        onNavigateProtected={handleProtectedAction}
      />

      {/* Scanning and Authentication Modals */}
      <ScanModal
        isOpen={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
        defaultTab={scanModalTab}
      />
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </div>
  );
}
