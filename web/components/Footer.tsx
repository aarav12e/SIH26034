"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Scale, Lock, ExternalLink, CheckCircle2, ArrowRight } from "lucide-react";
import clsx from "clsx";

interface FooterProps {
  onOpenLogin?: () => void;
  onNavigateProtected?: (path: string) => void;
}

export default function Footer({ onOpenLogin, onNavigateProtected }: FooterProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);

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

  function handleLink(path: string) {
    if (onNavigateProtected) {
      onNavigateProtected(path);
    }
  }

  return (
    <footer className={clsx(
      "text-xs mt-auto font-sans transition-colors",
      isHome
        ? "bg-slate-950/60 backdrop-blur-md text-slate-400 border-t border-white/10"
        : "bg-white text-slate-600 border-t border-slate-200 shadow-2xs"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand & Regulatory Information */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 text-white shadow-xs">
                <Shield size={18} className="stroke-[2.2]" />
              </div>
              <div>
                <span className={clsx(
                  "text-base font-extrabold tracking-tight block leading-tight",
                  isHome ? "text-white" : "text-slate-900"
                )}>
                  Nirikshan<span className={isHome ? "text-emerald-400" : "text-forest-750"}>AI</span>
                </span>
                <span className={clsx("text-[11px] font-medium block", isHome ? "text-slate-400" : "text-slate-500")}>
                  Legal Metrology Enforcement System
                </span>
              </div>
            </div>

            <p className={clsx("text-xs max-w-sm leading-relaxed font-normal", isHome ? "text-slate-400" : "text-slate-500")}>
              Official statutory compliance verification platform aligned with the Legal Metrology Act, 2009
              and the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
            </p>

            <div className={clsx(
              "inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-medium border",
              isHome
                ? "bg-slate-900/80 border-slate-700/80 text-slate-300"
                : "bg-slate-50 border-slate-200 text-slate-700"
            )}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Department of Consumer Affairs · Government of India</span>
            </div>
          </div>

          {/* Regulatory Portals */}
          <div className="space-y-3 md:col-span-3">
            <span className={clsx(
              "text-xs font-bold uppercase tracking-wider block",
              isHome ? "text-white" : "text-slate-900"
            )}>
              Enforcement Portals
            </span>
            <ul className={clsx("space-y-2", isHome ? "text-slate-300" : "text-slate-600")}>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/dashboard")}
                  className={clsx("font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5", isHome ? "hover:text-emerald-400" : "hover:text-forest-850")}
                >
                  <span>Inspector &amp; Admin Dashboard</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/inspections")}
                  className={clsx("font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5", isHome ? "hover:text-emerald-400" : "hover:text-forest-850")}
                >
                  <span>Inspection Records &amp; Dossiers</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/rules")}
                  className={clsx("font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5", isHome ? "hover:text-emerald-400" : "hover:text-forest-850")}
                >
                  <span>Statutory Rules Gazette (PCR 2011)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/violations")}
                  className={clsx("font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5", isHome ? "hover:text-emerald-400" : "hover:text-forest-850")}
                >
                  <span>Breach &amp; Violation Queue</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/products")}
                  className={clsx("font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5", isHome ? "hover:text-emerald-400" : "hover:text-forest-850")}
                >
                  <span>Commodity Standards Registry</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Statutory Provisions */}
          <div className="space-y-3 md:col-span-2">
            <span className={clsx(
              "text-xs font-bold uppercase tracking-wider block",
              isHome ? "text-white" : "text-slate-900"
            )}>
              Legal Framework
            </span>
            <ul className={clsx("space-y-2 font-medium", isHome ? "text-slate-400" : "text-slate-500")}>
              <li>
                <span className={clsx("transition-colors block", isHome ? "hover:text-slate-200" : "hover:text-slate-800")}>Rule 6(1) Declarations</span>
              </li>
              <li>
                <span className={clsx("transition-colors block", isHome ? "hover:text-slate-200" : "hover:text-slate-800")}>Second Schedule Packs</span>
              </li>
              <li>
                <span className={clsx("transition-colors block", isHome ? "hover:text-slate-200" : "hover:text-slate-800")}>Section 36 Penalty Slabs</span>
              </li>
              <li>
                <span className={clsx("transition-colors block", isHome ? "hover:text-slate-200" : "hover:text-slate-800")}>Section 65B Evidence Act</span>
              </li>
              <li>
                <span className={clsx("transition-colors block", isHome ? "hover:text-slate-200" : "hover:text-slate-800")}>Compounding Rules</span>
              </li>
            </ul>
          </div>

          {/* Official Access */}
          <div className="space-y-3 md:col-span-2">
            <span className={clsx(
              "text-xs font-bold uppercase tracking-wider block",
              isHome ? "text-white" : "text-slate-900"
            )}>
              Official Access
            </span>
            <div className={clsx(
              "p-3 rounded-xl border space-y-2.5",
              isHome ? "bg-slate-900/80 border-slate-700/80" : "bg-slate-50 border-slate-200"
            )}>
              {user ? (
                <>
                  <div className={clsx("flex items-center gap-1.5 text-[11px] font-bold", isHome ? "text-emerald-400" : "text-emerald-700")}>
                    <CheckCircle2 size={13} className={isHome ? "text-emerald-400" : "text-emerald-600"} />
                    <span>Active Session</span>
                  </div>
                  <p className={clsx("text-[11px] font-semibold leading-snug truncate", isHome ? "text-white" : "text-slate-900")}>
                    {user.full_name || user.email}
                  </p>
                  <p className={clsx("text-[10px] font-medium", isHome ? "text-slate-400" : "text-slate-500")}>
                    {user.role === "admin" ? "Central Admin HQ" : "Field Legal Metrology Officer"}
                  </p>
                  <Link
                    href="/dashboard"
                    className={clsx(
                      "w-full py-2 px-3 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-2xs",
                      isHome
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "bg-forest-800 hover:bg-forest-900 text-white"
                    )}
                  >
                    <span>Enter Dashboard</span>
                    <ArrowRight size={13} />
                  </Link>
                </>
              ) : (
                <>
                  <div className={clsx("flex items-center gap-1.5 text-[11px] font-bold", isHome ? "text-white" : "text-slate-800")}>
                    <Lock size={12} className={isHome ? "text-emerald-400" : "text-forest-700"} />
                    <span>Restricted Portal</span>
                  </div>
                  <p className={clsx("text-[11px] leading-snug", isHome ? "text-slate-400" : "text-slate-500")}>
                    Authorized field officers and central administrators only.
                  </p>
                  {onOpenLogin && (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className={clsx(
                        "w-full py-2 px-3 rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs",
                        isHome
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                          : "bg-forest-800 hover:bg-forest-900 text-white"
                      )}
                    >
                      <span>Sign In to Console</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Sub-Bar */}
        <div className={clsx(
          "mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-normal",
          isHome ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
        )}>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>© {new Date().getFullYear()} NirikshanAI · Government of India. All rights reserved.</span>
          </div>
          <div className={clsx("flex flex-wrap items-center gap-4 text-[11px]", isHome ? "text-slate-400" : "text-slate-500")}>
            <span>Legal Metrology (Packaged Commodities) Rules, 2011</span>
            <span className={clsx("hidden sm:inline", isHome ? "text-slate-600" : "text-slate-300")}>•</span>
            <span className="font-mono">SHA-256 Tamper Evident</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
