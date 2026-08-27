/**
 * NirikshanAI — Mobile Design System Tokens
 *
 * Premium government-tech aesthetic:
 * - Deep navy background (authority, trust)
 * - Electric blue accent (action, AI)
 * - Clean whites and steel greys for data
 * - Status colors: green/red/amber/steel
 * - Typography: system Inter equivalent
 */

export const Colors = {
  // --- Backgrounds ---
  bg: "#0B1120",           // deepest background
  bgCard: "#111827",       // card surface
  bgElevated: "#1A2235",   // elevated surface / modals
  bgMuted: "#1E2A3A",      // subtle dividers, input bg

  // --- Accent / Brand ---
  accent: "#3B82F6",       // electric blue — primary CTA
  accentLight: "#60A5FA",  // lighter blue for secondary
  accentGlow: "rgba(59,130,246,0.18)", // glow behind accent elements

  // --- Gradients ---
  gradientStart: "#0B1120",
  gradientMid: "#0F1A2E",
  gradientEnd: "#111827",
  accentGradient1: "#2563EB",
  accentGradient2: "#7C3AED",

  // --- Text ---
  textPrimary: "#F0F6FF",    // headings
  textSecondary: "#94A3B8",  // labels, subtitles
  textMuted: "#4B5563",      // placeholders, disabled
  textOnAccent: "#FFFFFF",

  // --- Status ---
  compliant: "#10B981",      // green
  compliantBg: "rgba(16,185,129,0.12)",
  nonCompliant: "#EF4444",   // red
  nonCompliantBg: "rgba(239,68,68,0.12)",
  partialCompliant: "#F59E0B", // amber
  partialCompliantBg: "rgba(245,158,11,0.12)",
  inconclusive: "#64748B",   // steel
  inconclusiveBg: "rgba(100,116,139,0.12)",

  // --- Borders ---
  border: "#1E293B",
  borderFocus: "#3B82F6",
  borderStrong: "#334155",

  // --- Nav Bar ---
  navBg: "#0D1527",
  navBorder: "#1E293B",
  navActive: "#3B82F6",
  navInactive: "#4B5563",
};

export const Typography = {
  // Sizes
  xs: 11,
  sm: 12,
  base: 14,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,

  // Weights
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,

  // Line heights
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  full: 9999,
};

export const Shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  accent: {
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const OutcomeConfig: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  compliant: { color: Colors.compliant, bg: Colors.compliantBg, label: "Compliant", icon: "✓" },
  non_compliant: { color: Colors.nonCompliant, bg: Colors.nonCompliantBg, label: "Non-Compliant", icon: "✗" },
  partially_compliant: { color: Colors.partialCompliant, bg: Colors.partialCompliantBg, label: "Partial", icon: "~" },
  inconclusive: { color: Colors.inconclusive, bg: Colors.inconclusiveBg, label: "Inconclusive", icon: "?" },
};
