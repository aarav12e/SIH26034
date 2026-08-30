"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

interface FooterProps {
  onOpenLogin?: () => void;
  onNavigateProtected?: (path: string) => void;
}

export default function Footer({ onOpenLogin, onNavigateProtected }: FooterProps) {
  function handleLink(path: string) {
    if (onNavigateProtected) {
      onNavigateProtected(path);
    }
  }

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-forest-800 text-white font-bold">
                <Shield size={18} />
              </div>
              <span className="text-base font-black text-white tracking-tight">
                Nirikshan<span className="text-forest-400">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Official AI-driven compliance verification platform aligned with the Legal Metrology Act, 2009
              and the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
            </p>
            <div className="text-[11px] text-slate-500 pt-2">
              Department of Consumer Affairs · Government of India
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">Portals</span>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/dashboard")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Inspector & Admin Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/inspections")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Inspection Records & Dossiers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/rules")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Statutory Rules Repository
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink("/violations")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Breach & Violation Queue
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">Official Access</span>
            <p className="text-[11px] text-slate-400">
              Authorized field officers and administrators only.
            </p>
            {onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="btn-forest w-full text-xs py-2 rounded-xl cursor-pointer"
              >
                Sign In to Console
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-600">
          <p>© {new Date().getFullYear()} NirikshanAI. All rights reserved.</p>
          <p>Certified under Legal Metrology (Packaged Commodities) Rules, 2011.</p>
        </div>
      </div>
    </footer>
  );
}
