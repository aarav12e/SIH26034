/**
 * NirikshanAI — Mobile Design System & Executive Theme Tokens
 *
 * Professional GovTech & Regulatory Compliance Aesthetic:
 * - Slate Onyx base with deep sapphire accents
 * - Crisp contrast typography with strict hierarchy
 * - Subtle glassmorphism and fine-line border geometry
 * - Clear compliance status tokens (Emerald, Ruby, Amber, Slate)
 */

export const Colors = {
  // --- Background Surfaces ---
  bg: "#080C14",              // Deep Onyx canvas
  bgCard: "#0F172A",          // Primary card background
  bgElevated: "#152036",      // Elevated dialogs & floating bars
  bgMuted: "#1E293B",         // Input surfaces, inactive pills
  bgGlass: "rgba(15, 23, 42, 0.88)",

  // --- Brand / Regulatory Accent ---
  accent: "#2563EB",          // High-authority Sapphire Blue
  accentLight: "#38BDF8",     // Cyan tint for highlights & focus
  accentGlow: "rgba(37, 99, 235, 0.25)",
  accentSubtle: "rgba(37, 99, 235, 0.12)",

  // --- Shutter / Camera Controls ---
  shutterOuter: "#FFFFFF",
  shutterInner: "#2563EB",
  shutterGlow: "rgba(56, 189, 248, 0.35)",

  // --- Gradients ---
  gradientStart: "#080C14",
  gradientMid: "#0D1527",
  gradientEnd: "#111C33",
  brandGradient1: "#1E40AF",
  brandGradient2: "#3B82F6",

  // --- Typography Colors ---
  textPrimary: "#F8FAFC",     // High-emphasis titles & numbers
  textSecondary: "#94A3B8",   // Body labels & metadata
  textMuted: "#64748B",       // Placeholders, captions, disabled
  textOnAccent: "#FFFFFF",
  textOnDark: "#FFFFFF",

  // --- Regulatory Compliance Palettes ---
  compliant: "#10B981",       // Statutory Compliant Emerald
  compliantBg: "rgba(16, 185, 129, 0.12)",
  compliantBorder: "rgba(16, 185, 129, 0.35)",

  nonCompliant: "#F43F5E",    // Statutory Non-Compliant Crimson
  nonCompliantBg: "rgba(244, 63, 94, 0.12)",
  nonCompliantBorder: "rgba(244, 63, 94, 0.35)",

  partialCompliant: "#F59E0B",// Statutory Partial / Warning Amber
  partialCompliantBg: "rgba(245, 158, 11, 0.12)",
  partialCompliantBorder: "rgba(245, 158, 11, 0.35)",

  inconclusive: "#94A3B8",    // Manual Review / Inconclusive Slate
  inconclusiveBg: "rgba(148, 163, 184, 0.12)",
  inconclusiveBorder: "rgba(148, 163, 184, 0.35)",

  // --- Borders & Separators ---
  border: "#1E293B",
  borderLight: "#334155",
  borderStrong: "#334155",
  borderFocus: "#38BDF8",

  // --- Navigation ---
  navBg: "#0B1120",
  navBorder: "#1E293B",
  navActive: "#38BDF8",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  glowAccent: {
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  shutter: {
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const OutcomeConfig: Record<string, { color: string; bg: string; border: string; label: string; icon: string }> = {
  compliant: {
    color: Colors.compliant,
    bg: Colors.compliantBg,
    border: Colors.compliantBorder,
    label: "Compliant",
    icon: "✓",
  },
  non_compliant: {
    color: Colors.nonCompliant,
    bg: Colors.nonCompliantBg,
    border: Colors.nonCompliantBorder,
    label: "Non-Compliant",
    icon: "✕",
  },
  partially_compliant: {
    color: Colors.partialCompliant,
    bg: Colors.partialCompliantBg,
    border: Colors.partialCompliantBorder,
    label: "Partial",
    icon: "!",
  },
  inconclusive: {
    color: Colors.inconclusive,
    bg: Colors.inconclusiveBg,
    border: Colors.inconclusiveBorder,
    label: "Inconclusive",
    icon: "?",
  },
};
