"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { gsap } from "gsap";
import {
  Camera,
  Upload,
  ShieldCheck,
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
  Calculator,
  Lock,
  Eye,
  Sliders,
  FileCheck,
  Layers,
  Volume2,
  VolumeX,
  Play,
  Pause,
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
    category: "Packaged Savouries",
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
        note: "Valid entity name & 6-digit postal PIN code present",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "150 g",
        status: "pass",
        note: "Standard metric unit symbol (g) verified",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Month & Year of Mfg",
        extracted: "05/2024 (Best Before: 6 Months)",
        status: "pass",
        note: "Statutory manufacturing timeline declared",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 45.00 (Incl. of all taxes)",
        status: "pass",
        note: "Indian Rupee symbol (₹) and statutory clause verified",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "₹ 0.30 per g",
        status: "pass",
        note: "Cross-check verified: ₹45 ÷ 150g = ₹0.30/g",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "customercare@haldiram.com / 0120-2443300",
        status: "pass",
        note: "Designated grievance email & telephone verified",
      },
    ],
  },
  {
    id: "confectionery",
    name: "Milka Alpine Milk Chocolate 100g",
    category: "Imported Confectionery",
    badge: "Violation Detected",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
    barcode: "7622210286392",
    confidence: "98.8%",
    latency: "1.45s",
    hash: "sha256:9a3f1b4c...771e",
    declarations: [
      {
        rule: "Rule 6(1)(a)",
        label: "Importer / Packer Address",
        extracted: "Mondelez India Foods Ltd. (PIN MISSING)",
        status: "fail",
        note: "Postal PIN code absent on packaging label",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "100 g",
        status: "pass",
        note: "Standard metric unit declared",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Date of Import & Pkg",
        extracted: "Pkd: 03/2024 · Best Before: 12 Mos",
        status: "pass",
        note: "Packaging timestamp present",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 120.00 (Incl. of all taxes)",
        status: "pass",
        note: "Inclusive of taxes clause verified",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "NOT DECLARED / ABSENT",
        status: "fail",
        note: "Mandatory declaration under Rule 6(1)(e) completely missing",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "consumers@mdlz.com / 1800-22-7080",
        status: "pass",
        note: "Helpline and email declared",
      },
    ],
  },
  {
    id: "cooking-oil",
    name: "Fortune Refined Soyabean Oil 1L",
    category: "Edible Oils",
    badge: "Compliant",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barcode: "8906007281442",
    confidence: "99.1%",
    latency: "0.98s",
    hash: "sha256:3d7b8e1f...552a",
    declarations: [
      {
        rule: "Rule 6(1)(a)",
        label: "Manufacturer & Refinery",
        extracted: "Adani Wilmar Limited, Gandhidham - 370201",
        status: "pass",
        note: "Registered entity & postal PIN verified",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity & Mass",
        extracted: "1 L (Net Mass: 910 g when packed)",
        status: "pass",
        note: "Volume & equivalent mass declared for edible oil",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Month & Year of Packaging",
        extracted: "Pkg: 08/2024 · Best Before 9 Months",
        status: "pass",
        note: "Legible packaging timestamp verified",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 155.00 (Incl. of all taxes)",
        status: "pass",
        note: "Statutory MRP declared",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "₹ 0.155 per ml",
        status: "pass",
        note: "USP verified mathematically",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "care@adaniwilmar.in / 1800-233-9999",
        status: "pass",
        note: "Dedicated consumer helpline declared",
      },
    ],
  },
];

