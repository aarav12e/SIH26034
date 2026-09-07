/**
 * NirikshanAI — European Nutri-Score & Food Health Guide
 *
 * Comprehensive public education screen explaining:
 * - European 5-Tier Nutri-Score system (Grades A to E)
 * - How food healthiness is scientifically computed
 * - Nutrition facts interpretation (Energy, Sugars, Saturated Fats, Sodium, Fiber, Protein)
 * - Statutory consumer rights under Legal Metrology & Food Safety laws
 */
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { Icon } from "../components/Icon";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = {
  navigation: any;
};

const NUTRI_GRADES = [
  {
    grade: "A",
    title: "Very Good Nutritional Quality",
    color: "#15803D", // Dark Green
    bgColor: "#DCFCE7",
    borderColor: "#86EFAC",
    description: "High dietary fiber, plant proteins, vegetables & unrefined grains. Minimal or zero added sugar/salt.",
    examples: "Rolled oats, whole pulses, lentils, fresh fruit purees, plain milk.",
  },
  {
    grade: "B",
    title: "Good Nutritional Quality",
    color: "#65A30D", // Light Green
    bgColor: "#ECFCCB",
    borderColor: "#BEF264",
    description: "Wholesome food with favorable nutritional balance. Suitable for frequent everyday consumption.",
    examples: "Whole wheat bread, unflavoured curd/yogurt, low-sodium canned beans.",
  },
  {
    grade: "C",
    title: "Balanced / Moderate Quality",
    color: "#CA8A04", // Yellow
    bgColor: "#FEF9C3",
    borderColor: "#FDE047",
    description: "Balanced nutritional profile. Contains moderate fats, natural sugars, or starches.",
    examples: "Plain biscuits, 100% fruit juices, durum wheat pasta, mild cheeses.",
  },
  {
    grade: "D",
    title: "Consume in Moderation",
    color: "#EA580C", // Orange
    bgColor: "#FFEDD5",
    borderColor: "#FDBA74",
    description: "Elevated saturated fats, sugars, or sodium. Should be consumed in controlled portions.",
    examples: "Cold-pressed cooking oils, chocolate spreads, butter, sweetened bakery items.",
  },
  {
    grade: "E",
    title: "Unhealthy / Ultra-Processed",
    color: "#DC2626", // Red
    bgColor: "#FEE2E2",
    borderColor: "#FCA5A5",
    description: "Excessive saturated fat, high added sugars, and high sodium. Linked to metabolic health risks.",
    examples: "Deep-fried potato chips, sugary sodas, candy confectionery, heavily salted snacks.",
  },
];

const METRIC_TIPS = [
  {
    title: "Added Sugars",
    sub: "WHO recommends < 25g/day. High sugar causes insulin spikes and obesity.",
    icon: "warning",
    color: "#EA580C",
  },
  {
    title: "Saturated Fats",
    sub: "Limit to < 10% total calories. Excess saturated fat elevates LDL cholesterol.",
    icon: "alert-circle",
    color: "#DC2626",
  },
  {
    title: "Sodium (Salt)",
    sub: "Keep below 2,000 mg/day (5g salt). High sodium triggers hypertension.",
    icon: "pulse",
    color: "#E11D48",
  },
  {
    title: "Dietary Fiber",
    sub: "Aim for > 30g/day. Slows digestion, supports gut microbiome & heart health.",
    icon: "leaf",
    color: "#16A34A",
  },
];

