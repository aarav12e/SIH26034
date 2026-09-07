import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "NirikshanAI — Legal Metrology Compliance System",
  description: "NirikshanAI — AI-Assisted Legal Metrology Inspection & Statutory Compliance Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 font-sans antialiased selection:bg-forest-100 selection:text-forest-900 min-h-screen">
        <Providers>
          <PageTransition>{children}</PageTransition>
        </Providers>
      </body>
    </html>
  );
}


