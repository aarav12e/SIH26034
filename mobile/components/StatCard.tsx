/**
 * StatCard — Reusable metric card for dashboard overview
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Icon } from "./Icon";
import { Colors, Typography, Radius, Spacing } from "../lib/theme";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: string;
  iconColor: string;
  iconBg: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  border?: string;
}

export function StatCard({ label, value, icon, iconColor, iconBg, trend, trendLabel, border }: StatCardProps) {
  const trendColor =
    trend === "up" ? Colors.compliant : trend === "down" ? Colors.nonCompliant : Colors.textMuted;
  const trendIcon = trend === "up" ? "trending-up" : trend === "down" ? "trending-down" : "remove";

  return (
    <View style={[styles.card, border ? { borderColor: border, borderWidth: 1 } : null]}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[styles.value, { color: iconColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {trend && trendLabel ? (
        <View style={styles.trendRow}>
          <Icon name={trendIcon} size={11} color={trendColor} />
          <Text style={[styles.trendLabel, { color: trendColor }]}>{trendLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconWrap: {
    width: 38, height: 38, borderRadius: Radius.md,
    alignItems: "center", justifyContent: "center", marginBottom: Spacing.sm,
  },
  value: { fontSize: Typography.xxl, fontWeight: Typography.extrabold, lineHeight: 28 },
  label: {
    color: Colors.textMuted, fontSize: Typography.xxs, fontWeight: Typography.semibold,
    textTransform: "uppercase", letterSpacing: 0.5, marginTop: 2, textAlign: "center",
  },
  trendRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 4 },
  trendLabel: { fontSize: Typography.xxs, fontWeight: Typography.semibold },
});
