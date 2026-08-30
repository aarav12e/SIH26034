"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Scale,
  Shield,
  User,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Camera,
  ClipboardList,
  AlertTriangle,
  Package,
  ScrollText,
} from "lucide-react";
import clsx from "clsx";
import LoginModal from "./LoginModal";

interface NavbarProps {
  onOpenScan?: () => void;
}

export default function Navbar({ onOpenScan }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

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

  function handleLogout() {
    localStorage.removeItem("lm_token");
    localStorage.removeItem("lm_user");
    setUser(null);
    setUserMenuOpen(false);
    router.push("/");
  }

  // Dynamic Navigation items:
  // When logged in as Officer/Admin, show all options right here in the top Navbar!
  const navLinks = user
    ? [
        { name: "Home", href: "/", authRequired: false },
        { name: "Scan & Check", href: "#scan", onClick: onOpenScan, authRequired: false, isScan: true },
        { name: "Dashboard", href: "/dashboard", authRequired: true },
        { name: "Inspections", href: "/inspections", authRequired: true },
        { name: "Violations", href: "/violations", authRequired: true, badge: "Live" },
        { name: "Products", href: "/products", authRequired: true },
        { name: "Rules", href: "/rules", authRequired: true },
      ]
    : [
        { name: "Home", href: "/", authRequired: false },
        { name: "Scan & Check", href: "#scan-section", onClick: onOpenScan, authRequired: false, isScan: true },
        { name: "Rules", href: "/rules", authRequired: true },
        { name: "Dashboard", href: "/dashboard", authRequired: true },
        { name: "Reports & History", href: "/inspections", authRequired: true },
        { name: "About", href: "/#about-section", authRequired: false },
      ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_12px_rgba(0,0,0,0.03)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl border-2 border-forest-700 bg-forest-50/50 text-forest-800 transition-transform group-hover:scale-105">
              <Shield className="w-7 h-7 text-forest-700 stroke-[1.75]" />
              <Scale className="w-3.5 h-3.5 text-forest-800 absolute center stroke-[2.2]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-slate-900 font-sans">
                  Nirikshan<span className="text-forest-750 font-black">AI</span>
                </span>
              </div>
              <span className="text-[10.5px] font-semibold text-slate-500 tracking-tight -mt-0.5">
                Legal Metrology Compliance System
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links: All Options in Main Navbar */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const isHome = link.name === "Home";
              const isActive = isHome ? pathname === "/" : pathname.startsWith(link.href) && link.href !== "#";

              // Special highlight for Scan & Check action button
              if (link.isScan) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={link.onClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-50 hover:bg-forest-100 text-forest-850 border border-forest-200 text-xs font-extrabold transition-all cursor-pointer hover:shadow-xs"
                  >
                    <Camera size={14} className="stroke-[2.2] text-forest-700" />
                    <span>{link.name}</span>
                  </button>
                );
              }

              if (link.onClick) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={link.onClick}
                    className="text-sm font-semibold text-slate-600 hover:text-forest-800 transition-colors py-1 cursor-pointer"
                  >
                    {link.name}
                  </button>
                );
              }

              // When not signed in, clicking protected links opens the login modal
              if (link.authRequired && !user) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="text-sm font-semibold text-slate-600 hover:text-forest-800 transition-colors py-1 cursor-pointer"
                  >
                    {link.name}
                  </button>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={clsx(
                    "inline-flex items-center gap-1.5 text-sm font-semibold transition-all py-1 relative",
                    isActive
                      ? "text-forest-850 font-bold"
                      : "text-slate-600 hover:text-forest-800"
                  )}
                >
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest-700 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action: Login / User Profile */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-forest-100 text-forest-850 flex items-center justify-center font-bold text-xs">
                    {user.full_name?.charAt(0) || "U"}
                  </div>
                  <div className="hidden md:block">
                    <span className="text-xs font-bold text-slate-800 block leading-tight">
                      {user.full_name}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-forest-700 tracking-wider">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900">{user.full_name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{user.email}</p>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-850"
                    >
                      <LayoutDashboard size={14} /> Dashboard Overview
                    </Link>

                    <Link
                      href="/inspections"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-850"
                    >
                      <ClipboardList size={14} /> Inspections Ledger
                    </Link>

                    <Link
                      href="/violations"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-850"
                    >
                      <AlertTriangle size={14} className="text-rose-500" /> Violations Monitoring
                    </Link>

                    <Link
                      href="/products"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-850"
                    >
                      <Package size={14} /> Products Registry
                    </Link>

                    <Link
                      href="/rules"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-850"
                    >
                      <ScrollText size={14} /> Statutory Rules
                    </Link>

                    <div className="border-t border-slate-100 mt-1.5 pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="btn-forest px-5 py-2.5 rounded-xl shadow-md text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <User size={16} />
                <span>Login / Sign Up</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-forest-800 hover:bg-forest-50"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1 shadow-lg animate-fade-in">
            {navLinks.map((link) => {
              if (link.isScan) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.onClick?.();
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-bold text-forest-850 bg-forest-50 rounded-xl flex items-center gap-2"
                  >
                    <Camera size={16} />
                    <span>{link.name}</span>
                  </button>
                );
              }

              if (link.onClick) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.onClick?.();
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-800 rounded-xl"
                  >
                    {link.name}
                  </button>
                );
              }

              if (link.authRequired && !user) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLoginModalOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-800 rounded-xl cursor-pointer"
                  >
                    {link.name}
                  </button>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-forest-50 hover:text-forest-800 rounded-xl"
                >
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {user ? (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="px-3 py-1">
                  <p className="text-xs font-bold text-slate-800">{user.full_name}</p>
                  <p className="text-[10px] uppercase font-bold text-forest-700">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginModalOpen(true);
                  }}
                  className="btn-forest w-full text-center py-2 text-xs rounded-xl"
                >
                  Login / Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Login / Sign Up Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={() => {
          setLoginModalOpen(false);
          const stored = localStorage.getItem("lm_user");
          if (stored) {
            try {
              setUser(JSON.parse(stored));
            } catch {
              // ignore
            }
          }
        }}
      />
    </>
  );
}
