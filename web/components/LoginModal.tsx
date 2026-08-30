"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  X,
  Sparkles,
  UserCheck,
  ShieldAlert,
  Eye,
  EyeOff,
} from "lucide-react";
import clsx from "clsx";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const router = useRouter();
  const [email, setEmail] = useState("admin@nirikshan.ai");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close when Escape key is pressed
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  async function handleLogin(customEmail?: string, customPass?: string) {
    const e = customEmail || email;
    const p = customPass || password;
    setLoading(true);
    setError(null);
    try {
      const data = await login(e, p);
      localStorage.setItem("lm_token", data.access_token);
      localStorage.setItem("lm_user", JSON.stringify(data.user));
      onSuccess?.();
      onClose();
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Authentication failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[999] overflow-y-auto bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 flex items-center justify-center"
    >
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[92vh] flex flex-col z-[1000]">
        {/* Top Header Pattern */}
        <div className="sticky top-0 z-20 shrink-0 bg-forest-850 px-6 py-4 text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <ShieldCheck className="text-forest-200" size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold">NirikshanAI Official Sign In</h3>
              <p className="text-[11px] text-forest-200">Legal Metrology Inspection & Admin Console</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-xl bg-white/15 hover:bg-rose-600 active:bg-rose-700 text-white text-xs font-bold transition-all border border-white/20"
          >
            <X size={16} />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick Role Selection for Immediate Access */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles size={13} className="text-forest-700" /> Instant 1-Click Role Access
              </span>
              <span className="text-[10px] text-slate-400 font-normal lowercase">tap to autofill & test</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEmail("inspector@nirikshan.ai");
                  setPassword("inspector123");
                  handleLogin("inspector@nirikshan.ai", "inspector123");
                }}
                disabled={loading}
                className={clsx(
                  "p-3 text-left rounded-2xl border transition-all cursor-pointer group active:scale-[0.98]",
                  email === "inspector@nirikshan.ai"
                    ? "border-forest-500 bg-forest-100/90 ring-2 ring-forest-500/30 shadow-sm"
                    : "border-forest-200 bg-forest-50/70 hover:bg-forest-100 hover:border-forest-400"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-forest-850 group-hover:text-forest-950 flex items-center gap-1">
                    <UserCheck size={14} className="text-forest-700" /> Inspector
                  </span>
                  <span className="text-[10px] bg-forest-200/80 text-forest-850 px-1.5 py-0.5 rounded font-mono font-bold">Field</span>
                </div>
                <span className="text-[11px] text-slate-600 block truncate">inspector@nirikshan.ai</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmail("admin@nirikshan.ai");
                  setPassword("admin123");
                  handleLogin("admin@nirikshan.ai", "admin123");
                }}
                disabled={loading}
                className={clsx(
                  "p-3 text-left rounded-2xl border transition-all cursor-pointer group active:scale-[0.98]",
                  email === "admin@nirikshan.ai"
                    ? "border-indigo-500 bg-indigo-100/90 ring-2 ring-indigo-500/30 shadow-sm"
                    : "border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 hover:border-indigo-400"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-indigo-950 flex items-center gap-1">
                    <ShieldAlert size={14} className="text-indigo-600" /> Admin
                  </span>
                  <span className="text-[10px] bg-indigo-200/80 text-indigo-900 px-1.5 py-0.5 rounded font-mono font-bold">HQ</span>
                </div>
                <span className="text-[11px] text-slate-600 block truncate">admin@nirikshan.ai</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-medium">Or enter credentials</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Email ID</label>
              <div className="relative rounded-xl">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                  <Mail size={17} className="text-slate-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white !pl-11 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition-all focus:outline-none focus:border-forest-600 focus:ring-4 focus:ring-forest-500/10"
                  placeholder="officer@department.gov.in"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Password</label>
              <div className="relative rounded-xl">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                  <Lock size={17} className="text-slate-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white !pl-11 !pr-11 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition-all focus:outline-none focus:border-forest-600 focus:ring-4 focus:ring-forest-500/10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer transition-colors"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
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
              className="btn-forest w-full py-3 mt-1 shadow-lg shadow-forest-900/15"
            >
              {loading ? (
                <span>Authenticating Credentials…</span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Sign In to Platform <ArrowRight size={16} />
                </span>
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400">
            Compliant with Department of Consumer Affairs & Legal Metrology Act, 2009.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
