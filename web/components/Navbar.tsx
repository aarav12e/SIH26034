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
  Home,
  Globe,
} from "lucide-react";
import clsx from "clsx";
import LoginModal from "./LoginModal";
import { useTranslation, SUPPORTED_LANGUAGES, LanguageCode } from "@/lib/i18n";
import { useToast } from "./Toast";

interface NavbarProps {
  onOpenScan?: () => void;
}

export default function Navbar({ onOpenScan }: NavbarProps) {
  const { language, setLanguage, t } = useTranslation();
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; role: string; email: string } | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  function handleLogout() {
    localStorage.removeItem("lm_token");
    localStorage.removeItem("lm_user");
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("lm_auth_change", { detail: null }));
    setUser(null);
    setUserMenuOpen(false);
    toast({
      type: "info",
      title: "Officer Signed Out",
      message: "Your session has been securely closed.",
    });
    router.push("/");
  }

  // Dynamic Navigation items using active language translation
  const navLinks = [
    { name: t("nav_home"), href: "/", icon: Home, authRequired: false },
    { name: t("nav_scan"), href: "#scan", icon: Camera, onClick: onOpenScan, authRequired: false, isScan: true },
    { name: t("nav_dashboard"), href: "/dashboard", icon: LayoutDashboard, authRequired: true },
    { name: t("nav_inspections"), href: "/inspections", icon: ClipboardList, authRequired: true },
    { name: t("nav_violations"), href: "/violations", icon: AlertTriangle, authRequired: true, badge: "Live" },
    { name: t("nav_products"), href: "/products", icon: Package, authRequired: true },
    { name: t("nav_rules"), href: "/rules", icon: ScrollText, authRequired: true },
  ];

  const isHome = pathname === "/";

  return (
    <>
      <header
        className={clsx(
          "sticky top-0 z-40 w-full transition-all duration-300",
          isHome
            ? scrolled
              ? "bg-slate-950/75 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.37)]"
              : "bg-transparent border-b border-white/[0.06] backdrop-blur-[2px]"
            : "bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className={clsx(
              "relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-xl transition-all group-hover:scale-105 backdrop-blur-md",
              isHome
                ? "border border-emerald-400/60 bg-emerald-950/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)] group-hover:border-emerald-400"
                : "border border-forest-700/60 bg-forest-50 text-forest-750 shadow-xs group-hover:border-forest-700"
            )}>
              <Shield className={clsx("w-5 h-5 sm:w-7 sm:h-7 stroke-[1.75]", isHome ? "text-emerald-400" : "text-forest-750")} />
              <Scale className={clsx("w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 absolute center stroke-[2.2]", isHome ? "text-emerald-300" : "text-forest-850")} />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className={clsx(
                  "text-lg sm:text-xl font-black tracking-tight font-sans",
                  isHome ? "text-white drop-shadow-md" : "text-slate-900"
                )}>
                  Nirikshan<span className={isHome ? "text-emerald-400 font-black" : "text-forest-750 font-black"}>AI</span>
                </span>
              </div>
              <span className={clsx(
                "text-[9.5px] sm:text-[10.5px] font-semibold tracking-tight -mt-0.5",
                isHome ? "text-slate-200 drop-shadow-sm" : "text-slate-500"
              )}>
                {t("app_subtitle")}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0 whitespace-nowrap">
            {navLinks.map((link) => {
              const linkIsHome = link.href === "/";
              const isActive = linkIsHome ? pathname === "/" : pathname.startsWith(link.href) && link.href !== "#scan";

              // Special highlight for Scan & Check action button
              if (link.isScan) {
                return (
                  <button
                    key={link.href + link.name}
                    type="button"
                    onClick={link.onClick}
                    className={clsx(
                      "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95",
                      isHome
                        ? "bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-400/40 shadow-[0_0_15px_rgba(16,185,129,0.25)] backdrop-blur-md drop-shadow-sm"
                        : "bg-forest-800 hover:bg-forest-900 text-white shadow-sm shadow-forest-900/15"
                    )}
                  >
                    <Camera size={14} className={clsx("stroke-[2.2] shrink-0", isHome ? "text-emerald-400" : "text-forest-200")} />
                    <span className="whitespace-nowrap">{link.name}</span>
                  </button>
                );
              }

              if (link.onClick) {
                return (
                  <button
                    key={link.href + link.name}
                    type="button"
                    onClick={link.onClick}
                    className={clsx(
                      "text-xs xl:text-sm font-semibold px-3 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0",
                      isHome
                        ? "text-slate-200 hover:text-white hover:bg-white/15 drop-shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    )}
                  >
                    {link.name}
                  </button>
                );
              }

              if (link.authRequired && !user) {
                return (
                  <button
                    key={link.href + link.name}
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className={clsx(
                      "inline-flex items-center gap-1 text-xs xl:text-sm font-semibold transition-all px-3 py-1.5 rounded-full relative whitespace-nowrap shrink-0 cursor-pointer",
                      isHome
                        ? "text-slate-200 hover:text-white hover:bg-white/15 drop-shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    )}
                    title="Login required"
                  >
                    <span className="whitespace-nowrap">{link.name}</span>
                    {link.badge && (
                      <span className={clsx(
                        "text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full",
                        isHome
                          ? "bg-rose-500/30 text-rose-300 border border-rose-500/50 backdrop-blur-sm"
                          : "bg-rose-100 text-rose-700 border border-rose-200 font-bold"
                      )}>
                        {link.badge}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <Link
                  key={link.href + link.name}
                  href={link.href}
                  className={clsx(
                    "inline-flex items-center gap-1 text-xs xl:text-sm font-semibold transition-all px-3 py-1.5 rounded-full relative whitespace-nowrap shrink-0",
                    isHome
                      ? isActive
                        ? "text-emerald-300 font-bold bg-white/15 backdrop-blur-md border border-white/20 shadow-xs drop-shadow-sm"
                        : "text-slate-200 hover:text-white hover:bg-white/10 drop-shadow-sm"
                      : isActive
                        ? "text-forest-850 font-bold bg-forest-50 border border-forest-200/80 shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  <span className="whitespace-nowrap">{link.name}</span>
                  {link.badge && (
                    <span className={clsx(
                      "text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full",
                      isHome
                        ? "bg-rose-500/30 text-rose-300 border border-rose-500/50 backdrop-blur-sm"
                        : "bg-rose-100 text-rose-700 border border-rose-200 font-bold"
                    )}>
                      {link.badge}
                    </span>
                  )}
                  {isActive && isHome && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400 rounded-full shadow-[0_0_8px_#34D399]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action: Language Switcher & Login / User Profile */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {/* Multi-Lingual 3-Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className={clsx(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95",
                  isHome
                    ? "border border-white/20 bg-slate-950/40 hover:bg-slate-900/60 text-slate-100 backdrop-blur-md drop-shadow-sm"
                    : "border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700"
                )}
                title="Switch Language / भाषा / ಭಾಷೆ"
              >
                <span className="text-sm">{SUPPORTED_LANGUAGES.find((l) => l.code === language)?.flag || "🌐"}</span>
                <span className="font-semibold">
                  {SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeName || "English"}
                </span>
                <ChevronDown size={12} className={isHome ? "text-slate-300" : "text-slate-500"} />
              </button>

              {langDropdownOpen && (
                <div className={clsx(
                  "absolute right-0 mt-2 w-48 rounded-2xl shadow-2xl py-1.5 z-50 animate-fade-in border",
                  isHome
                    ? "bg-slate-900/95 backdrop-blur-2xl border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800 shadow-xl"
                )}>
                  <div className={clsx(
                    "px-3.5 py-1 text-[10px] font-extrabold uppercase border-b mb-1",
                    isHome ? "text-slate-400 border-slate-800" : "text-slate-400 border-slate-100"
                  )}>
                    Select Language / भाषा / ಭಾಷೆ
                  </div>
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLanguage(l.code);
                        setLangDropdownOpen(false);
                        toast({
                          type: "success",
                          title: "Language Changed",
                          message: `Interface set to ${l.nativeName} (${l.label})`,
                        });
                      }}
                      className={clsx(
                        "w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer",
                        language === l.code
                          ? isHome
                            ? "bg-emerald-500/20 text-emerald-300 font-bold"
                            : "bg-forest-50 text-forest-850 font-bold"
                          : isHome
                            ? "text-slate-300 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{l.flag}</span>
                        <span>{l.nativeName}</span>
                      </div>
                      <span className="text-[10px] opacity-70 font-normal">{l.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={clsx(
                    "flex items-center gap-2.5 px-3.5 py-1.5 rounded-full transition-colors text-left cursor-pointer",
                    isHome
                      ? "border border-white/20 bg-slate-950/40 hover:bg-slate-900/60 backdrop-blur-md drop-shadow-sm"
                      : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 shadow-xs"
                  )}
                >
                  <div className={clsx(
                    "w-7 h-7 rounded-full flex items-center justify-center font-black text-xs",
                    isHome ? "bg-emerald-500 text-slate-950" : "bg-forest-750 text-white"
                  )}>
                    {user.full_name?.charAt(0) || "U"}
                  </div>
                  <div className="hidden md:block">
                    <span className={clsx(
                      "text-xs font-bold block leading-tight",
                      isHome ? "text-white" : "text-slate-900"
                    )}>
                      {user.full_name}
                    </span>
                    <span className={clsx(
                      "text-[10px] uppercase font-bold tracking-wider",
                      isHome ? "text-emerald-400" : "text-forest-700"
                    )}>
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown size={14} className={isHome ? "text-slate-300" : "text-slate-500"} />
                </button>

                {userMenuOpen && (
                  <div className={clsx(
                    "absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl py-2 z-50 animate-fade-in border",
                    isHome
                      ? "bg-slate-900/95 backdrop-blur-2xl border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800 shadow-xl"
                  )}>
                    <div className={clsx(
                      "px-4 py-2 border-b mb-1",
                      isHome ? "border-slate-800" : "border-slate-100"
                    )}>
                      <p className={clsx("text-xs font-bold", isHome ? "text-white" : "text-slate-900")}>{user.full_name}</p>
                      <p className={clsx("text-[10px] font-mono", isHome ? "text-slate-400" : "text-slate-500")}>{user.email}</p>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors",
                        isHome ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400" : "text-slate-700 hover:bg-slate-50 hover:text-forest-850"
                      )}
                    >
                      <LayoutDashboard size={14} /> Dashboard Overview
                    </Link>

                    <Link
                      href="/inspections"
                      onClick={() => setUserMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors",
                        isHome ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400" : "text-slate-700 hover:bg-slate-50 hover:text-forest-850"
                      )}
                    >
                      <ClipboardList size={14} /> Inspections Ledger
                    </Link>

                    <Link
                      href="/violations"
                      onClick={() => setUserMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors",
                        isHome ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400" : "text-slate-700 hover:bg-slate-50 hover:text-forest-850"
                      )}
                    >
                      <AlertTriangle size={14} className="text-rose-500" /> Violations Monitoring
                    </Link>

                    <Link
                      href="/products"
                      onClick={() => setUserMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors",
                        isHome ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400" : "text-slate-700 hover:bg-slate-50 hover:text-forest-850"
                      )}
                    >
                      <Package size={14} /> Products Registry
                    </Link>

                    <Link
                      href="/rules"
                      onClick={() => setUserMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors",
                        isHome ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400" : "text-slate-700 hover:bg-slate-50 hover:text-forest-850"
                      )}
                    >
                      <ScrollText size={14} /> Statutory Rules
                    </Link>

                    <div className={clsx("border-t mt-1.5 pt-1.5", isHome ? "border-slate-800" : "border-slate-100")}>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className={clsx(
                          "w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-left cursor-pointer transition-colors",
                          isHome ? "text-rose-400 hover:bg-rose-950/40" : "text-rose-600 hover:bg-rose-50"
                        )}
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
                className={clsx(
                  "px-4 py-2 rounded-full font-bold text-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer",
                  isHome
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] drop-shadow-sm"
                    : "bg-forest-800 hover:bg-forest-900 text-white shadow-sm shadow-forest-900/15"
                )}
              >
                <User size={14} className="stroke-[2.5]" />
                <span>Officer Login</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={clsx(
                "p-2 rounded-full transition-all cursor-pointer",
                isHome ? "text-slate-100 hover:text-white hover:bg-white/15 backdrop-blur-sm" : "text-slate-700 hover:bg-slate-100"
              )}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className={clsx(
            "lg:hidden border-t px-4 py-4 space-y-1.5 shadow-2xl animate-fade-in max-h-[85vh] overflow-y-auto",
            isHome
              ? "border-white/10 bg-slate-950/90 backdrop-blur-2xl text-white"
              : "border-slate-200 bg-white text-slate-800 shadow-xl"
          )}>
            {/* Officer Profile Card if Logged In */}
            {user && (
              <div className={clsx(
                "mb-3 p-3 rounded-2xl flex items-center justify-between border",
                isHome ? "bg-slate-900/90 border-slate-700" : "bg-forest-50/80 border-forest-200/80"
              )}>
                <div className="flex items-center gap-2.5">
                  <div className={clsx(
                    "h-9 w-9 rounded-xl flex items-center justify-center font-black text-xs shadow-sm",
                    isHome ? "bg-emerald-500 text-slate-950" : "bg-forest-750 text-white"
                  )}>
                    {user.full_name?.charAt(0)?.toUpperCase() || "O"}
                  </div>
                  <div>
                    <p className={clsx("text-xs font-black line-clamp-1", isHome ? "text-white" : "text-slate-900")}>{user.full_name}</p>
                    <span className={clsx(
                      "text-[9.5px] uppercase font-extrabold px-1.5 py-0.5 rounded border",
                      isHome ? "text-emerald-400 bg-emerald-950/80 border-emerald-800/60" : "text-forest-700 bg-forest-100 border-forest-200"
                    )}>
                      {user.role}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className={clsx(
                    "p-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border",
                    isHome ? "text-rose-400 hover:bg-rose-950/40 border-rose-500/40" : "text-rose-600 hover:bg-rose-50 border-rose-200"
                  )}
                  title="Sign Out"
                >
                  <LogOut size={13} />
                  <span>Exit</span>
                </button>
              </div>
            )}

            {navLinks.map((link) => {
              const Icon = link.icon || Shield;
              const linkIsHome = link.href === "/";
              const isActive = linkIsHome ? pathname === "/" : pathname.startsWith(link.href) && link.href !== "#scan";

              if (link.isScan) {
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.onClick?.();
                    }}
                    className={clsx(
                      "w-full text-left px-3.5 py-3 text-sm font-black rounded-xl flex items-center justify-between shadow-md active:scale-[0.98] transition-all cursor-pointer",
                      isHome
                        ? "text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/20"
                        : "text-white bg-forest-800 hover:bg-forest-900 shadow-forest-900/20"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Camera size={18} className={isHome ? "text-slate-950" : "text-forest-200"} />
                      <span>{link.name}</span>
                    </div>
                    <span className={clsx(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                      isHome ? "bg-slate-950/20 text-slate-950" : "bg-white/20 text-white"
                    )}>
                      Instant
                    </span>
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
                    className={clsx(
                      "w-full text-left px-3.5 py-2.5 min-h-[44px] text-sm font-semibold rounded-xl flex items-center gap-2.5 active:scale-[0.98] transition-all cursor-pointer",
                      isHome ? "text-slate-300 hover:bg-white/10 hover:text-white" : "text-slate-700 hover:bg-slate-50 hover:text-forest-800"
                    )}
                  >
                    <Icon size={16} className="text-slate-400" />
                    <span>{link.name}</span>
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
                    className={clsx(
                      "w-full text-left px-3.5 py-2.5 min-h-[44px] text-sm font-semibold rounded-xl flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer",
                      isHome ? "text-slate-300 hover:bg-white/10 hover:text-white" : "text-slate-700 hover:bg-slate-50 hover:text-forest-800"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={16} className="text-slate-400" />
                      <span>{link.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">Requires Login</span>
                  </button>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={clsx(
                    "flex items-center justify-between px-3.5 py-2.5 min-h-[44px] text-sm font-semibold rounded-xl active:scale-[0.98] transition-all",
                    isHome
                      ? isActive
                        ? "bg-white/15 text-emerald-300 font-bold border border-emerald-500/40"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                      : isActive
                        ? "bg-forest-50 text-forest-850 font-bold border border-forest-200/80"
                        : "text-slate-700 hover:bg-forest-50 hover:text-forest-800"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={clsx(isActive ? (isHome ? "text-emerald-400" : "text-forest-750") : "text-slate-400")} />
                    <span>{link.name}</span>
                  </div>
                  {link.badge && (
                    <span className={clsx(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded-full border",
                      isHome
                        ? "bg-rose-500/25 text-rose-300 border-rose-500/40"
                        : "bg-rose-100 text-rose-700 border-rose-200"
                    )}>
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {!user && (
              <div className={clsx("pt-3 border-t", isHome ? "border-white/10" : "border-slate-100")}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginModalOpen(true);
                  }}
                  className={clsx(
                    "w-full text-center py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer",
                    isHome
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-forest-800 hover:bg-forest-900 text-white"
                  )}
                >
                  <User size={15} />
                  <span>Officer Login / Sign In</span>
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
