"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Camera,
  Upload,
  ShieldCheck,
  FileText,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Scale,
  Shield,
  Layers,
  FileSpreadsheet,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Barcode,
  Search,
  ScanLine,
  Lock,
  UserCheck,
  Award,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScanModal from "@/components/ScanModal";
import LoginModal from "@/components/LoginModal";

export default function LandingPage() {
  const router = useRouter();
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<"camera" | "sample" | "upload">("camera");
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);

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
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-forest-100 selection:text-forest-900">
      {/* Navigation Header */}
      <Navbar onOpenScan={() => openScan("camera")} />

      {/* ========================================================================= */}
      {/* HERO SECTION - Faithfully Matching the Conceptual Design                  */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:py-16 bg-gradient-to-b from-white via-forest-50/20 to-white">
        {/* Background Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-2/3 h-full overflow-hidden pointer-events-none -z-10 hidden md:block">
          {/* Organic Green Swoosh Curvature matching the concept */}
          <div
            className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-gradient-to-bl from-forest-500/15 via-forest-400/10 to-transparent blur-3xl"
            style={{ transform: "translate(20%, -15%)" }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* LEFT COLUMN: Content & CTAs */}
            <div className="lg:col-span-6 space-y-7 z-10">
              {/* Badge / Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-100/90 border border-forest-300 text-forest-850 text-xs font-extrabold tracking-wider uppercase">
                <span>AI POWERED</span>
                <span className="text-forest-400 font-bold">•</span>
                <span>RULE BASED</span>
                <span className="text-forest-400 font-bold">•</span>
                <span>EVIDENCE BACKED</span>
              </div>

              {/* Main Heading */}
              <div className="space-y-1">
                <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black tracking-tight text-slate-900 leading-[1.15]">
                  Smart Compliance
                  <span className="block text-forest-850 mt-1 font-black">
                    for Packaged Commodities
                  </span>
                </h1>
              </div>

              {/* Subheading */}
              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl font-normal">
                AI-powered software system to check compliance of packaged commodities
                under <span className="font-semibold text-slate-800">Legal Metrology (Packaged Commodities) Rules, 2011</span> by
                scanning products, images and labels.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-1">
                {/* Primary Scan Button - Directly Opens Live Camera */}
                <button
                  type="button"
                  onClick={() => openScan("camera")}
                  className="btn-forest w-full sm:w-auto px-6 py-3.5 text-sm sm:text-base rounded-xl flex items-center justify-center gap-2.5 shadow-lg shadow-forest-900/20 hover:shadow-xl hover:shadow-forest-900/30 transition-all font-bold cursor-pointer"
                >
                  <Camera size={20} className="stroke-[2.2]" />
                  <span>Scan Product</span>
                </button>

                {/* Secondary Upload Button */}
                <button
                  type="button"
                  onClick={() => openScan("upload")}
                  className="btn-forest-outline w-full sm:w-auto px-6 py-3.5 text-sm sm:text-base rounded-xl flex items-center justify-center gap-2.5 hover:bg-forest-50 transition-all font-bold cursor-pointer"
                >
                  <Upload size={20} className="stroke-[2.2]" />
                  <span>Upload Image</span>
                </button>
              </div>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-forest-50 text-forest-750">
                    <ShieldCheck size={20} className="text-forest-700 stroke-[2.2]" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-slate-800 block">Rule Based</span>
                    <span className="text-[11px] text-slate-500">Verification</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-forest-50 text-forest-750">
                    <FileText size={20} className="text-forest-700 stroke-[2.2]" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-slate-800 block">AI + OCR</span>
                    <span className="text-[11px] text-slate-500">Extraction</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-forest-50 text-forest-750">
                    <TrendingUp size={20} className="text-forest-700 stroke-[2.2]" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-slate-800 block">Accurate</span>
                    <span className="text-[11px] text-slate-500">Results</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-forest-50 text-forest-750">
                    <FileCheck size={20} className="text-forest-700 stroke-[2.2]" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-slate-800 block">Evidence Based</span>
                    <span className="text-[11px] text-slate-500">Reports</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Visual Composition Matching Concept */}
            <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              {/* Green Curved Graphic Canvas in background */}
              <div className="relative w-full max-w-lg lg:max-w-none h-[440px] sm:h-[530px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 bg-slate-100 flex items-center justify-center">
                {/* Supermarket Shelves Backdrop */}
                <div className="absolute inset-0 z-0">
                  <Image
                    src="/supermarket_aisle.jpg"
                    alt="Retail Supermarket Shelf Backdrop"
                    fill
                    className="object-cover object-center filter brightness-[0.9] blur-[2px] scale-105"
                    priority
                  />
                  {/* Subtle white & green gradient overlays */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/70 via-transparent to-forest-900/20" />
                  <div className="absolute -bottom-10 -right-10 w-96 h-96 rounded-full bg-forest-600/30 blur-2xl pointer-events-none" />
                </div>

                {/* Curved green wave footer accent inside visual */}
                <div className="absolute -bottom-16 -right-16 w-80 h-80 rounded-full border-[32px] border-forest-600/40 pointer-events-none" />

                {/* PACKAGED PRODUCT: Snack Foil Bag on Left */}
                <div className="absolute left-2 sm:left-10 bottom-3 sm:bottom-10 w-40 sm:w-56 h-[350px] sm:h-[430px] z-10 transition-transform duration-500 hover:scale-[1.02]">
                  {/* Realistic Snack Foil Pouch */}
                  <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-blue-700 via-blue-800 to-blue-900 shadow-2xl border border-blue-500/40 p-3.5 flex flex-col justify-between overflow-hidden text-white">
                    {/* Foil Gloss Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none -skew-x-12" />

                    {/* Snack Brand Header */}
                    <div className="relative z-10 flex items-start justify-between">
                      <div className="bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-full shadow-md uppercase tracking-wider transform -rotate-3">
                        Potato Chips
                      </div>
                      <div className="h-7 w-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-[10px] font-bold">
                        50g
                      </div>
                    </div>

                    {/* Chips Graphic Visual Area */}
                    <div className="relative z-10 my-auto py-2">
                      <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-[13px]">
                        <span>CRUNCHY</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>CLASSIC</span>
                      </div>
                    </div>

                    {/* STATUTORY DECLARATION WHITE PANEL (Rule 6 Format) */}
                    <div className="relative z-10 bg-white text-slate-900 rounded-xl p-2.5 text-[9.5px] font-mono leading-[1.3] shadow-lg border border-slate-200">
                      <div className="space-y-0.5 border-b border-slate-200 pb-1.5 mb-1.5">
                        <div className="flex justify-between font-bold text-slate-950">
                          <span>NET QUANTITY:</span>
                          <span className="font-extrabold">50 g</span>
                        </div>
                        <div className="flex justify-between">
                          <span>MRP ₹:</span>
                          <span className="font-bold">20.00</span>
                        </div>
                        <span className="text-[8px] text-slate-500 block leading-tight">(Incl. of all taxes)</span>
                        <div className="flex justify-between">
                          <span>UNIT SALE PRICE:</span>
                          <span className="font-bold">₹ 0.40 per g</span>
                        </div>
                      </div>

                      <div className="space-y-0.5 text-[8.5px] text-slate-600">
                        <div className="flex justify-between">
                          <span>MFG. DATE:</span>
                          <span>01/05/2024</span>
                        </div>
                        <div className="flex justify-between">
                          <span>USE BY:</span>
                          <span>30/10/2024</span>
                        </div>
                        <div className="flex justify-between">
                          <span>BATCH NO.:</span>
                          <span className="font-semibold text-slate-800">A1234</span>
                        </div>
                      </div>

                      <div className="mt-1.5 pt-1 border-t border-slate-100 text-[8px] text-slate-600 leading-tight">
                        <span className="font-bold block text-slate-800">MFD. & PACKED BY:</span>
                        ABC FOODS PVT. LTD., 123, Industrial Area, New Delhi - 110020
                      </div>

                      <div className="mt-1 flex items-center justify-between pt-1 border-t border-slate-100">
                        <div className="text-[7.5px] font-bold text-emerald-850">
                          fssai <span className="font-normal text-slate-600">10012011000123</span>
                        </div>
                        <div className="font-mono text-[8px] tracking-tighter text-slate-700">
                          |||||| |||| ||
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SMARTPHONE MOCKUP: Scanning Overlay on Right */}
                <div className="absolute right-2 sm:right-8 bottom-2 sm:bottom-6 w-44 sm:w-60 h-[380px] sm:h-[470px] z-20 transition-transform duration-500 hover:-translate-y-1">
                  {/* Phone Bezel */}
                  <div className="relative w-full h-full rounded-[38px] bg-slate-950 p-2.5 shadow-phone ring-1 ring-white/20 flex flex-col justify-between overflow-hidden">
                    {/* Screen Glass Container */}
                    <div className="relative w-full h-full rounded-[30px] bg-slate-900 overflow-hidden flex flex-col justify-between text-white">
                      {/* Viewfinder Camera Background */}
                      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-800/40 to-slate-950/90 z-0">
                        {/* Simulated label view inside camera lens */}
                        <div className="absolute inset-4 rounded-2xl border border-white/10 bg-slate-950/30 flex items-center justify-center p-3">
                          <div className="w-full bg-white/90 text-slate-900 p-2 rounded-lg text-[8px] font-mono leading-tight space-y-0.5 shadow-inner opacity-90">
                            <div className="font-bold flex justify-between">
                              <span>NET QUANTITY:</span> <span>50 g</span>
                            </div>
                            <div className="flex justify-between">
                              <span>MRP ₹:</span> <span>20.00</span>
                            </div>
                            <div className="text-[7px] text-slate-500">(Incl. of all taxes)</div>
                            <div className="flex justify-between">
                              <span>USP:</span> <span>₹ 0.40/g</span>
                            </div>
                            <div className="flex justify-between">
                              <span>MFG:</span> <span>01/05/2024</span>
                            </div>
                            <div className="flex justify-between">
                              <span>USE BY:</span> <span>30/10/2024</span>
                            </div>
                            <div className="text-[7px] text-slate-600 truncate">
                              ABC FOODS PVT LTD
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Phone Top Notch & Status Bar */}
                      <div className="relative z-10 px-4 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-bold text-white/90">
                        <span>9:41</span>
                        <div className="w-16 h-3.5 rounded-full bg-black/80 mx-auto" />
                        <div className="flex items-center gap-1 text-[10px]">
                          <span>5G</span>
                          <span className="w-2.5 h-2 rounded-sm border border-white/80" />
                        </div>
                      </div>

                      {/* Header bar in Scanner App */}
                      <div className="relative z-10 px-3 py-1.5 flex items-center gap-2 border-b border-white/10 bg-black/40 backdrop-blur-md">
                        <span className="text-xs font-bold text-slate-300">‹</span>
                        <span className="text-xs font-extrabold tracking-wide text-white">
                          Scan & Check
                        </span>
                      </div>

                      {/* Viewfinder Reticle & Laser Sweep Animation */}
                      <div className="relative z-10 my-auto px-4 w-full h-44 flex items-center justify-center">
                        <div className="relative w-full h-full border-2 border-transparent">
                          {/* 4 Green Corner Reticle Brackets matching the picture */}
                          <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                          <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                          <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg shadow-[0_0_12px_rgba(52,211,153,0.8)]" />

                          {/* Animated Laser Scanning Line */}
                          <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_rgba(52,211,153,1)] animate-scan-line pointer-events-none" />
                        </div>
                      </div>

                      {/* FLOATING COMPLIANCE STATUS BOTTOM CARD */}
                      <div className="relative z-20 m-2.5 p-3 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200/90">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                            COMPLIANCE STATUS
                          </span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        </div>

                        <div className="flex items-start gap-2 mb-2">
                          <div className="text-emerald-600 shrink-0 mt-0.5">
                            <CheckCircle2 size={18} className="fill-emerald-100" />
                          </div>
                          <div>
                            <span className="text-xs font-black text-emerald-850 block leading-tight">
                              COMPLIANT
                            </span>
                            <span className="text-[9.5px] text-slate-600 leading-tight block mt-0.5">
                              All mandatory declarations are as per rules.
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openScan("sample")}
                          className="w-full py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-forest-50 border border-slate-200 hover:border-forest-400 text-slate-800 hover:text-forest-900 text-[10px] font-extrabold flex items-center justify-center gap-1 transition-all"
                        >
                          <span>View Details</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: INTERACTIVE SCAN & AUDIT SANDBOX                                 */}
      {/* ========================================================================= */}
      <section id="scan-section" className="py-16 bg-slate-50 border-t border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-extrabold mb-3">
              <Sparkles size={14} /> LIVE EVALUATION ENGINE
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Test Legal Metrology Compliance Instantly
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Try our rule engine on sample packages or upload packaging artwork to audit against
              the Legal Metrology (Packaged Commodities) Rules, 2011.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Standard Food Snack */}
            <div className="card p-6 bg-white flex flex-col justify-between card-hover border-emerald-200/80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Food & Snacks</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 size={12} /> 100% Compliant
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">Potato Chips & Snack Pack</h3>
                <p className="text-xs text-slate-600">
                  Full validation of Net Quantity (50g), MRP, Unit Sale Price (USP ₹0.40/g), FSSAI number, and manufacturer address.
                </p>
                <div className="bg-slate-50 p-3 rounded-xl text-xs font-mono text-slate-700 space-y-1">
                  <div>• Rule 6(1)(b) Net Qty: 50 g [VALID]</div>
                  <div>• Rule 6(1)(e) USP: ₹0.40/g [VALID]</div>
                  <div>• Rule 6(1)(d) MRP: ₹20.00 [VALID]</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openScan("sample")}
                className="mt-5 btn-forest w-full text-xs py-2.5 rounded-xl font-bold"
              >
                Inspect Sample
              </button>
            </div>

            {/* Card 2: Non-Compliant Confectionery */}
            <div className="card p-6 bg-white flex flex-col justify-between card-hover border-rose-200/80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Confectionery</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                    <AlertTriangle size={12} /> Violation Detected
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">Imported Chocolate Bar</h3>
                <p className="text-xs text-slate-600">
                  Automatic detection of missing Unit Sale Price (USP) and incomplete importer pin code under Rule 6(1)(e) & Rule 6(1)(a).
                </p>
                <div className="bg-rose-50/50 p-3 rounded-xl text-xs font-mono text-rose-900 space-y-1">
                  <div>• Rule 6(1)(e) USP: MISSING [BREACH]</div>
                  <div>• Rule 6(1)(a) Importer Pin: Missing [BREACH]</div>
                  <div>• Rule 6(1)(b) Net Qty: 45 g [VALID]</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openScan("sample")}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white w-full text-xs py-2.5 font-bold transition-all"
              >
                View Violation Audit
              </button>
            </div>

            {/* Card 3: Custom Upload Check */}
            <div className="card p-6 bg-gradient-to-br from-forest-850 to-forest-950 text-white flex flex-col justify-between card-hover shadow-xl">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest-300">Custom Upload</span>
                  <span className="text-xs font-bold bg-white/10 px-2 py-0.5 rounded-full">Any Commodity</span>
                </div>
                <h3 className="text-lg font-extrabold text-white">Audit Your Own Package</h3>
                <p className="text-xs text-slate-300">
                  Upload high-resolution front and back label photographs. Our dual OCR engine instantly extracts all fields and applies statutory rules.
                </p>
                <div className="bg-white/10 p-3 rounded-xl text-xs font-mono text-forest-100 space-y-1">
                  <div>• Supports JPEG, PNG, WEBP</div>
                  <div>• Generates Instant Court-Ready Dossier</div>
                  <div>• Timestamped & Cryptographically Hashed</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openScan("upload")}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-forest-50 text-forest-900 w-full text-xs py-2.5 font-extrabold transition-all"
              >
                <Upload size={14} /> Upload Custom Photo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: MANDATORY RULE 6 STATUTORY REQUIREMENTS                         */}
      {/* ========================================================================= */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold mb-2">
                <Scale size={13} /> STATUTORY COMPLIANCE ARCHITECTURE
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Mandatory Declarations Under Rule 6
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Legal Metrology (Packaged Commodities) Rules, 2011 enforceable on all pre-packed commodities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleProtectedAction("/rules")}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest-800 hover:text-forest-950 transition-colors cursor-pointer"
            >
              Browse Complete Rules Gazette <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)a
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Manufacturer & Packer</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Full legal name and complete address of the manufacturer, packer, or importer including postal pin code.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)b
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Standard Net Quantity</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Expressed strictly in standard SI units (g, kg, ml, L) without ambiguous non-metric notations.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)c
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Month & Year of Mfg</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clear declaration of the month and year in which the commodity is manufactured, packed, or pre-packed.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)d
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Retail Sale Price (MRP)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Maximum Retail Price clearly declaring &quot;inclusive of all taxes&quot; with Indian Rupee symbol (₹).
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)e
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Unit Sale Price (USP)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mandatory price per gram/kilogram or per millilitre/litre for transparent consumer comparison.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm mb-3">
                6(1)f
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mb-1">Consumer Care Redressal</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Direct phone number, official email address, and office contact for redressal of consumer complaints.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: BUILT FOR ENFORCEMENT OFFICERS & INSPECTORS                      */}
      {/* ========================================================================= */}
      <section id="about-section" className="py-16 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-forest-400 uppercase tracking-widest block mb-2">
              Role-Based Enforcement Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Designed for Field Officers & Central Authorities
            </h2>
            <p className="text-slate-400 text-sm sm:text-base mt-2">
              Equip Legal Metrology inspectors with instant on-site verification tools while giving
              administrators complete real-time visibility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Field Inspector Box */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-forest-500/20 text-forest-400 border border-forest-400/30 flex items-center justify-center">
                  <UserCheck size={26} />
                </div>
                <h3 className="text-2xl font-black text-white">Field Inspector App</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Perform comprehensive on-site market surveillance audits in seconds. Capture packaging labels,
                  instantly extract statutory fields, flag un-declared mandatory items, and issue tamper-proof digital memos.
                </p>
                <ul className="space-y-2 text-xs text-slate-300 pt-2 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-forest-400" />
                    <span>Instant offline-capable OCR and barcode parsing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-forest-400" />
                    <span>Automated GPS location & timestamp evidence tagging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-forest-400" />
                    <span>Single-tap seizure memo and legal notice generation</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="btn-forest w-full text-sm font-bold py-3 rounded-xl"
                >
                  Sign In as Field Inspector
                </button>
              </div>
            </div>

            {/* Central Admin Box */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-400/30 flex items-center justify-center">
                  <Shield size={26} />
                </div>
                <h3 className="text-2xl font-black text-white">Central Admin & Controller Console</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Command-center visibility into state-wide compliance levels, inspector activities, and repeat offenders.
                  Manage rule gazettes, approve prosecution recommendations, and export court-ready evidence dossiers.
                </p>
                <ul className="space-y-2 text-xs text-slate-300 pt-2 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-indigo-400" />
                    <span>State-wide enforcement analytics & non-compliance heatmaps</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-indigo-400" />
                    <span>Statutory rule versioning engine & Gazette amendment uploads</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-indigo-400" />
                    <span>Section 65B certified PDF evidence dossiers for judicial proceedings</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white w-full text-sm font-bold py-3 transition-all"
                >
                  Sign In as Central Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* FOOTER: STATUTORY COMPLIANCE & PORTAL LINKS                              */}
      {/* ========================================================================= */}
      <Footer
        onOpenLogin={() => setLoginModalOpen(true)}
        onNavigateProtected={handleProtectedAction}
      />

      {/* Interactive Modals */}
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
