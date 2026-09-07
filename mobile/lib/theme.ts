/**
 * NirikshanAI — Mobile Design System & Executive Theme Tokens
 *
 * Professional GovTech & Regulatory Compliance Light Theme:
 * - Slate-50 clean canvas with pure white elevated surfaces (synced with web format)
 * - Crisp high-contrast slate typography (Slate-900 / Slate-600 / Slate-400)
 * - Deep Sapphire brand authority accents (Blue-600 / Blue-500)
 * - High-visibility statutory compliance tokens (Emerald, Crimson, Amber, Slate)
 */

export const Colors = {
  // --- Background Surfaces ---
  bg: "#F8FAFC",              // Slate-50 canvas (matches web bg-slate-50)
  bgCard: "#FFFFFF",          // Pure white card
  bgElevated: "#FFFFFF",      // Elevated dialogs & floating bars
  bgMuted: "#F1F5F9",         // Slate-100 inputs, inactive chips
  bgGlass: "rgba(255, 255, 255, 0.94)",

  // --- Brand / Regulatory Accent ---
  accent: "#2563EB",          // High-authority Sapphire Blue (Blue-600)
  accentLight: "#3B82F6",     // Blue-500 for active states & highlights
  accentGlow: "rgba(37, 99, 235, 0.15)",
  accentSubtle: "rgba(37, 99, 235, 0.08)",

  // --- Shutter / Camera Controls ---
  shutterOuter: "#FFFFFF",
  shutterInner: "#2563EB",
  shutterGlow: "rgba(37, 99, 235, 0.35)",

  // --- Gradients ---
  gradientStart: "#FFFFFF",
  gradientMid: "#F8FAFC",
  gradientEnd: "#F1F5F9",
  brandGradient1: "#1E40AF",
  brandGradient2: "#2563EB",

  // --- Dashboard card gradients (start → end) ---
  gradientTotal: ["#FFFFFF", "#F8FAFC"] as string[],
  gradientCompliant: ["#ECFDF5", "#FFFFFF"] as string[],
  gradientViolation: ["#FEF2F2", "#FFFFFF"] as string[],
  gradientPending: ["#FFFBEB", "#FFFFFF"] as string[],

  // --- Typography Colors ---
  textPrimary: "#0F172A",     // Slate-900 high-emphasis titles & numbers
  textSecondary: "#475569",   // Slate-600 body labels & metadata
  textMuted: "#94A3B8",       // Slate-400 captions & disabled text
  textOnAccent: "#FFFFFF",
  textOnDark: "#FFFFFF",

  // --- Regulatory Compliance Palettes (Crisp on light surfaces) ---
  compliant: "#059669",       // Emerald-600 Statutory Compliant
  compliantBg: "#ECFDF5",     // Emerald-50 background
  compliantBorder: "#A7F3D0", // Emerald-200 border

  nonCompliant: "#DC2626",    // Red-600 Statutory Non-Compliant
  nonCompliantBg: "#FEF2F2",  // Red-50 background
  nonCompliantBorder: "#FECACA", // Red-200 border

  partialCompliant: "#D97706",// Amber-600 Warning / Partial
  partialCompliantBg: "#FFFBEB", // Amber-50 background
  partialCompliantBorder: "#FDE68A", // Amber-200 border

  inconclusive: "#64748B",    // Slate-500 Manual Review / Inconclusive
  inconclusiveBg: "#F1F5F9",  // Slate-100 background
  inconclusiveBorder: "#CBD5E1", // Slate-300 border

  // --- Severity ---
  severityCritical: "#DC2626",
  severityHigh: "#D97706",
  severityMedium: "#2563EB",
  severityLow: "#64748B",

  // --- Borders & Separators ---
  border: "#E2E8F0",          // Slate-200 primary border
  borderLight: "#F1F5F9",     // Slate-100 subtle divider
  borderStrong: "#CBD5E1",    // Slate-300 prominent border
  borderFocus: "#2563EB",

  // --- Navigation ---
  navBg: "#FFFFFF",
  navBorder: "#E2E8F0",
  navActive: "#2563EB",
  navInactive: "#64748B",
};

export const Typography = {
  // Sizes
  xxs: 10,
  xs: 11,
  sm: 13,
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

  // Line Heights
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.65,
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
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const Shadow = {
  card: {
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  glowAccent: {
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  glowCompliant: {
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  glowViolation: {
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  shutter: {
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Animation = {
  fast: 180,
  normal: 280,
  slow: 420,
  spring: { tension: 60, friction: 9 },
};

export const OutcomeConfig: Record<string, { color: string; bg: string; border: string; label: string; icon: string }> = {
  compliant: {
    color: Colors.compliant,
    bg: Colors.compliantBg,
    border: Colors.compliantBorder,
    label: "Compliant",
    icon: "checkmark-circle",
  },
  non_compliant: {
    color: Colors.nonCompliant,
    bg: Colors.nonCompliantBg,
    border: Colors.nonCompliantBorder,
    label: "Non-Compliant",
    icon: "close-circle",
  },
  partially_compliant: {
    color: Colors.partialCompliant,
    bg: Colors.partialCompliantBg,
    border: Colors.partialCompliantBorder,
    label: "Partial",
    icon: "alert-circle",
  },
  inconclusive: {
    color: Colors.inconclusive,
    bg: Colors.inconclusiveBg,
    border: Colors.inconclusiveBorder,
    label: "Inconclusive",
    icon: "help-circle",
  },
};

export const SeverityConfig: Record<string, { color: string; label: string }> = {
  critical: { color: Colors.severityCritical, label: "Critical" },
  high: { color: Colors.severityHigh, label: "High" },
  medium: { color: Colors.severityMedium, label: "Medium" },
  low: { color: Colors.severityLow, label: "Low" },
};
