/**
 * NirikshanAI — Inspector Dashboard Overview Screen
 *
 * Rich executive command center:
 * - Greeting with officer name & time-of-day
 * - 4 live compliance metric stat cards
 * - Compliance progress bar
 * - Recent inspections feed (last 5)
 * - Quick action launchers
 */
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  Animated,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../components/Icon";
import * as SecureStore from "expo-secure-store";
import { RootStackParamList, MainTabParamList } from "../App";
import { getDashboardStats, listInspections, DashboardStats, InspectionOut } from "../lib/api";
import { StatCard } from "../components/StatCard";
import { SectionHeader } from "../components/SectionHeader";
import { StatusBadge } from "../components/StatusBadge";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "Dashboard">,
  NativeStackScreenProps<RootStackParamList>
>;

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  } catch {
    return iso;
  }
}

export default function DashboardScreen({ navigation }: Props) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<InspectionOut[]>([]);
  const [officerName, setOfficerName] = useState("Officer");
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [s, all, raw] = await Promise.all([
        getDashboardStats(isRefresh),
        listInspections(undefined, isRefresh),
        SecureStore.getItemAsync("lm_user"),
      ]);
      setStats(s);
      setRecent(all.slice(0, 5));
      if (raw) {
        const u = JSON.parse(raw);
        setOfficerName(u.full_name?.split(" ")[0] || "Officer");
      }
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
    } catch {
      // retain last data
    } finally {
      setRefreshing(false);
    }
  }, [fadeAnim]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const complianceRate = stats && stats.total_inspections > 0
    ? Math.round((stats.compliant / stats.total_inspections) * 100)
    : 0;

  const barWidth = `${complianceRate}%` as any;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
      >
        {/* ── Hero Header ─────────────────────────────────────── */}
        <View style={styles.hero}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroGreeting}>{getGreeting()},</Text>
              <Text style={styles.heroName}>{officerName} 👋</Text>
            </View>
            <View style={styles.heroBadge}>
              <Icon name="shield-checkmark" size={14} color={Colors.accent} />
              <Text style={styles.heroBadgeText}>ACTIVE</Text>
            </View>
          </View>
          <Text style={styles.heroSub}>Department of Consumer Affairs — Legal Metrology Division</Text>
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          {/* ── Stat Cards ─────────────────────────────────────── */}
          <View style={styles.section}>
            <SectionHeader title="Compliance Overview" subtitle="All inspections in the system" />
            <View style={styles.statsRow}>
              <StatCard
                label="Total"
                value={stats?.total_inspections ?? "—"}
                icon="clipboard"
                iconColor={Colors.accent}
                iconBg={Colors.accentSubtle}
              />
              <StatCard
                label="Compliant"
                value={stats?.compliant ?? "—"}
                icon="checkmark-circle"
                iconColor={Colors.compliant}
                iconBg={Colors.compliantBg}
                border={Colors.compliantBorder}
              />
            </View>
            <View style={[styles.statsRow, { marginTop: 8 }]}>
              <StatCard
                label="Violations"
                value={stats?.non_compliant ?? "—"}
                icon="close-circle"
                iconColor={Colors.nonCompliant}
                iconBg={Colors.nonCompliantBg}
                border={Colors.nonCompliantBorder}
              />
              <StatCard
                label="Pending"
                value={stats?.pending_review ?? "—"}
                icon="time"
                iconColor={Colors.partialCompliant}
                iconBg={Colors.partialCompliantBg}
                border={Colors.partialCompliantBorder}
              />
            </View>
          </View>

          {/* ── Compliance Rate Bar ─────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.rateCard}>
              <View style={styles.rateHeader}>
                <Text style={styles.rateTitle}>Compliance Rate</Text>
                <Text style={[styles.rateValue, { color: complianceRate >= 70 ? Colors.compliant : Colors.nonCompliant }]}>
                  {complianceRate}%
                </Text>
              </View>
              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: barWidth,
                      backgroundColor: complianceRate >= 70 ? Colors.compliant : complianceRate >= 40 ? Colors.partialCompliant : Colors.nonCompliant,
                    },
                  ]}
                />
              </View>
              <View style={styles.rateFooter}>
                <Text style={styles.rateFooterText}>
                  {stats?.compliant ?? 0} compliant out of {stats?.total_inspections ?? 0} total
                </Text>
              </View>
            </View>
          </View>

          {/* ── Quick Actions ───────────────────────────────────── */}
          <View style={styles.section}>
            <SectionHeader title="Quick Actions" />
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: Colors.accent }]}
                onPress={() => navigation.navigate("NewInspection" as any)}
                activeOpacity={0.8}
              >
                <Icon name="camera" size={22} color={Colors.accent} />
                <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Scan &{"\n"}Check</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: Colors.nonCompliantBorder }]}
                onPress={() => navigation.navigate("Violations" as any)}
                activeOpacity={0.8}
              >
                <Icon name="warning" size={22} color={Colors.nonCompliant} />
                <Text style={[styles.actionBtnText, { color: Colors.nonCompliant }]}>View{"\n"}Violations</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: Colors.compliantBorder }]}
                onPress={() => navigation.navigate("Products" as any)}
                activeOpacity={0.8}
              >
                <Icon name="cube" size={22} color={Colors.compliant} />
                <Text style={[styles.actionBtnText, { color: Colors.compliant }]}>Products{"\n"}Registry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: Colors.partialCompliantBorder }]}
                onPress={() => navigation.navigate("Rules" as any)}
                activeOpacity={0.8}
              >
                <Icon name="book" size={22} color={Colors.partialCompliant} />
                <Text style={[styles.actionBtnText, { color: Colors.partialCompliant }]}>Statutory{"\n"}Rules</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Recent Inspections ──────────────────────────────── */}
          <View style={[styles.section, { paddingBottom: Spacing.xxxl }]}>
            <SectionHeader
              title="Recent Inspections"
              subtitle="Latest 5 records"
              actionLabel="See All"
              onAction={() => navigation.navigate("Home" as any)}
            />
            {recent.length === 0 ? (
              <View style={styles.emptyRecent}>
                <Icon name="clipboard-outline" size={32} color={Colors.textMuted} />
                <Text style={styles.emptyRecentText}>No inspections yet</Text>
              </View>
            ) : (
              recent.map((item, idx) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.recentCard}
                  onPress={() => navigation.navigate("Review", { inspectionId: item.id })}
                  activeOpacity={0.8}
                >
                  <View style={[styles.recentDot, {
                    backgroundColor: item.outcome === "compliant" ? Colors.compliant
                      : item.outcome === "non_compliant" ? Colors.nonCompliant
                      : item.outcome === "partially_compliant" ? Colors.partialCompliant
                      : Colors.inconclusive,
                  }]} />
                  <View style={styles.recentBody}>
                    <Text style={styles.recentNum}>{item.inspection_number}</Text>
                    <Text style={styles.recentProduct} numberOfLines={1}>
                      {item.product?.name || "Unregistered Commodity"}
                    </Text>
                  </View>
                  <View style={styles.recentRight}>
                    <StatusBadge status={item.outcome || item.status} size="sm" />
                    <Text style={styles.recentDate}>{formatDate(item.created_at)}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  hero: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  heroGreeting: {
    color: Colors.textMuted,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
  heroName: {
    color: Colors.textPrimary,
    fontSize: Typography.xxl,
    fontWeight: Typography.extrabold,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accentGlow,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    gap: 4,
  },
  heroBadgeText: {
    color: Colors.accent,
    fontSize: Typography.xxs,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.8,
  },
  heroSub: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginTop: 2,
  },

  section: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },

  statsRow: {
    flexDirection: "row",
  },

  rateCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  rateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  rateTitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  rateValue: {
    fontSize: Typography.xxl,
    fontWeight: Typography.extrabold,
  },
  progressBg: {
    height: 10,
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.full,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: Radius.full,
  },
  rateFooter: { marginTop: Spacing.sm },
  rateFooterText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
  },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    alignItems: "center",
    gap: 6,
  },
  actionBtnText: {
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    textAlign: "center",
    lineHeight: 15,
  },

  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  recentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  recentBody: { flex: 1 },
  recentNum: {
    color: Colors.accent,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.4,
  },
  recentProduct: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginTop: 1,
  },
  recentRight: { alignItems: "flex-end", gap: 4 },
  recentDate: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
  },

  emptyRecent: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyRecentText: {
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },
});
