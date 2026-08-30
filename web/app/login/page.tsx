"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/lib/api";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Scale,
  Shield,
  UserCheck,
  Building2,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@nirikshan.ai");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await login(email, password);
      localStorage.setItem("lm_token", data.access_token);
      localStorage.setItem("lm_user", JSON.stringify(data.user));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Authentication failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-forest-50/40 via-white to-forest-50/60 px-4 py-8 relative overflow-hidden font-sans selection:bg-forest-100 selection:text-forest-900">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-forest-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-forest-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-extrabold text-forest-850 hover:text-forest-950 bg-white hover:bg-forest-50 border border-forest-200/80 px-4 py-2 rounded-xl shadow-sm transition-all"
        >
          <ArrowLeft size={14} className="stroke-[2.5]" />
          <span>Back to NirikshanAI Homepage</span>
        </Link>

        <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Legal Metrology (PC) Rules, 2011 Active Engine</span>
        </div>
      </div>

      {/* Main Login Card Center */}
      <div className="w-full max-w-md mx-auto my-auto z-10 py-6">
        {/* Logo & Header matching landing page */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl border-2 border-forest-700 bg-forest-50 text-forest-800 shadow-xl shadow-forest-900/10 mb-4 transition-transform hover:scale-105">
            <Shield className="w-10 h-10 text-forest-700 stroke-[1.75]" />
            <Scale className="w-5 h-5 text-forest-800 absolute center stroke-[2.2]" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-100 border border-forest-300 text-forest-850 text-xs font-extrabold tracking-wide mb-2.5">
            <span>🇮🇳 Department of Consumer Affairs</span>
          </div>

          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Nirikshan<span className="text-forest-750 font-black">AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Legal Metrology Compliance System · Officer Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/95 border border-slate-200/90 rounded-3xl p-7 sm:p-8 shadow-2xl shadow-forest-950/5 backdrop-blur-xl">
          {/* Quick Demo Fill Buttons */}
          <div className="mb-6 pb-6 border-b border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles size={13} className="text-forest-700" /> Instant Role Access
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">1-Click Fill</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo("inspector@nirikshan.ai", "inspector123")}
                className="p-3 text-left rounded-2xl border border-forest-200 bg-forest-50/70 hover:bg-forest-100/80 hover:border-forest-400 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-forest-850 group-hover:text-forest-950 flex items-center gap-1">
                    <UserCheck size={14} className="text-forest-700" /> Inspector
                  </span>
                  <span className="text-[9.5px] bg-forest-200 text-forest-900 px-1.5 py-0.5 rounded font-bold">
                    Field
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 block truncate font-mono">
                  inspector@nirikshan.ai
                </span>
              </button>

              <button
                type="button"
                onClick={() => fillDemo("admin@nirikshan.ai", "admin123")}
                className="p-3 text-left rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-slate-900 group-hover:text-forest-900 flex items-center gap-1">
                    <Building2 size={14} className="text-slate-600" /> Admin
                  </span>
                  <span className="text-[9.5px] bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-bold">
                    HQ
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 block truncate font-mono">
                  admin@nirikshan.ai
                </span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1.5 block">
                Official Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:border-forest-700 focus:ring-4 focus:ring-forest-500/10 shadow-sm"
                  type="email"
                  placeholder="officer@department.gov.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Password
                </label>
                <span className="text-[11px] text-forest-750 font-semibold cursor-pointer hover:underline">
                  Default: admin123 / inspector123
                </span>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:border-forest-700 focus:ring-4 focus:ring-forest-500/10 shadow-sm"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-forest w-full py-3.5 mt-2 rounded-xl text-sm font-extrabold shadow-lg shadow-forest-900/15 hover:bg-forest-900 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Authenticating Credentials…</span>
              ) : (
                <>
                  <span>Sign In to Official Console</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Security & Statutory Notice */}
        <p className="text-[11px] text-slate-400 text-center mt-5 leading-relaxed">
          Authorized Enforcement Officers & Legal Metrology Controllers only.
          <br />
          Regulated under Legal Metrology Act, 2009.
        </p>
      </div>

      {/* Footer text */}
      <div className="w-full text-center text-[11px] text-slate-400 z-10">
        © {new Date().getFullYear()} NirikshanAI · Department of Consumer Affairs
      </div>
    </div>
  );
}