const RULE_DESCRIPTIONS = [
  {
    rule: "Rule 6(1)(a)",
    name: "Manufacturer & Packer Identity",
    summary: "Full legal entity name and complete postal PIN code of the manufacturer, packer, or importer.",
    check: "Validates postal code existence and corporate registration.",
  },
  {
    rule: "Rule 6(1)(b)",
    name: "Standard Net Quantity",
    summary: "Strict standard SI metric notation (g, kg, ml, L). Non-metric notations are non-compliant.",
    check: "Validates standard units and minimum statutory font heights.",
  },
  {
    rule: "Rule 6(1)(c)",
    name: "Month & Year of Manufacture",
    summary: "Unambiguous manufacturing/packaging date or import timeline.",
    check: "Prevents misleading date formats and expired distribution.",
  },
  {
    rule: "Rule 6(1)(d)",
    name: "Maximum Retail Price (MRP)",
    summary: "Clear retail price with ₹ symbol and 'inclusive of all taxes' qualifier.",
    check: "Detects overwriting, sticker smudges, and absent tax qualifiers.",
  },
  {
    rule: "Rule 6(1)(e)",
    name: "Unit Sale Price (USP)",
    summary: "Mandatory price per gram/ml (under 1kg/L) or per kg/L (over 1kg/L).",
    check: "Mathematical cross-check: MRP ÷ Net Quantity accuracy.",
  },
  {
    rule: "Rule 6(1)(f)",
    name: "Consumer Care Redressal",
    summary: "Prominently declared officer name, physical address, active phone number, and email.",
    check: "Validates phone & email formatting and active redressal access.",
  },
];

// ── Lightweight Hero Particle Canvas ──────────────────────────────────
function HeroParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.offsetHeight || 500);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.offsetHeight || 500;
    };
    window.addEventListener("resize", handleResize);

    const particleCount = 28;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.5 + 1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.14 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 185, 129, 0.3)";
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-60 z-0" />;
}

