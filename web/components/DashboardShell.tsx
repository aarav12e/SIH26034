"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  LayoutDashboard,
  ClipboardList,
  ScrollText,
  AlertTriangle,
  Package,
  LogOut,
  ShieldCheck,
  Search,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { UserOut } from "@/lib/api";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, badge: null },
  { href: "/inspections", label: "Inspections", icon: ClipboardList, badge: null },
  { href: "/violations", label: "Violations Monitoring", icon: AlertTriangle, badge: "Live" },
  { href: "/products", label: "Search Products", icon: Package, badge: null },
  { href: "/rules", label: "Rules & Versions", icon: ScrollText, badge: "2011" },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserOut | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("lm_token");
    const userJson = localStorage.getItem("lm_user");
    if (!token) {
      router.replace("/login");
      return;
    }
    if (userJson) setUser(JSON.parse(userJson));
    setChecked(true);
  }, [router]);

  function logout() {
    localStorage.removeItem("lm_token");
    localStorage.removeItem("lm_user");
    router.push("/login");
  }

  if (!checked) return null;

  const currentNav = NAV.find((n) => pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href)));

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 shrink-0 bg-navy-950 border-r border-slate-800/80 text-slate-200 flex flex-col justify-between shadow-2xl relative z-20">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3.5 px-6 py-6 border-b border-slate-800/60">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-blue-400 flex items-center justify-center shadow-lg shadow-brand-500/25 ring-2 ring-brand-400/20">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-base font-bold text-white tracking-tight">NirikshanAI</p>
                <span className="bg-brand-500/20 text-brand-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-brand-500/30">
                  GOVT
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Department of Consumer Affairs</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="px-4 py-6">
            <p className="px-3 text-[11px] font-bold text-slate-300 uppercase tracking-widest mb-3">
              Navigation Menu
            </p>
            <nav className="space-y-1.5">
              {NAV.map((item) => {
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 group",
                      active
                        ? "bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-md shadow-brand-600/30"
                        : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={18} className={clsx(active ? "text-white" : "text-slate-400 group-hover:text-brand-400 transition-colors")} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className={clsx(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                        active ? "bg-white/20 text-white border-white/30" : "bg-slate-800 text-slate-400 border-slate-700"
                      )}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* System & Profile Footer */}
        <div className="px-4 pb-6 space-y-4">
          {/* Live System Connectivity Pill */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800/80 p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium">Cloud Infrastructure</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>Cloudinary Storage</span>
              <span className="text-brand-400">Active</span>
            </div>
          </div>

          {/* User Details & Logout */}
          <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-inner">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-white max-w-[120px] truncate">{user.full_name}</p>
                  <p className="text-[10px] font-semibold text-brand-400 capitalize">{user.role} Portal</p>
                </div>
              </div>
            ) : <div />}
            <button
              onClick={logout}
              title="Log Out"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/dashboard" className="hover:text-brand-600 font-medium transition-colors">
              NirikshanAI
            </Link>
            {currentNav && (
              <>
                <ChevronRight size={14} className="text-slate-400" />
                <span className="text-slate-900 font-bold">{currentNav.label}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://consumeraffairs.gov.in/pages/legal-metrology-act"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 bg-slate-100 hover:bg-brand-50 px-3 py-1.5 rounded-lg transition-colors border border-slate-200/60"
            >
              <span>LM(PC) Rules, 2011</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </header>

        {/* Scrollable Page Body with Smooth Transition */}
        <main key={pathname} className="flex-1 overflow-y-auto p-8 bg-slate-50/60 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
