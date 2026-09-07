"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, Scale, Lock, ExternalLink, CheckCircle2, ArrowRight } from "lucide-react";

interface FooterProps {
  onOpenLogin?: () => void;
  onNavigateProtected?: (path: string) => void;
}

export default function Footer({ onOpenLogin, onNavigateProtected }: FooterProps) {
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
    <footer className="bg-white text-slate-600 border-t border-slate-200/90 text-xs mt-auto font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand & Regulatory Information */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-forest-850 text-white shadow-xs">
                <Shield size={18} className="stroke-[2.2]" />
              </div>
              <div>
                <span className="text-base font-extrabold text-slate-900 tracking-tight block leading-tight">
                  Nirikshan<span className="text-forest-800">AI</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium block">
                  Legal Metrology Enforcement System
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-sm leading-relaxed font-normal">
              Official statutory compliance verification platform aligned with the Legal Metrology Act, 2009
              and the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
            </p>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100/90 border border-slate-200 text-slate-600 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Department of Consumer Affairs · Government of India</span>
            </div>
          </div>

          {/* Regulatory Portals */}
          <div className="space-y-3 md:col-span-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Enforcement Portals
            </span>
            <ul className="space-y-2 text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/dashboard")}
                  className="hover:text-forest-850 font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>Inspector & Admin Dashboard</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/inspections")}
                  className="hover:text-forest-850 font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>Inspection Records & Dossiers</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/rules")}
                  className="hover:text-forest-850 font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>Statutory Rules Gazette (PCR 2011)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/violations")}
                  className="hover:text-forest-850 font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>Breach & Violation Queue</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/products")}
                  className="hover:text-forest-850 font-medium transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>Commodity Standards Registry</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Statutory Provisions */}
          <div className="space-y-3 md:col-span-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Legal Framework
            </span>
            <ul className="space-y-2 text-slate-500 font-medium">
              <li>
                <span className="hover:text-slate-800 transition-colors block">Rule 6(1) Declarations</span>
              </li>
              <li>
                <span className="hover:text-slate-800 transition-colors block">Second Schedule Packs</span>
              </li>
              <li>
                <span className="hover:text-slate-800 transition-colors block">Section 36 Penalty Slabs</span>
              </li>
              <li>
                <span className="hover:text-slate-800 transition-colors block">Section 65B Evidence Act</span>
              </li>
              <li>
                <span className="hover:text-slate-800 transition-colors block">Compounding Rules</span>
              </li>
            </ul>
          </div>

          {/* Official Access */}
          <div className="space-y-3 md:col-span-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Official Access
            </span>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              {user ? (
                <>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>Active Session</span>
                  </div>
                  <p className="text-[11px] text-slate-800 font-semibold leading-snug truncate">
                    {user.full_name || user.email}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {user.role === "admin" ? "Central Admin HQ" : "Field Legal Metrology Officer"}
                  </p>
                  <Link
                    href="/dashboard"
                    className="w-full py-2 px-3 rounded-lg bg-forest-850 hover:bg-forest-900 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <span>Enter Dashboard</span>
                    <ArrowRight size={13} />
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                    <Lock size={12} className="text-forest-700" />
                    <span>Restricted Portal</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Authorized field officers and central administrators only.
                  </p>
                  {onOpenLogin && (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="w-full py-2 px-3 rounded-lg bg-forest-850 hover:bg-forest-900 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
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
        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-normal">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>© {new Date().getFullYear()} NirikshanAI · Government of India. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
            <span>Legal Metrology (Packaged Commodities) Rules, 2011</span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span className="font-mono text-slate-500">SHA-256 Tamper Evident</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
