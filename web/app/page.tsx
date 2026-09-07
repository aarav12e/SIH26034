"use client";

import { useState, useEffect, useRef } from "react";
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
  Sliders,
  Calculator,
  Activity,
  Zap,
  Play,
  Pause,
  ChevronLeft,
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
    category: "Packaged Savouries & Snacks",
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
        note: "Mathematical cross-check verified: ₹45 ÷ 150g = ₹0.30/g",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "customercare@haldiram.com / 0120-2443300",
        status: "pass",
        note: "Designated grievance executive email and telephone verified",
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
        extracted: "Mondelez India Foods Ltd., Mumbai - INCOMPLETE PIN",
        status: "fail",
        note: "Postal PIN code missing on front/back packaging labels",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity",
        extracted: "100 g",
        status: "pass",
        note: "Standard metric unit declared in accordance with Second Schedule",
      },
      {
        rule: "Rule 6(1)(c)",
        label: "Date of Import & Packing",
        extracted: "Pkd: 03/2024 · Best Before: 12 Months",
        status: "pass",
        note: "Manufacturing and packaging month/year present",
      },
      {
        rule: "Rule 6(1)(d)",
        label: "Retail Sale Price (MRP)",
        extracted: "₹ 120.00 (Incl. of all taxes)",
        status: "pass",
        note: "Inclusive of all taxes clause verified",
      },
      {
        rule: "Rule 6(1)(e)",
        label: "Unit Sale Price (USP)",
        extracted: "NOT DECLARED / ABSENT",
        status: "fail",
        note: "Mandatory declaration under Rule 6(1)(e) completely absent",
      },
      {
        rule: "Rule 6(1)(f)",
        label: "Consumer Redressal",
        extracted: "consumers@mdlz.com / 1800-22-7080",
        status: "pass",
        note: "Email and toll-free helpline declared",
      },
    ],
  },
  {
    id: "cooking-oil",
    name: "Fortune Refined Soyabean Oil 1L",
    category: "Edible Oils & Fats",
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
        extracted: "Adani Wilmar Limited, Gandhidham (Gujarat) - 370201",
        status: "pass",
        note: "Registered refinery name and complete postal PIN verified",
      },
      {
        rule: "Rule 6(1)(b)",
        label: "Net Quantity & Mass",
        extracted: "1 L (Net Mass: 910 g when packed)",
        status: "pass",
        note: "Volume and equivalent mass declared as per Schedule II for oils",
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

const STATE_AUDIT_STREAM = [
  { state: "Maharashtra", district: "Mumbai Central", stat: "480 units screened · 100% Rule 6 Verified", type: "pass" },
  { state: "Delhi NCR", district: "Okhla Industrial Area", stat: "Rule 6(1)(e) USP Absent · Seizure Memo Drafted", type: "fail" },
  { state: "Karnataka", district: "Bengaluru Tech Hub", stat: "FSSAI INR Grade A Certified · QR Code Verified", type: "pass" },
  { state: "Gujarat", district: "Ahmedabad Wholesale Mandi", stat: "Net Qty SI Unit Mismatch · Section 39 Notice", type: "warn" },
  { state: "Tamil Nadu", district: "Chennai Seaport Cargo", stat: "Mandatory Country of Origin & Importer PIN Verified", type: "pass" },
  { state: "Uttar Pradesh", district: "Noida Sector 62", stat: "Tampered MRP Sticker Detected · Penalty Imposed", type: "fail" },
];

// ── Interactive Hero Cyber-Particle Mesh Canvas ───────────────────────
function HeroParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.offsetHeight || 600);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.offsetHeight || 600;
    };
    window.addEventListener("resize", handleResize);

    const particleCount = 36;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.6 + 1,
    }));

    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    canvas.addEventListener("mousemove", handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint connection threads
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 115) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.16 * (1 - dist / 115)})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Update and render nodes
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const mdx = p.x - mouseX;
        const mdy = p.y - mouseY;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 90) {
          p.x += (mdx / mDist) * 0.75;
          p.y += (mdy / mDist) * 0.75;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 185, 129, 0.35)";
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-auto opacity-70 z-0" />;
}

