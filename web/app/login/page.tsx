"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles } from "lucide-react";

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
      setError(err?.response?.data?.detail || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 relative overflow-hidden font-sans">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-brand-600 via-blue-500 to-indigo-500 flex items-center justify-center shadow-xl shadow-brand-500/30 ring-4 ring-brand-400/20 mb-4 animate-pulse-glow">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold mb-2">
            <span>🇮🇳 Department of Consumer Affairs</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">NirikshanAI</h1>
          <p className="text-sm text-slate-400 mt-1">Legal Metrology Admin & Verification Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">
                Official Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/70 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  type="email"
                  placeholder="officer@department.gov.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/70 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-2 shadow-lg shadow-brand-500/25"
            >
              {loading ? (
                <span>Authenticating Credentials…</span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Sign In to Console <ArrowRight size={16} />
                </span>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1">
              <Sparkles size={13} className="text-brand-400" /> Quick Demo Sign-in:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("admin@nirikshan.ai", "admin123")}
                className="text-xs font-semibold text-slate-300 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl py-2 px-3 transition-colors text-left"
              >
                <span className="block text-brand-400 font-bold">Admin Role</span>
                <span className="text-[11px] text-slate-400 font-mono">admin@nirikshan.ai</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("inspector@nirikshan.ai", "inspector123")}
                className="text-xs font-semibold text-slate-300 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl py-2 px-3 transition-colors text-left"
              >
                <span className="block text-emerald-400 font-bold">Inspector Role</span>
                <span className="text-[11px] text-slate-400 font-mono">inspector@nirikshan.ai</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-400 text-center mt-6">
          NirikshanAI v1.0 · AI-assisted Legal Metrology compliance platform
        </p>
      </div>
    </div>
  );
}
