/**
 * StatusBadge — Compliance status badge with Icon
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Icon } from "./Icon";
import { Colors, Typography, Radius } from "../lib/theme";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const CONFIG: Record<string, { color: string; bg: string; border: string; label: string; icon: string }> = {
  compliant: {
    color: Colors.compliant, bg: Colors.compliantBg, border: Colors.compliantBorder,
    label: "Compliant", icon: "checkmark-circle",
  },
  non_compliant: {
    color: Colors.nonCompliant, bg: Colors.nonCompliantBg, border: Colors.nonCompliantBorder,
    label: "Violation", icon: "close-circle",
  },
  partially_compliant: {
    color: Colors.partialCompliant, bg: Colors.partialCompliantBg, border: Colors.partialCompliantBorder,
    label: "Partial", icon: "alert-circle",
  },
  inconclusive: {
    color: Colors.inconclusive, bg: Colors.inconclusiveBg, border: Colors.inconclusiveBorder,
    label: "Inconclusive", icon: "help-circle",
  },
  draft: {
    color: Colors.textMuted, bg: Colors.bgMuted, border: Colors.border,
    label: "Draft", icon: "document-outline",
  },
  pending: {
    color: Colors.partialCompliant, bg: Colors.partialCompliantBg, border: Colors.partialCompliantBorder,
    label: "Pending", icon: "time",
  },
  finalized: {
    color: Colors.compliant, bg: Colors.compliantBg, border: Colors.compliantBorder,
    label: "Finalized", icon: "shield-checkmark",
  },
};

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const cfg = CONFIG[status] ?? {
    color: Colors.inconclusive, bg: Colors.inconclusiveBg, border: Colors.inconclusiveBorder,
    label: status, icon: "ellipse-outline",
  };
  const iconSize = size === "sm" ? 11 : 13;
  const fontSize = size === "sm" ? Typography.xxs : Typography.xs;

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <Icon name={cfg.icon} size={iconSize} color={cfg.color} />
      <Text style={[styles.label, { color: cfg.color, fontSize }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: Radius.full, borderWidth: 1,
  },
  label: { fontWeight: Typography.bold, letterSpacing: 0.2 },
});