export default function HomePage() {
  const router = useRouter();

  // Authentication State
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);

  // Scan & Auth Modals
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<"camera" | "sample" | "upload">("camera");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Active Sample in Hero HUD
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const [focusedRule, setFocusedRule] = useState<string | null>(null);

  // Selected Rule Tab in Playground
  const [selectedRuleTab, setSelectedRuleTab] = useState(0);

  // Interactive USP Calculator State
  const [calcMrp, setCalcMrp] = useState<number>(45);
  const [calcQty, setCalcQty] = useState<number>(150);
  const [calcUnit, setCalcUnit] = useState<"g" | "ml">("g");
  const calculatedUsp = calcQty > 0 ? (calcMrp / calcQty).toFixed(2) : "0.00";

  const activeSample = DEMO_SAMPLES[activeSampleIndex];
  const passCount = activeSample.declarations.filter((d) => d.status === "pass").length;
  const complianceScore = Math.round((passCount / activeSample.declarations.length) * 100);

  // GSAP Animation Refs
  const heroBadgeRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroSubtitleRef = useRef<HTMLParagraphElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const heroPillsRef = useRef<HTMLDivElement>(null);
  const heroScannerCardRef = useRef<HTMLDivElement>(null);
  const laserBeamRef = useRef<HTMLDivElement>(null);
  const scannerContentRef = useRef<HTMLDivElement>(null);
  const uspCardRef = useRef<HTMLDivElement>(null);

  // Background Video Ref & Autoplay Guarantee
  const bgVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = bgVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;

    const playAttempt = () => {
      const promise = vid.play();
      if (promise !== undefined) {
        promise.catch(() => {
          const resumeOnGesture = () => {
            vid.play().catch(() => {});
            ["pointerdown", "touchstart", "scroll", "keydown"].forEach((evt) =>
              window.removeEventListener(evt, resumeOnGesture)
            );
          };
          ["pointerdown", "touchstart", "scroll", "keydown"].forEach((evt) =>
            window.addEventListener(evt, resumeOnGesture, { once: true })
          );
        });
      }
    };

    if (vid.readyState >= 2) {
      playAttempt();
    } else {
      vid.addEventListener("loadeddata", playAttempt, { once: true });
      vid.load();
    }
  }, []);

  // User auth tracking
  useEffect(() => {
    function loadUser() {
      try {
        const stored = localStorage.getItem("lm_user");
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    }
    loadUser();
    window.addEventListener("storage", loadUser);
    window.addEventListener("lm_auth_change", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("lm_auth_change", loadUser);
    };
  }, []);

  // GSAP Hero Entrance & Continuous Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Entrance timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroBadgeRef.current) {
        tl.fromTo(heroBadgeRef.current, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.5 });
      }

      if (heroTitleRef.current) {
        tl.fromTo(heroTitleRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.25");
      }

      if (heroSubtitleRef.current) {
        tl.fromTo(heroSubtitleRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, "-=0.3");
      }

      if (heroCtaRef.current) {
        tl.fromTo(heroCtaRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, "-=0.3");
      }

      if (heroPillsRef.current) {
        tl.fromTo(heroPillsRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, "-=0.25");
      }

      if (heroScannerCardRef.current) {
        tl.fromTo(
          heroScannerCardRef.current,
          { opacity: 0, y: 30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.2)" },
          "-=0.4"
        );
      }

      // 2. Sweeping Laser Beam Animation
      if (laserBeamRef.current) {
        gsap.to(laserBeamRef.current, {
          y: 220,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // 3. Subtle floating micro-telemetry cards
      gsap.to(".gsap-float-1", {
        y: -6,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".gsap-float-2", {
        y: 6,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    return () => ctx.revert();
  }, []);

  // Snappy GSAP animation when switching active demo sample
  const handleSampleSwitch = (idx: number) => {
    setActiveSampleIndex(idx);
    if (scannerContentRef.current) {
      gsap.fromTo(
        scannerContentRef.current,
        { opacity: 0.4, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }
      );
    }
  };

  // Pulse effect on USP calculation change
  useEffect(() => {
    if (uspCardRef.current) {
      gsap.fromTo(
        uspCardRef.current,
        { scale: 0.97 },
        { scale: 1, duration: 0.25, ease: "power2.out" }
      );
    }
  }, [calcMrp, calcQty, calcUnit]);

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
    <>
      {/* ── LAYER 1: FIXED BACKGROUND VIDEO (Stationary, stays fixed behind all scrollable content) ── */}
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-slate-950"
        style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh" }}
      >
        <video
          ref={bgVideoRef}
          src="/m1.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-contain"
        >
          <source src="/m1.mp4" type="video/mp4" />
        </video>
        {/* Subtle translucent overlay for crisp text readability while leaving video clear */}
        <div className="absolute inset-0 bg-slate-950/25 pointer-events-none" />
      </div>

      {/* ── SCROLLABLE CONTENT (On top of video) ── */}
      <div className="relative z-10 min-h-screen text-white font-sans selection:bg-forest-100 selection:text-forest-900 flex flex-col">
        {/* Navigation Bar */}
        <Navbar onOpenScan={() => openScan("camera")} />

        {/* ================================================================= */}
        {/* HERO SECTION                                                       */}
        {/* ================================================================= */}
        <section className="relative pt-8 pb-16 lg:pt-14 lg:pb-20 overflow-hidden border-b border-white/10">
        {/* Lightweight interactive cyber mesh */}
        <HeroParticleCanvas />

        {/* Subtle ambient glow - very low opacity so video shows through */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-emerald-500/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />
        <div className="absolute top-12 right-1/4 w-96 h-96 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* ── LEFT COLUMN: Punchy, Focused Copy & Direct Actions ────────── */}
            <div className="lg:col-span-6 space-y-5 text-left">
              {/* Status Badge */}
              <div ref={heroBadgeRef} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-sm backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold text-white">Legal Metrology AI</span>
                <span className="text-emerald-600">•</span>
                <span className="text-emerald-400 font-medium">PCR 2011 Rule 6 Verified</span>
              </div>

              {/* Crisp Headline */}
              <h1
                ref={heroTitleRef}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]"
              >
                Statutory Packaging Compliance,{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                  Verified in Seconds.
                </span>
              </h1>

              {/* Crisp Subtitle */}
              <p
                ref={heroSubtitleRef}
                className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl font-normal"
              >
                Instant computer vision audits for packaged commodities. Validates Net Quantity, MRP, Unit Sale Price arithmetic, and produces Section 65B judicial dossiers.
              </p>

              {/* Primary Action Buttons */}
              <div ref={heroCtaRef} className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openScan("camera")}
                  className="relative overflow-hidden px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-950/50 transition-all duration-200 flex items-center gap-2 cursor-pointer active:scale-[0.98] group"
                >
                  <Camera size={18} className="stroke-[2.2] group-hover:rotate-6 transition-transform" />
                  <span>Launch Live Scanner</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => openScan("upload")}
                  className="px-5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 text-white font-semibold text-sm border border-slate-700/80 backdrop-blur-md transition-all duration-200 flex items-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <Upload size={17} className="stroke-[2]" />
                  <span>Upload Label</span>
                </button>

                {user ? (
                  <Link
                    href="/dashboard"
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 shadow-2xs backdrop-blur-md transition-all flex items-center gap-1.5"
                  >
                    <span>Open Console</span>
                    <ChevronRight size={15} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 shadow-2xs backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Officer Sign In</span>
                    <ChevronRight size={15} />
                  </button>
                )}
              </div>

              {/* Compact Inline Trust Metrics */}
              <div ref={heroPillsRef} className="pt-3 flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-300 font-medium">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/85 border border-slate-700/80 backdrop-blur-md">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>Rule 6 Automated</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/85 border border-slate-700/80 backdrop-blur-md">
                  <Cpu size={13} className="text-cyan-400" />
                  <span>&lt;1.8s Fast OCR</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/85 border border-slate-700/80 backdrop-blur-md">
                  <Lock size={13} className="text-amber-400" />
                  <span>Sec 65B Evidence</span>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN: GSAP-Powered Interactive Scanner HUD ───────── */}
            <div className="lg:col-span-6 relative">
              {/* Floating GSAP Micro Badge 1 (Top Left) */}
              <div className="gsap-float-1 hidden sm:flex absolute -top-4 -left-4 z-20 items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700 shadow-xl text-xs font-semibold text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>⚡ Real-Time Edge Dewarping</span>
              </div>

              {/* Floating GSAP Micro Badge 2 (Bottom Right) */}
              <div className="gsap-float-2 hidden sm:flex absolute -bottom-4 -right-2 z-20 items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700 shadow-xl text-xs font-semibold text-white">
                <Lock size={13} className="text-emerald-400" />
                <span>SHA-256 Tamper-Proof Audit</span>
              </div>

              {/* Main Scanner HUD Card */}
              <div
                ref={heroScannerCardRef}
                className="bg-slate-900/85 backdrop-blur-xl rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden text-white transition-all hover:border-slate-600 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              >
                {/* HUD Top Bar: Sample Selector */}
                <div className="px-4 py-3 bg-slate-950/90 text-white flex items-center justify-between gap-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                      <ScanLine size={13} className="text-emerald-400" />
                      OPTICAL OCR VIEWPORT
                    </span>
                  </div>

                  {/* Sample Switcher Tabs */}
                  <div className="flex items-center gap-1 bg-slate-850 p-0.5 rounded-lg text-xs">
                    {DEMO_SAMPLES.map((sample, idx) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSampleSwitch(idx)}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                          activeSampleIndex === idx
                            ? "bg-emerald-500 text-slate-950 shadow-xs font-bold"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {sample.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* HUD Interactive Packaging Canvas */}
                <div ref={scannerContentRef} className="p-4 sm:p-5 bg-slate-950/60 relative overflow-hidden space-y-3.5">
                  {/* GSAP Sweeping Laser Beam Line */}
                  <div
                    ref={laserBeamRef}
                    className="absolute left-0 right-0 top-3 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_14px_#34D399] pointer-events-none z-30"
                  />

                  {/* Product Header & Live Compliance Badge */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        {activeSample.category}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                        {activeSample.name}
                      </h3>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          activeSample.badge === "Compliant"
                            ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/50"
                            : "bg-rose-950/80 text-rose-300 border-rose-500/50"
                        }`}
                      >
                        {activeSample.badge === "Compliant" ? (
                          <CheckCircle2 size={13} className="stroke-[2.5] text-emerald-400" />
                        ) : (
                          <AlertTriangle size={13} className="stroke-[2.5] text-rose-400" />
                        )}
                        <span>{complianceScore}% {activeSample.badge}</span>
                      </span>
                    </div>
                  </div>

                  {/* Interactive Bounding Boxes (Net Qty, MRP, USP) */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {/* Bounding Box 1: Net Qty */}
                    <div
                      onMouseEnter={() => setFocusedRule("Rule 6(1)(b)")}
                      onMouseLeave={() => setFocusedRule(null)}
                      className={`p-2.5 rounded-xl border bg-slate-900/80 relative transition-all cursor-pointer ${
                        focusedRule === "Rule 6(1)(b)"
                          ? "border-emerald-400 ring-2 ring-emerald-500/30 bg-emerald-950/30 scale-[1.02]"
                          : "border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                        <span>NET QUANTITY</span>
                        <span className="text-emerald-300 bg-emerald-950 px-1.5 py-0.2 rounded font-mono font-bold border border-emerald-800/60">Rule 6(1)(b)</span>
                      </div>
                      <div className="font-bold text-white text-sm mt-1">
                        {activeSample.declarations[1].extracted}
                      </div>
                    </div>

                    {/* Bounding Box 2: MRP */}
                    <div
                      onMouseEnter={() => setFocusedRule("Rule 6(1)(d)")}
                      onMouseLeave={() => setFocusedRule(null)}
                      className={`p-2.5 rounded-xl border bg-slate-900/80 relative transition-all cursor-pointer ${
                        focusedRule === "Rule 6(1)(d)"
                          ? "border-emerald-400 ring-2 ring-emerald-500/30 bg-emerald-950/30 scale-[1.02]"
                          : "border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                        <span>MAX RETAIL PRICE</span>
                        <span className="text-emerald-300 bg-emerald-950 px-1.5 py-0.2 rounded font-mono font-bold border border-emerald-800/60">Rule 6(1)(d)</span>
                      </div>
                      <div className="font-bold text-white text-sm mt-1">
                        {activeSample.declarations[3].extracted}
                      </div>
                    </div>
                  </div>

                  {/* Bounding Box 3: USP Math Engine Check */}
                  <div
                    onMouseEnter={() => setFocusedRule("Rule 6(1)(e)")}
                    onMouseLeave={() => setFocusedRule(null)}
                    className={`p-2.5 rounded-xl border relative transition-all cursor-pointer ${
                      activeSample.declarations[4].status === "fail"
                        ? "bg-rose-950/50 border-rose-500/50 ring-1 ring-rose-500/30"
                        : "bg-emerald-950/40 border-emerald-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="text-slate-300 uppercase">UNIT SALE PRICE (USP) MATH ENGINE</span>
                      <span
                        className={`px-1.5 py-0.2 rounded font-mono font-bold border ${
                          activeSample.declarations[4].status === "fail"
                            ? "bg-rose-900/80 text-rose-300 border-rose-700"
                            : "bg-emerald-900/80 text-emerald-300 border-emerald-700"
                        }`}
                      >
                        Rule 6(1)(e)
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs">
                      <span className="font-bold text-white">
                        {activeSample.declarations[4].extracted}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {activeSample.declarations[4].note}
                      </span>
                    </div>
                  </div>

                  {/* Bounding Box 4: Manufacturer / Address */}
                  <div
                    onMouseEnter={() => setFocusedRule("Rule 6(1)(a)")}
                    onMouseLeave={() => setFocusedRule(null)}
                    className={`p-2.5 rounded-xl border bg-slate-900/80 relative transition-all cursor-pointer ${
                      activeSample.declarations[0].status === "fail"
                        ? "border-rose-500/50 bg-rose-950/40"
                        : "border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                      <span>MANUFACTURER &amp; PIN CODE</span>
                      <span className="text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded font-mono font-bold">Rule 6(1)(a)</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-200 mt-1 truncate">
                      {activeSample.declarations[0].extracted}
                    </div>
                  </div>

                  {/* Bottom Action / Telemetry Bar */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                      <Barcode size={14} className="text-slate-500" />
                      <span>{activeSample.barcode}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openScan("sample")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all hover:scale-102"
                    >
                      <Eye size={13} />
                      <span>Inspect in Scanner</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: INTERACTIVE RULE 6 & USP VERIFICATION PLAYGROUND               */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-slate-950/25 backdrop-blur-xs border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="max-w-2xl mx-auto text-center mb-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-950/80 text-indigo-300 text-xs font-bold border border-indigo-700/60 backdrop-blur-sm">
              <Calculator size={13} />
              <span>STATUTORY COMPLIANCE PLAYGROUND</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Test Legal Metrology Verification Live
            </h2>
            <p className="text-sm text-slate-300">
              Explore how NirikshanAI validates mandatory Rule 6 declarations and cross-checks Unit Sale Price mathematics on the fly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left: 6 Statutory Rule Tabs */}
            <div className="lg:col-span-6 space-y-2.5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Mandatory Declarations under Rule 6, PCR 2011:
              </div>

              {RULE_DESCRIPTIONS.map((item, idx) => {
                const isSelected = selectedRuleTab === idx;
                return (
                  <div
                    key={item.rule}
                    onClick={() => setSelectedRuleTab(idx)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-slate-900/95 border-emerald-500 shadow-xl ring-1 ring-emerald-400/40 text-white"
                        : "bg-slate-900/70 border-slate-700/80 hover:bg-slate-900/90 hover:border-slate-600 text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                        {item.rule}
                      </span>
                      <span className="text-xs font-bold text-white">{item.name}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {item.summary}
                    </p>
                    {isSelected && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center gap-1.5 text-[11px] text-emerald-300 font-medium">
                        <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                        <span><strong>Enforcement Check:</strong> {item.check}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Live Interactive USP Calculator */}
            <div className="lg:col-span-6">
              <div className="bg-slate-900/85 backdrop-blur-xl p-6 rounded-2xl border border-slate-700/80 shadow-2xl space-y-5 text-white">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Sliders size={16} className="text-indigo-400" />
                    <h3 className="font-bold text-white text-sm sm:text-base">
                      Rule 6(1)(e) Live Math Simulator
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-700/60">
                    Auto-Verification
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Under the 2021 Legal Metrology amendments, packages must declare Unit Sale Price per gram or ml (if &lt;1kg/L) or per kg/L (if &gt;1kg/L). Test the calculation:
                </p>

                {/* Sliders */}
                <div className="space-y-4">
                  {/* MRP Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                      <span>Maximum Retail Price (MRP)</span>
                      <span className="font-mono text-emerald-400 font-bold text-sm">₹ {calcMrp}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="500"
                      step="5"
                      value={calcMrp}
                      onChange={(e) => setCalcMrp(Number(e.target.value))}
                      className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Net Qty Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                      <span>Declared Net Quantity</span>
                      <span className="font-mono text-cyan-400 font-bold text-sm">
                        {calcQty} {calcUnit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="25"
                      max="1000"
                      step="25"
                      value={calcQty}
                      onChange={(e) => setCalcQty(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Unit Selector */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-300 font-medium">Standard SI Base Unit:</span>
                    <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setCalcUnit("g")}
                        className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                          calcUnit === "g" ? "bg-emerald-500 text-slate-950 shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Grams (g)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcUnit("ml")}
                        className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                          calcUnit === "ml" ? "bg-emerald-500 text-slate-950 shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Milliliters (ml)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Calculated USP Result Box with GSAP Pulse */}
                <div
                  ref={uspCardRef}
                  className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 via-slate-900/90 to-teal-950/80 border border-emerald-500/40 flex items-center justify-between"
                >
                  <div>
                    <div className="text-[10px] font-bold text-emerald-400 uppercase">
                      Mandatory Unit Sale Price (USP)
                    </div>
                    <div className="text-xl sm:text-2xl font-black font-mono text-emerald-300 mt-0.5">
                      ₹ {calculatedUsp} <span className="text-xs font-semibold text-emerald-400 font-sans">/ {calcUnit}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/90 px-2.5 py-1 rounded-lg border border-emerald-700/60 shadow-xs">
                      <Check size={12} className="stroke-[3]" /> Math Verified
                    </span>
                  </div>
                </div>

                {/* Quick Pre-Set Samples */}
                <div className="pt-2">
                  <span className="text-[11px] text-slate-400 font-semibold block mb-2">
                    Quick Real-World Presets:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCalcMrp(45);
                        setCalcQty(150);
                        setCalcUnit("g");
                      }}
                      className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium cursor-pointer transition-colors"
                    >
                      Snack Pack (₹45 / 150g)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCalcMrp(120);
                        setCalcQty(100);
                        setCalcUnit("g");
                      }}
                      className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium cursor-pointer transition-colors"
                    >
                      Chocolate (₹120 / 100g)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCalcMrp(155);
                        setCalcQty(1000);
                        setCalcUnit("ml");
                      }}
                      className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium cursor-pointer transition-colors"
                    >
                      Cooking Oil (₹155 / 1000ml)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: 3-STEP SWIFT WORKFLOW PIPELINE                                 */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-slate-950/25 backdrop-blur-xs border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">
              Streamlined 3-Step Flow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              From Physical Package to Judicial Evidence
            </h2>
            <p className="text-sm text-slate-300">
              How NirikshanAI automates market surveillance in the field and at central headquarters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl border border-slate-700/80 bg-slate-900/75 backdrop-blur-md hover:bg-slate-900/90 hover:border-slate-600 transition-all space-y-3 group text-white">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center font-extrabold text-sm border border-emerald-800/60 shadow-2xs group-hover:scale-105 transition-transform">
                01
              </div>
              <h3 className="text-base font-bold text-white">
                Optical Capture &amp; Dewarping
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Capture the product label using a smartphone camera or batch upload. Quantized edge models automatically dewarp cylindrical and flexible pouches.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl border border-slate-700/80 bg-slate-900/75 backdrop-blur-md hover:bg-slate-900/90 hover:border-slate-600 transition-all space-y-3 group text-white">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-300 flex items-center justify-center font-extrabold text-sm border border-indigo-800/60 shadow-2xs group-hover:scale-105 transition-transform">
                02
              </div>
              <h3 className="text-base font-bold text-white">
                Rule 6 Statutory AI Audit
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The neural rule engine parses 6 mandatory declarations, verifies postal PIN codes, and evaluates Unit Sale Price arithmetic down to 2 decimal places.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl border border-slate-700/80 bg-slate-900/75 backdrop-blur-md hover:bg-slate-900/90 hover:border-slate-600 transition-all space-y-3 group text-white">
              <div className="w-10 h-10 rounded-xl bg-amber-950 text-amber-300 flex items-center justify-center font-extrabold text-sm border border-amber-800/60 shadow-2xs group-hover:scale-105 transition-transform">
                03
              </div>
              <h3 className="text-base font-bold text-white">
                Court-Admissible Dossier
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Generates a cryptographically signed Section 65B Indian Evidence Act certificate with SHA-256 tamper-proof hash and GPS coordinates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: LIVE METRICS & NATIONAL ENFORCEMENT CALL TO ACTION             */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-slate-950/25 backdrop-blur-xs text-white relative overflow-hidden border-b border-white/10">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
          
          {/* 4 Crisp Key Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
            <div className="pt-2 lg:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400">
                50,000+
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Dossiers Logged
              </div>
            </div>

            <div className="pt-2 lg:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
                99.4%
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                OCR Precision
              </div>
            </div>

            <div className="pt-2 lg:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400">
                &lt; 1.8s
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Average Latency
              </div>
            </div>

            <div className="pt-2 lg:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
                36
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                States &amp; UTs Active
              </div>
            </div>
          </div>

          {/* Compact Final CTA Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-forest-900 to-emerald-900 border border-forest-700/50 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5 text-center sm:text-left">
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Ready to verify packaging compliance?
              </h3>
              <p className="text-xs sm:text-sm text-forest-100 font-normal">
                Scan labels with instant camera verification or access the central enforcement portal.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openScan("camera")}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-forest-50 text-slate-950 font-bold text-xs shadow-md transition-all hover:scale-102 cursor-pointer flex items-center gap-2"
              >
                <Camera size={15} />
                <span>Launch Scanner</span>
              </button>

              {user ? (
                <Link
                  href="/dashboard"
                  className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-750 text-white font-semibold text-xs border border-forest-600/60 transition-all hover:scale-102 flex items-center gap-1.5"
                >
                  <span>Enter Dashboard</span>
                  <ArrowRight size={13} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-750 text-white font-semibold text-xs border border-forest-600/60 transition-all hover:scale-102 cursor-pointer"
                >
                  Officer Sign In
                </button>
              )}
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
    </>
  );
}
