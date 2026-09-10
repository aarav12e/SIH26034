"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScanModal from "./ScanModal";
import { UserOut } from "@/lib/api";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserOut | null>(null);
  const [checked, setChecked] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("lm_token");
    const userJson = localStorage.getItem("lm_user");
    if (!token) {
      router.replace("/");
      return;
    }
    if (userJson) {
      try {
        setUser(JSON.parse(userJson));
      } catch {
        setUser(null);
      }
    }
    setChecked(true);
  }, [router]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm font-medium">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-forest-700 border-t-transparent rounded-full animate-spin" />
          <span>Loading NirikshanAI Console…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-forest-100 selection:text-forest-900">
      {/* Unified Public Website Top Navbar */}
      <Navbar onOpenScan={() => setScanModalOpen(true)} />

      {/* Main Page Body in Clean Public Layout */}
      <main key={pathname} className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 page-enter">
        {children}
      </main>

      {/* Reusable Public Footer */}
      <Footer />

      {/* Camera Scan Modal accessible on all console views */}
      <ScanModal
        isOpen={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
        defaultTab="camera"
      />
    </div>
  );
}
