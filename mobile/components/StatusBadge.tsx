/**
 * StatusBadge — DaisyUI `badge` equivalent for React Native.
 * Renders colour-coded outcome/status pills.
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Typography, Radius, Spacing } from "../lib/theme";

const STATUS_MAP: Record<string, { color: string; bg: string; label: string }> = {
  // Inspection outcomes
  compliant:           { color: Colors.compliant,       bg: Colors.compliantBg,       label: "Compliant" },
  non_compliant:       { color: Colors.nonCompliant,    bg: Colors.nonCompliantBg,    label: "Non-Compliant" },
  partially_compliant: { color: Colors.partialCompliant,bg: Colors.partialCompliantBg,label: "Partial" },
  inconclusive:        { color: Colors.inconclusive,    bg: Colors.inconclusiveBg,    label: "Inconclusive" },
  // Inspection statuses
  draft:               { color: Colors.textSecondary,   bg: Colors.bgMuted,           label: "Draft" },
  in_progress:         { color: Colors.accentLight,     bg: Colors.accentGlow,        label: "In Progress" },
  submitted:           { color: Colors.partialCompliant,bg: Colors.partialCompliantBg,label: "Submitted" },
  finalized:           { color: Colors.compliant,       bg: Colors.compliantBg,       label: "Finalized" },
  // Review statuses
  auto_verified:       { color: Colors.compliant,       bg: Colors.compliantBg,       label: "Auto-verified" },
  requires_review:     { color: Colors.partialCompliant,bg: Colors.partialCompliantBg,label: "Needs Review" },
  reviewed_confirmed:  { color: Colors.compliant,       bg: Colors.compliantBg,       label: "Confirmed" },
  reviewed_corrected:  { color: Colors.accentLight,     bg: Colors.accentGlow,        label: "Corrected" },
  // Rule outcomes
  pass:                { color: Colors.compliant,       bg: Colors.compliantBg,       label: "Pass" },
  fail:                { color: Colors.nonCompliant,    bg: Colors.nonCompliantBg,    label: "Fail" },
};

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const key = status?.toLowerCase().replace(/ /g, "_") ?? "inconclusive";
  const config = STATUS_MAP[key] ?? { color: Colors.inconclusive, bg: Colors.inconclusiveBg, label: status };

  const sizeStyles = {
    sm: { paddingHorizontal: 8, paddingVertical: 3, fontSize: Typography.xs },
    md: { paddingHorizontal: 10, paddingVertical: 4, fontSize: Typography.sm },
    lg: { paddingHorizontal: 14, paddingVertical: 6, fontSize: Typography.base },
  };

  const s = sizeStyles[size];
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          paddingHorizontal: s.paddingHorizontal,
          paddingVertical: s.paddingVertical,
          borderColor: config.color + "40",
        },
      ]}
    >
      <Text style={[styles.text, { color: config.color, fontSize: s.fontSize }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: Typography.semibold,
    letterSpacing: 0.3,
  },
});