export default function HealthGuideScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <View style={styles.govBadge}>
            <Icon name="shield-checkmark" size={11} color={Colors.accent} />
            <Text style={styles.govBadgeText}>EUROPEAN NUTRI-SCORE STANDARD</Text>
          </View>
        </View>
        <Text style={styles.title}>Food Health & Nutrition Guide</Text>
        <Text style={styles.subtitle}>
          Understand product health grades (A to E) and make informed, nutritious choices for your family.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Quick CTA Banner */}
        <View style={styles.ctaBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaBannerTitle}>Scan Any Food Pouch</Text>
            <Text style={styles.ctaBannerSub}>
              Use our AI camera scanner to instantly grade foods A to E and audit statutory labels.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.scanNowBtn}
            onPress={() => navigation.navigate("ScanCheck")}
            activeOpacity={0.88}
          >
            <Icon name="camera" size={16} color="#FFF" />
            <Text style={styles.scanNowBtnText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* 5-Tier Grade Breakdown */}
        <Text style={styles.sectionHeader}>THE 5-TIER NUTRI-SCORE SYSTEM</Text>

        {NUTRI_GRADES.map((item) => (
          <View
            key={item.grade}
            style={[
              styles.gradeCard,
              { backgroundColor: item.bgColor, borderColor: item.borderColor },
            ]}
          >
            <View style={styles.gradeHeader}>
              <View style={[styles.gradePill, { backgroundColor: item.color }]}>
                <Text style={styles.gradeLetter}>{item.grade}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.gradeTitle, { color: item.color }]}>{item.title}</Text>
                <Text style={styles.gradeDesc}>{item.description}</Text>
              </View>
            </View>
            <View style={styles.exampleRow}>
              <Text style={styles.exampleLabel}>Examples: </Text>
              <Text style={styles.exampleText}>{item.examples}</Text>
            </View>
          </View>
        ))}

        {/* Nutritional Markers */}
        <Text style={[styles.sectionHeader, { marginTop: Spacing.xl }]}>
          KEY NUTRITION METRICS TO WATCH
        </Text>

        <View style={styles.metricsGrid}>
          {METRIC_TIPS.map((tip, idx) => (
            <View key={idx} style={styles.metricCard}>
              <View style={styles.metricTop}>
                <Icon name={tip.icon} size={16} color={tip.color} />
                <Text style={[styles.metricTitle, { color: tip.color }]}>{tip.title}</Text>
              </View>
              <Text style={styles.metricSub}>{tip.sub}</Text>
            </View>
          ))}
        </View>

        {/* Statutory Consumer Rights */}
        <View style={styles.rightsCard}>
          <View style={styles.rightsHeader}>
            <Icon name="bookmark" size={16} color={Colors.accent} />
            <Text style={styles.rightsTitle}>Your Statutory Consumer Rights</Text>
          </View>
          <Text style={styles.rightsText}>
            Under the Legal Metrology Act, 2009 and Packaged Commodities Rules, 2011:
          </Text>
          <View style={styles.rightsList}>
            <Text style={styles.rightsItem}>• Right to exact net weight/measure with zero short-filling.</Text>
            <Text style={styles.rightsItem}>• Mandatory Unit Sale Price (USP) per gram/ml on all packages.</Text>
            <Text style={styles.rightsItem}>• Legible manufacturing date, packer address, and customer care helpline.</Text>
            <Text style={styles.rightsItem}>• Right to file an official grievance when packaging misleads.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  badgeRow: {
    flexDirection: "row",
    marginBottom: Spacing.xs,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.accentSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  govBadgeText: {
    color: Colors.accent,
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    letterSpacing: -0.5,
    marginTop: 4,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 3,
    lineHeight: 18,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  ctaBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  ctaBannerTitle: {
    color: Colors.accent,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  ctaBannerSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  scanNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  scanNowBtnText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  gradeCard: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  gradeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  gradePill: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  gradeLetter: {
    color: "#FFF",
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  gradeTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  gradeDesc: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  exampleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  exampleLabel: {
    fontSize: 10,
    fontWeight: Typography.bold,
    color: Colors.textSecondary,
  },
  exampleText: {
    fontSize: 10,
    color: Colors.textPrimary,
    flex: 1,
  },
  metricsGrid: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  metricCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  metricTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  metricSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 18,
  },
  rightsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  rightsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.sm,
  },
  rightsTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  rightsText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: Spacing.sm,
  },
  rightsList: {
    gap: 6,
  },
  rightsItem: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    lineHeight: 18,
  },
});