// ── Real-Time Dynamic Counting Numbers ────────────────────────────────
function AnimatedCounter({ end, suffix = "", decimals = 0 }: { end: number; suffix?: string; decimals?: number }) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.25 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;
    let startTime: number | null = null;
    const duration = 1800;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(ease * end);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [hasStarted, end]);

  return (
    <span ref={ref}>
      {count.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<"camera" | "sample" | "upload">("camera");
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);

  // Linked Bounding Box and Rule Highlighting Focus
  const [focusedRule, setFocusedRule] = useState<string | null>(null);

  // Interactive 3D Perspective Tilt on Inspector Console
  const [tiltStyle, setTiltStyle] = useState({ transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)" });

  // Auto-Cycling 4-Step Pipeline Step State
  const [activePipelineStep, setActivePipelineStep] = useState(0);
  const [isPipelinePlaying, setIsPipelinePlaying] = useState(true);

  // Scroll Progress Tracking
  const [scrollProgress, setScrollProgress] = useState(0);

  // Interactive USP Calculator State
  const [calcMrp, setCalcMrp] = useState<number>(65);
  const [calcQty, setCalcQty] = useState<number>(200);
  const [calcUnit, setCalcUnit] = useState<"g" | "ml">("g");
  const calculatedUsp = calcQty > 0 ? (calcMrp / calcQty).toFixed(2) : "0.00";

  const activeSample = DEMO_SAMPLES[activeSampleIndex];

  // Calculated Compliance Score for Active Sample
  const passCount = activeSample.declarations.filter((d) => d.status === "pass").length;
  const complianceScore = Math.round((passCount / activeSample.declarations.length) * 100);

  // Pipeline auto-cycle interval
  useEffect(() => {
    if (!isPipelinePlaying) return;
    const timer = setInterval(() => {
      setActivePipelineStep((prev) => (prev + 1) % 4);
    }, 3600);
    return () => clearInterval(timer);
  }, [isPipelinePlaying]);

  const handleMouseMoveTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3.2;
    const rotateY = ((x - centerX) / centerX) * 3.2;
    setTiltStyle({
      transform: `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
    });
  };

  const handleMouseLeaveTilt = () => {
    setTiltStyle({ transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)" });
  };

  // User auth state tracking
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

  // Scroll Progress Listener
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const currentScroll = window.scrollY;
      setScrollProgress(totalScroll > 0 ? (currentScroll / totalScroll) * 100 : 0);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // IntersectionObserver for Scroll-Triggered Reveal Animations
  useEffect(() => {
    const targets = document.querySelectorAll(".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-forest-100 selection:text-forest-900 relative">
      {/* ── Fixed Top Dynamic Scroll Progress Indicator ──────────────── */}
      <div
        className="fixed top-0 left-0 right-0 h-1 z-50 bg-gradient-to-r from-amber-500 via-white to-emerald-600 shadow-xs pointer-events-none transition-all duration-75 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Navigation Bar */}
      <Navbar onOpenScan={() => openScan("camera")} />

      {/* ========================================================================= */}
      {/* HERO SECTION: Motion-Active Government Enforcement Suite                */}
      {/* ========================================================================= */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 overflow-hidden border-b border-slate-200/80 bg-white">
        {/* Engineering Grid Background with Animated Ambient Radial Pulse */}
        <div className="absolute inset-0 bg-grid-subtle pointer-events-none opacity-30" />

        {/* Interactive Cyber-Particle Mesh Canvas */}
        <HeroParticleCanvas />

        {/* Ambient Top Glow Orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-emerald-200/35 to-transparent rounded-full blur-3xl pointer-events-none -z-0 animate-pulse-subtle" />
        <div className="absolute top-10 right-1/4 w-96 h-96 bg-gradient-to-bl from-blue-200/30 to-transparent rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Top Pill / Regulatory Standard */}
          <div className="flex justify-center mb-6 scroll-reveal">
            {user ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-sm hover:shadow transition-shadow">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                <span className="font-medium text-slate-700">Authenticated Session:</span>
                <span className="font-bold text-slate-900">{user.full_name || user.email}</span>
                <span className="text-slate-300">•</span>
                <span className="text-[11px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                  {user.role === "admin" ? "Central Admin HQ" : "Field Legal Metrology Officer"}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100/90 border border-slate-200 text-slate-700 text-xs font-semibold shadow-xs">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-slate-600">Restricted Enforcement System</span>
                <span className="text-slate-300">•</span>
                <span className="text-forest-800 font-bold">Field Inspectors &amp; Central HQ Only</span>
              </div>
            )}
          </div>

          {/* Hero Typography with Staggered Scroll Reveal */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-950 leading-[1.12] scroll-reveal">
              Statutory Packaging Compliance &amp; Enforcement Platform
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal scroll-reveal delay-100">
              Official computer vision and rule verification suite for Legal Metrology Officers and Central Administrators. Rapid on-site label auditing, Rule 6 statutory validation, and Section 65B judicial dossiers.
            </p>
          </div>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-7 scroll-reveal delay-150">
            <button
              type="button"
              onClick={() => openScan("camera")}
              className="relative overflow-hidden w-full sm:w-auto px-6 py-3.5 rounded-xl bg-forest-850 hover:bg-forest-900 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] group"
            >
              <span className="animate-radar-ripple" />
              <Camera size={18} className="stroke-[2.2] group-hover:rotate-6 transition-transform relative z-10" />
              <span className="relative z-10">Launch Field Scanner</span>
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] group"
              >
                <span>Enter Command Dashboard</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <span>Sign In to Console</span>
                <ChevronRight size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={() => openScan("upload")}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 shadow-2xs hover:shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Upload size={18} className="stroke-[2]" />
              <span>Upload Seized Evidence</span>
            </button>
          </div>

          {/* Floating Live Telemetry Cards in Hero (Motion Active - 6 Dynamic Cards) */}
          <div className="hidden lg:block relative w-full h-0 pointer-events-none z-20">
            {/* Card 1: Top-Left High - FSSAI INR Rating */}
            <div className="absolute -top-52 -left-6 xl:-left-12 animate-float-gentle bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shadow-2xs">
                <Sparkles size={16} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">🇮🇳 FSSAI INR Rating</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-100 text-amber-800">4.5 ★</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Front-of-Pack Grade A</div>
              </div>
            </div>

            {/* Card 2: Mid-Left - Rule 6 Optical Verification */}
            <div className="absolute -top-28 -left-8 xl:-left-16 animate-float-slow bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60 shadow-2xs">
                <ShieldCheck size={18} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">FSSAI &amp; LM Verified</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-emerald-100 text-emerald-800">99.4%</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Mandatory Rule 6 Clauses</div>
              </div>
            </div>

            {/* Card 3: Lower-Left - 12ms Edge AI Engine */}
            <div className="absolute top-2 -left-6 xl:-left-12 animate-float-sway bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-200/60 shadow-2xs">
                <Cpu size={16} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">⚡ 12ms Edge Neural</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-indigo-100 text-indigo-800">Offline</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Quantized ONNX Dewarping</div>
              </div>
            </div>

            {/* Card 4: Top-Right High - Section 65B Indian Evidence Act */}
            <div className="absolute -top-48 -right-6 xl:-right-12 animate-float-sway bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center border border-amber-200/60 shadow-2xs">
                <Scale size={16} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">⚖️ Section 65B Dossier</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-100 text-amber-800">SHA-256</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Court-Admissible Legal Vault</div>
              </div>
            </div>

            {/* Card 5: Mid-Right - Rule 6(1)(e) Math Engine */}
            <div className="absolute -top-20 -right-8 xl:-right-16 animate-float-reverse bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center border border-blue-200/60 shadow-2xs">
                <Calculator size={16} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">Rule 6(1)(e) Engine</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-blue-100 text-blue-800">0-Error</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Real-Time USP Cross-Check</div>
              </div>
            </div>

            {/* Card 6: Lower-Right - National Enforcement GPS Grid */}
            <div className="absolute top-8 -right-6 xl:-right-12 animate-float-gentle bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/90 shadow-md flex items-center gap-3 pointer-events-auto hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60 shadow-2xs">
                <Activity size={16} />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">📍 Geo-Tagged Audit</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-emerald-100 text-emerald-800">36 States</span>
                </div>
                <div className="text-slate-500 font-medium text-[11px]">Real-Time Enforcement Grid</div>
              </div>
            </div>
          </div>

          {/* Core Trust Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 pt-10 mt-6 border-t border-slate-100 max-w-4xl mx-auto scroll-reveal delay-200">
            <div className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100 shadow-2xs">
                <Check size={16} className="stroke-[2.5]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Rule 6 Verified</div>
                <div className="text-[11px] text-slate-500">6 Mandatory declarations</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-100 shadow-2xs">
                <Cpu size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">&lt; 1.8s Latency</div>
                <div className="text-[11px] text-slate-500">Fast OCR + Rule validation</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-100 shadow-2xs">
                <Scale size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Section 65B Certified</div>
                <div className="text-[11px] text-slate-500">Judicial evidence standard</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 shadow-2xs">
                <Hash size={16} className="stroke-[2]" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">SHA-256 Hashing</div>
                <div className="text-[11px] text-slate-500">Tamper-proof audit logs</div>
              </div>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* HIGH-FIDELITY INTERACTIVE COMPLIANCE CONSOLE (3D Perspective Tilt)      */}
          {/* ======================================================================= */}
          <div
            className="mt-12 max-w-5xl mx-auto scroll-reveal delay-200 perspective-1000"
            onMouseMove={handleMouseMoveTilt}
            onMouseLeave={handleMouseLeaveTilt}
          >
            <div
              style={tiltStyle}
              className="tilt-card bg-white rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-slate-200/90 overflow-hidden text-slate-900 transition-all hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
            >
              {/* Window Header */}
              <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  </div>
                  <span className="text-xs font-semibold text-slate-800 pl-2.5 border-l border-slate-200 flex items-center gap-1.5">
                    <Scale size={14} className="text-forest-700" />
                    <span>Statutory Compliance Inspector</span>
                    <span className="text-slate-400 font-normal text-[11px]">• v2.4 Live Engine</span>
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Dynamic SVG Radial Compliance Score Gauge */}
                  <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-white rounded-lg border border-slate-200 shadow-2xs">
                    <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
                      <svg className="w-6 h-6 -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke={complianceScore === 100 ? "#10B981" : "#F43F5E"}
                          strokeWidth="3"
                          strokeDasharray="88"
                          strokeDashoffset={88 - (88 * complianceScore) / 100}
                          strokeLinecap="round"
                          className="transition-all duration-700 ease-out"
                        />
                      </svg>
                      <span className="absolute font-mono font-bold text-[8px] text-slate-900">
                        {complianceScore}%
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wide">
                      {complianceScore === 100 ? "Compliant" : "Breach"}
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
                            ? "bg-white text-slate-900 shadow-xs scale-102"
                            : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                        }`}
                      >
                        {sample.name.split(" ")[0]} ({sample.badge === "Compliant" ? "Pass" : "Breach"})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Console Main Body: Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* LEFT PANE: Scanned Label & Laser Bounding Box Extraction */}
                <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/40 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <ScanLine size={13} className="text-emerald-600 animate-pulse" />
                        OPTICAL ANALYSIS VIEWPORT
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        OCR Confidence {activeSample.confidence}
                      </span>
                    </div>

                    {/* High-Res Packaging Artwork Viewport with Active Animated Laser Line */}
                    <div className="relative rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-3 shadow-2xs overflow-hidden">
                      {/* Animated Laser Scanning Beam */}
                      <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_12px_#10B981] animate-laser-sweep pointer-events-none z-20" />

                      {/* Bounding Box 1: Net Qty (Interactive linked focus) */}
                      <div
                        onMouseEnter={() => setFocusedRule("Rule 6(1)(b)")}
                        onMouseLeave={() => setFocusedRule(null)}
                        className={`p-3 rounded-lg border-2 relative transition-all duration-200 cursor-pointer ${
                          focusedRule === "Rule 6(1)(b)"
                            ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-400/30 scale-[1.01]"
                            : "border-emerald-500/80 bg-emerald-50/20 hover:scale-[1.01]"
                        }`}
                      >
                        {focusedRule === "Rule 6(1)(b)" && (
                          <>
                            <span className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                          </>
                        )}
                        <span className="absolute -top-2.5 right-2.5 text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold shadow-xs">
                          Rule 6(1)(b)
                        </span>
                        <div className="text-slate-500 text-[10px] font-semibold uppercase">NET QUANTITY / NET WT.</div>
                        <div className="text-slate-900 font-bold text-sm tracking-wide mt-0.5">
                          {activeSample.declarations[1].extracted}
                        </div>
                      </div>

                      {/* Bounding Box 2: MRP & USP (Interactive linked focus) */}
                      <div
                        onMouseEnter={() => setFocusedRule("Rule 6(1)(d)")}
                        onMouseLeave={() => setFocusedRule(null)}
                        className={`p-3 rounded-lg border-2 relative transition-all duration-200 cursor-pointer ${
                          activeSample.declarations[4].status === "fail"
                            ? focusedRule === "Rule 6(1)(d)" || focusedRule === "Rule 6(1)(e)"
                              ? "border-rose-600 bg-rose-50/50 ring-2 ring-rose-400/40 scale-[1.01]"
                              : "border-rose-500 bg-rose-50/30"
                            : focusedRule === "Rule 6(1)(d)" || focusedRule === "Rule 6(1)(e)"
                              ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-400/30 scale-[1.01]"
                              : "border-emerald-500/80 bg-emerald-50/20 hover:scale-[1.01]"
                        }`}
                      >
                        {(focusedRule === "Rule 6(1)(d)" || focusedRule === "Rule 6(1)(e)") && (
                          <>
                            <span className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                          </>
                        )}
                        <span
                          className={`absolute -top-2.5 right-2.5 text-[10px] text-white px-2 py-0.5 rounded-full font-bold shadow-xs ${
                            activeSample.declarations[4].status === "fail" ? "bg-rose-600" : "bg-emerald-600"
                          }`}
                        >
                          Rule 6(1)(d) &amp; 6(1)(e)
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

                      {/* Bounding Box 3: Manufacturer Info (Interactive linked focus) */}
                      <div
                        onMouseEnter={() => setFocusedRule("Rule 6(1)(a)")}
                        onMouseLeave={() => setFocusedRule(null)}
                        className={`p-3 rounded-lg border-2 relative transition-all duration-200 cursor-pointer ${
                          activeSample.declarations[0].status === "fail"
                            ? focusedRule === "Rule 6(1)(a)"
                              ? "border-rose-600 bg-rose-50/50 ring-2 ring-rose-400/40 scale-[1.01]"
                              : "border-rose-500 bg-rose-50/30"
                            : focusedRule === "Rule 6(1)(a)"
                              ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-400/30 scale-[1.01]"
                              : "border-slate-200 bg-slate-50/60 hover:scale-[1.01]"
                        }`}
                      >
                        {focusedRule === "Rule 6(1)(a)" && (
                          <>
                            <span className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                            <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600 animate-crosshair-corner pointer-events-none" />
                          </>
                        )}
                        <span
                          className={`absolute -top-2.5 right-2.5 text-[10px] text-white px-2 py-0.5 rounded-full font-bold shadow-xs ${
                            activeSample.declarations[0].status === "fail" ? "bg-rose-600" : "bg-slate-700"
                          }`}
                        >
                          Rule 6(1)(a)
                        </span>
                        <div className="text-slate-500 text-[10px] font-semibold uppercase">MFD. &amp; PACKED BY / IMPORTER</div>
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

                    {/* Rule 6 Checklist Grid (Linked highlighting with Optical Viewport) */}
                    <div className="space-y-2.5">
                      {activeSample.declarations.map((item, idx) => {
                        const isFocused =
                          focusedRule === item.rule ||
                          (focusedRule === "Rule 6(1)(d)" && item.rule === "Rule 6(1)(e)") ||
                          (focusedRule === "Rule 6(1)(e)" && item.rule === "Rule 6(1)(d)");
                        return (
                          <div
                            key={idx}
                            onMouseEnter={() => setFocusedRule(item.rule)}
                            onMouseLeave={() => setFocusedRule(null)}
                            className={`p-3 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                              isFocused
                                ? item.status === "fail"
                                  ? "bg-rose-50/80 border-rose-400 ring-2 ring-rose-400/40 shadow-sm scale-[1.01]"
                                  : "bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-400/40 shadow-sm scale-[1.01]"
                                : "bg-slate-50/70 border-slate-200/80 hover:border-slate-300 hover:bg-slate-50"
                            }`}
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
                        );
                      })}
                    </div>
                  </div>

                  {/* Console Action Bar */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs text-slate-500">
                      Evaluated under <span className="text-slate-800 font-semibold">Rule 6, PCR 2011 &amp; FSSAI Standards</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openScan("sample")}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-forest-850 hover:bg-forest-900 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-sm"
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
      {/* SECTION: LIVE NATIONAL STATUTORY ENFORCEMENT METRICS                      */}
      {/* ========================================================================= */}
      <section className="py-10 bg-slate-950 text-white relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-grid-dark opacity-15 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800/80">
            <div className="pt-3 md:pt-0 scroll-reveal">
              <div className="text-2xl sm:text-4xl font-extrabold font-mono text-emerald-400">
                <AnimatedCounter end={50000} suffix="+" />
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Dossiers Logged
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Section 65B Admissible</div>
            </div>

            <div className="pt-3 md:pt-0 scroll-reveal delay-100">
              <div className="text-2xl sm:text-4xl font-extrabold font-mono text-white">
                <AnimatedCounter end={99.4} decimals={1} suffix="%" />
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Optical Precision
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Multi-Font OCR Engine</div>
            </div>

            <div className="pt-3 md:pt-0 scroll-reveal delay-200">
              <div className="text-2xl sm:text-4xl font-extrabold font-mono text-indigo-400">
                <AnimatedCounter end={36} suffix=" / 36" />
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                States &amp; UTs
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">National Enforcement Grid</div>
            </div>

            <div className="pt-3 md:pt-0 scroll-reveal delay-300">
              <div className="text-2xl sm:text-4xl font-extrabold font-mono text-amber-400">
                &lt; <AnimatedCounter end={1.2} decimals={1} suffix="s" />
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Statutory Verdict
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Real-Time Rule Engine</div>
            </div>

            <div className="col-span-2 md:col-span-1 pt-3 md:pt-0 scroll-reveal delay-400">
              <div className="text-2xl sm:text-4xl font-extrabold font-mono text-emerald-400">
                ₹<AnimatedCounter end={4.8} decimals={1} suffix=" Cr+" />
              </div>
              <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                Penalties Audited
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Section 39 Compounding</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* REAL-TIME STATE ENFORCEMENT AUDIT MARQUEE STREAM                          */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 text-white py-3 overflow-hidden border-y border-slate-800">
        <div className="animate-marquee flex items-center gap-8 text-xs font-mono">
          {[...STATE_AUDIT_STREAM, ...STATE_AUDIT_STREAM].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  item.type === "pass" ? "bg-emerald-400" : item.type === "fail" ? "bg-rose-500" : "bg-amber-400"
                } animate-pulse`}
              />
              <span className="text-slate-400 uppercase font-bold">{item.state}</span>
              <span className="text-slate-500">({item.district}):</span>
              <span className="text-slate-200 font-medium">{item.stat}</span>
              <span className="text-slate-700 ml-4">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION: INTERACTIVE RULE 6(1)(e) USP MATHEMATICAL VERIFIER TOOL          */}
      {/* ========================================================================= */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Descriptive info */}
            <div className="lg:col-span-5 space-y-4 scroll-reveal-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                <Calculator size={13} />
                <span>INTERACTIVE COMPLIANCE TOOL</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Live Rule 6(1)(e) Unit Sale Price Calculator
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Under the 2021 Legal Metrology amendments, declaring Unit Sale Price (USP) per gram, milliliter, kilogram, or liter is mandatory for all packed consumer goods. Test how NirikshanAI verifies this arithmetic on the fly:
              </p>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>Validates decimal precision to 2 digits</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>Checks standard SI base units (g vs kg, ml vs L)</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>Flags consumer deception &amp; hidden price inflation</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Simulator Box */}
            <div className="lg:col-span-7 scroll-reveal-right">
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    STATUTORY MATH SIMULATOR
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
                    <Check size={12} className="stroke-[3]" /> First Schedule Formula
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                  {/* MRP Input Slider */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <label className="font-semibold text-slate-700">Declared MRP (₹)</label>
                      <span className="font-mono font-bold text-slate-900">₹ {calcMrp}.00</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={500}
                      step={5}
                      value={calcMrp}
                      onChange={(e) => setCalcMrp(Number(e.target.value))}
                      className="w-full accent-forest-700 cursor-pointer"
                    />
                  </div>

                  {/* Net Qty Input Slider */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <label className="font-semibold text-slate-700">Declared Net Quantity</label>
                      <span className="font-mono font-bold text-slate-900">{calcQty} {calcUnit}</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={1000}
                      step={10}
                      value={calcQty}
                      onChange={(e) => setCalcQty(Number(e.target.value))}
                      className="w-full accent-forest-700 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Calculation Output Card */}
                <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                      STATUTORY MANDATED UNIT SALE PRICE (USP)
                    </div>
                    <div className="text-2xl font-mono font-bold text-emerald-400 mt-0.5">
                      ₹ {calculatedUsp} <span className="text-sm font-normal text-slate-300">per {calcUnit}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 font-mono text-left sm:text-right">
                    <div>Formula: MRP ÷ Net Quantity</div>
                    <div className="text-slate-300 font-semibold">₹{calcMrp} ÷ {calcQty}{calcUnit}</div>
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
          <div className="max-w-3xl mb-12 scroll-reveal">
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

          {/* Matrix Grid with Staggered Scroll Reveals */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Rule 6(1)(a) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-100">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(a)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Identity</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Manufacturer &amp; Packer Identity</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Full legal name and complete physical address of the manufacturer, packer, or importer. Must include the exact street address, city, state, and 6-digit postal PIN code.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Validates postal index existence and registered corporate entity name against ministry databases.
              </div>
            </div>

            {/* Rule 6(1)(b) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-150">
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
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-200">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-forest-100 text-forest-900 border border-forest-200">
                  Rule 6(1)(c)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Timeline</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">Month &amp; Year of Manufacture</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Unambiguous statement of the month and year of manufacturing, packaging, or pre-packing. For imported goods, the month and year of import must also be declared.
              </p>
              <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="font-semibold text-slate-900">Enforcement Check:</span> Flags ambiguous numeric date formats (MM/YY vs DD/MM) and flags pre-dated or expired stock batches.
              </div>
            </div>

            {/* Rule 6(1)(d) */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-250">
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
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-300">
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
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 interactive-hover-card scroll-reveal delay-350">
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
          <div className="text-center max-w-3xl mx-auto mb-16 scroll-reveal">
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

          {/* Animated Connecting Stage Track with Clickable Tab Triggers */}
          <div className="hidden md:block relative mb-8 scroll-reveal delay-100">
            <div className="h-1.5 bg-slate-200/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-forest-800 via-emerald-500 to-indigo-600 transition-all duration-700 ease-out"
                style={{ width: `${((activePipelineStep + 1) / 4) * 100}%` }}
              />
            </div>
            <div className="grid grid-cols-4 gap-4 mt-3">
              {[
                { step: 0, label: "01. Optical Capture" },
                { step: 1, label: "02. Deep OCR Parsing" },
                { step: 2, label: "03. Rule 6 Engine" },
                { step: 3, label: "04. Sec 65B Dossier" },
              ].map((t) => (
                <button
                  key={t.step}
                  type="button"
                  onClick={() => {
                    setIsPipelinePlaying(false);
                    setActivePipelineStep(t.step);
                  }}
                  className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all text-left flex items-center justify-between cursor-pointer ${
                    activePipelineStep === t.step
                      ? "bg-forest-850 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-200/60"
                  }`}
                >
                  <span>{t.label}</span>
                  {activePipelineStep === t.step && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Pipeline Step Cards (Interactive Clickable Tabs) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div
              onMouseEnter={() => setActivePipelineStep(0)}
              onClick={() => {
                setIsPipelinePlaying(false);
                setActivePipelineStep(0);
              }}
              className={`p-6 rounded-2xl border transition-all duration-300 relative interactive-hover-card cursor-pointer ${
                activePipelineStep === 0
                  ? "bg-white border-forest-600 ring-2 ring-forest-600/30 shadow-lg -translate-y-1.5"
                  : "bg-white/95 border-slate-200 shadow-2xs hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="relative w-10 h-10 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center border border-forest-200 shadow-2xs">
                  {activePipelineStep === 0 && <span className="animate-radar-ripple" />}
                  01
                </div>
                {activePipelineStep === 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-md border border-forest-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Stage
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Optical Label Capture</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Capture packaging artwork or live labels via mobile camera or flatbed scan with automated geometric dewarping and glare compensation.
              </p>
            </div>

            {/* Step 2 */}
            <div
              onMouseEnter={() => setActivePipelineStep(1)}
              onClick={() => {
                setIsPipelinePlaying(false);
                setActivePipelineStep(1);
              }}
              className={`p-6 rounded-2xl border transition-all duration-300 relative interactive-hover-card cursor-pointer ${
                activePipelineStep === 1
                  ? "bg-white border-forest-600 ring-2 ring-forest-600/30 shadow-lg -translate-y-1.5"
                  : "bg-white/95 border-slate-200 shadow-2xs hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="relative w-10 h-10 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center border border-forest-200 shadow-2xs">
                  {activePipelineStep === 1 && <span className="animate-radar-ripple" />}
                  02
                </div>
                {activePipelineStep === 1 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-md border border-forest-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Stage
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Entity Extraction</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deep-learning OCR parses text, barcodes, dates, addresses, and pricing numbers into structured, typed compliance entities.
              </p>
            </div>

            {/* Step 3 */}
            <div
              onMouseEnter={() => setActivePipelineStep(2)}
              onClick={() => {
                setIsPipelinePlaying(false);
                setActivePipelineStep(2);
              }}
              className={`p-6 rounded-2xl border transition-all duration-300 relative interactive-hover-card cursor-pointer ${
                activePipelineStep === 2
                  ? "bg-white border-forest-600 ring-2 ring-forest-600/30 shadow-lg -translate-y-1.5"
                  : "bg-white/95 border-slate-200 shadow-2xs hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="relative w-10 h-10 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center border border-forest-200 shadow-2xs">
                  {activePipelineStep === 2 && <span className="animate-radar-ripple" />}
                  03
                </div>
                {activePipelineStep === 2 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-md border border-forest-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Stage
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Statutory Rule Engine</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Algorithms validate parsed data against the Legal Metrology Act, 2009 and Packaged Commodities Rules, 2011 to catch discrepancies.
              </p>
            </div>

            {/* Step 4 */}
            <div
              onMouseEnter={() => setActivePipelineStep(3)}
              onClick={() => {
                setIsPipelinePlaying(false);
                setActivePipelineStep(3);
              }}
              className={`p-6 rounded-2xl border transition-all duration-300 relative interactive-hover-card cursor-pointer ${
                activePipelineStep === 3
                  ? "bg-white border-forest-600 ring-2 ring-forest-600/30 shadow-lg -translate-y-1.5"
                  : "bg-white/95 border-slate-200 shadow-2xs hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="relative w-10 h-10 rounded-xl bg-forest-50 text-forest-800 font-bold text-sm flex items-center justify-center border border-forest-200 shadow-2xs">
                  {activePipelineStep === 3 && <span className="animate-radar-ripple" />}
                  04
                </div>
                {activePipelineStep === 3 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-md border border-forest-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Stage
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Certified Legal Dossier</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generates a cryptographically hashed Section 65B Indian Evidence Act compliant PDF seizure memo or compliance clearance certificate.
              </p>
            </div>
          </div>

          {/* ── Interactive Live Pipeline Visualizer Panel ──────────────── */}
          <div className="mt-8 bg-slate-900 rounded-2xl border border-slate-800 p-6 text-white shadow-xl overflow-hidden relative">
            <div className="absolute inset-0 bg-grid-dark opacity-10 pointer-events-none" />

            {/* Header: Controls & Active Stage Info */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-800 relative z-10">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-forest-800 text-emerald-400 font-mono font-bold text-xs flex items-center justify-center border border-emerald-500/30">
                  0{activePipelineStep + 1}
                </span>
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-mono tracking-wider">
                    LIVE WORKFLOW STAGE SIMULATOR
                  </div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    {activePipelineStep === 0 && "Stage 01: Optical Label Capture & Geometric Dewarping"}
                    {activePipelineStep === 1 && "Stage 02: Deep-Learning Multi-Lingual OCR Extraction"}
                    {activePipelineStep === 2 && "Stage 03: Legal Metrology Rule 6 Algorithm Engine"}
                    {activePipelineStep === 3 && "Stage 04: Section 65B Cryptographic Evidence Dossier"}
                  </div>
                </div>
              </div>

              {/* Stage Navigation & Auto-Play Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPipelinePlaying(false);
                    setActivePipelineStep((prev) => (prev === 0 ? 3 : prev - 1));
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition-colors cursor-pointer"
                  title="Previous Stage"
                >
                  <ChevronLeft size={14} />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPipelinePlaying(!isPipelinePlaying)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                    isPipelinePlaying
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                  }`}
                >
                  {isPipelinePlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPipelinePlaying ? "Auto-Play: ON" : "Paused"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPipelinePlaying(false);
                    setActivePipelineStep((prev) => (prev + 1) % 4);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition-colors cursor-pointer"
                  title="Next Stage"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Dynamic Stage Body */}
            <div className="relative z-10">
              {activePipelineStep === 0 && (
                /* Stage 01 Body: Optical Viewfinder */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 relative bg-slate-950 rounded-xl p-5 border border-slate-800 font-mono text-xs overflow-hidden">
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10B981] animate-laser-sweep pointer-events-none z-20" />
                    
                    <div className="border border-dashed border-emerald-500/50 rounded-lg p-4 relative bg-slate-900/60">
                      <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-emerald-400" />
                      <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-emerald-400" />
                      <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-emerald-400" />
                      <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-emerald-400" />
                      
                      <div className="flex items-center justify-between text-[11px] text-emerald-400 mb-2 font-bold">
                        <span>● AI VIEWPORT HUD</span>
                        <span>PLANARITY: 99.8%</span>
                      </div>
                      <div className="p-3 bg-slate-950 rounded border border-slate-800 text-slate-300 space-y-1 text-[11px]">
                        <div>TARGET: FMCG_PACKAGING_PANEL_A</div>
                        <div>HOMOGRAPHY MATRIX: [1.002, 0.001, -0.004]</div>
                        <div>GEOMETRIC DEWARP: ACTIVE (99.4% UNROLL)</div>
                        <div>GLARE SUPPRESSION: POLARIZED FILTER ON</div>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 space-y-3">
                    <div className="text-xs text-slate-300 leading-relaxed">
                      The computer vision pipeline captures package artwork through mobile cameras or flatbed image feeds, automatically correcting cylindrical unrolls, pouch folds, and flash reflections.
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                      <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
                        <div className="text-slate-400 text-[10px]">IMAGE ENHANCEMENT</div>
                        <div className="text-emerald-400 font-bold">CLAHE Contrast Equalized</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
                        <div className="text-slate-400 text-[10px]">CAPTURE RESOLUTION</div>
                        <div className="text-slate-200 font-bold">4K Ultra-Macro (60 FPS)</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openScan("camera")}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Camera size={14} />
                      <span>Launch Camera Scanner</span>
                    </button>
                  </div>
                </div>
              )}

              {activePipelineStep === 1 && (
                /* Stage 02 Body: Deep-Learning OCR */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7 bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                      <span>OCR EXTRACTOR STREAM</span>
                      <span className="text-emerald-400">TOKENS: 6 DETECTED</span>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-400">entity.brand_mfr</span>
                        <span className="text-emerald-300 font-bold">&quot;Haldiram Snacks Pvt. Ltd.&quot; (99.4%)</span>
                      </div>
                      <div className="flex items-center justify-between p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-400">entity.net_quantity</span>
                        <span className="text-emerald-300 font-bold">&quot;150 g&quot; (99.9%)</span>
                      </div>
                      <div className="flex items-center justify-between p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-400">entity.mrp</span>
                        <span className="text-emerald-300 font-bold">&quot;₹ 45.00&quot; (99.1%)</span>
                      </div>
                      <div className="flex items-center justify-between p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-400">entity.usp</span>
                        <span className="text-emerald-300 font-bold">&quot;₹ 0.30 per g&quot; (98.8%)</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-3">
                    <div className="text-xs text-slate-300 leading-relaxed">
                      Multi-lingual transformer models parse complex package surfaces, identifying English, Hindi, and regional language typography while structuring raw OCR tokens into typed legal entities.
                    </div>
                    <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs">
                      <span className="font-bold text-white">Zero Cloud Dependency Option:</span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Runs locally via ONNX Runtime &amp; quantized CoreML weights for offline enforcement in remote mandi check-posts.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activePipelineStep === 2 && (
                /* Stage 03 Body: Rule 6 Engine */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7 bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                      <span>RULE 6 STATUTORY EVALUATION MATRIX</span>
                      <span className="text-emerald-400">VERDICT: 100% COMPLIANT</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(a) Identity</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(b) Net Qty</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(c) Mfg Date</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(d) MRP</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(e) USP Math</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                        <span>Rule 6(1)(f) Redressal</span>
                        <span className="font-bold">✓ PASS</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-3">
                    <div className="text-xs text-slate-300 leading-relaxed">
                      Deterministic rule algorithms cross-reference extracted values against the Legal Metrology Act, 2009 and Packaged Commodities Rules, 2011 to identify discrepancies in unit pricing, SI units, and mandatory disclosures.
                    </div>
                    <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs">
                      <span className="font-bold text-white">Mathematical Cross-Verification:</span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Instantly detects hidden price hikes, illegal dual-MRP stickers, and missing consumer helpline credentials.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activePipelineStep === 3 && (
                /* Stage 04 Body: Section 65B Dossier */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7 bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-amber-400 pb-2 border-b border-slate-800">
                      <span>🇮🇳 SECTION 65B CERTIFIED EVIDENCE VAULT</span>
                      <span className="text-emerald-400">STATUS: SEALED</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">DOSSIER_ID:</span>
                        <span className="font-bold text-white">LM-2024-ND-890401</span>
                      </div>
                      <div className="flex justify-between truncate">
                        <span className="text-slate-500">SHA256_HASH:</span>
                        <span className="font-mono text-emerald-400 text-[10px]">sha256:4f8e2c7a31b40288...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">EVIDENCE_STANDARD:</span>
                        <span className="text-white">Indian Evidence Act, 1872 (Sec 65B)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">GEO_LOCATION:</span>
                        <span className="text-slate-300">28.6139° N, 77.2090° E (New Delhi)</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-3">
                    <div className="text-xs text-slate-300 leading-relaxed">
                      Generates a cryptographically signed, court-admissible legal seizure memo and inspection dossier ready for filing before judicial magistrates.
                    </div>
                    <button
                      type="button"
                      onClick={() => handleProtectedAction("/violations")}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <FileCheck size={14} />
                      <span>Open Evidence Dossier Registry</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: FIELD OFFICERS & CENTRAL CONTROLLERS ARCHITECTURE                */}
      {/* ========================================================================= */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 scroll-reveal">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
              Role-Based Enforcement Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Purpose-Built for Field Officers &amp; Central Authorities
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Equip Legal Metrology inspectors on market surveillance with real-time tools while granting headquarters complete analytical oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Field Inspector Card */}
            <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between interactive-hover-card scroll-reveal-left">
              <div>
                <div className="w-11 h-11 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center mb-4 border border-forest-200 shadow-2xs">
                  <UserCheck size={24} />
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
                {user?.role === "inspector" ? (
                  <Link
                    href="/dashboard"
                    className="w-full py-2.5 px-4 rounded-xl bg-forest-850 hover:bg-forest-900 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    <span>Active as Inspector · Open Dashboard →</span>
                  </Link>
                ) : user?.role === "admin" ? (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Switch to Field Inspector Account</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-forest-850 hover:bg-forest-900 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Sign In as Field Inspector
                  </button>
                )}
              </div>
            </div>

            {/* Central Admin Console */}
            <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between interactive-hover-card scroll-reveal-right">
              <div>
                <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center mb-4 border border-indigo-200 shadow-2xs">
                  <Building2 size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Central Controller &amp; Admin Console</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Centralized command visibility into state-wide compliance statistics, repeat offender registries, and compounding fee collections.
                </p>

                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <Check size={16} className="text-indigo-700 shrink-0 stroke-[2.5]" />
                    <span>State and district-level non-compliance analytics &amp; heatmaps</span>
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
                {user?.role === "admin" ? (
                  <Link
                    href="/dashboard"
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    <span>Active as Admin · Open Dashboard →</span>
                  </Link>
                ) : user?.role === "inspector" ? (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Switch to Central Admin HQ</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Sign In as Central Admin
                  </button>
                )}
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
          <div className="rounded-3xl bg-forest-900 text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl scroll-reveal-scale">
            <div className="absolute inset-0 bg-grid-dark pointer-events-none opacity-20" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              {user ? (
                <>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Enforcement Console Ready
                  </h2>
                  <p className="text-xs sm:text-sm text-forest-100 leading-relaxed font-normal">
                    Logged in as <strong className="text-white font-bold">{user.full_name || user.email}</strong> (
                    {user.role === "admin" ? "Central Admin HQ" : "Field Legal Metrology Officer"}
                    ). Access on-site package surveillance or open your statutory command dashboard.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => openScan("camera")}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-forest-50 text-forest-950 font-semibold text-xs shadow-sm transition-all hover:scale-102 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Camera size={16} />
                      <span>Launch Live Scanner</span>
                    </button>

                    <Link
                      href="/dashboard"
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-sm transition-all hover:scale-102 flex items-center justify-center gap-2"
                    >
                      <span>Open Command Dashboard</span>
                      <ArrowRight size={14} />
                    </Link>

                    <Link
                      href="/violations"
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/15 transition-all hover:scale-102 flex items-center justify-center gap-2"
                    >
                      <AlertTriangle size={14} className="text-amber-300" />
                      <span>Violations Queue</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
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
                      className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-forest-50 text-forest-950 font-semibold text-xs shadow-sm transition-all hover:scale-102 cursor-pointer"
                    >
                      Launch Live Scanner
                    </button>

                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(true)}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-forest-800/80 hover:bg-forest-800 text-white font-semibold text-xs border border-forest-600/40 transition-all hover:scale-102 cursor-pointer"
                    >
                      Sign In to Portal
                    </button>
                  </div>
                </>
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
  );
}
