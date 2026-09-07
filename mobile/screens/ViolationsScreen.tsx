/**
 * NirikshanAI — Violations Monitoring Screen
 *
 * Live compliance violation tracker:
 * - Filter by result: All | Fail | Pass | Inconclusive
 * - Search by explanation or rule code
 * - Violation cards with severity badge, rule reference, reviewed status
 * - Pull-to-refresh
 */
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Icon } from "../components/Icon";
import { listViolations, ViolationListOut } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "fail", label: "Violations" },
  { key: "pass", label: "Passed" },
  { key: "inconclusive", label: "Inconclusive" },
];

const RESULT_CONFIG: Record<string, { color: string; bg: string; border: string; icon: string; label: string }> = {
  fail: { color: Colors.nonCompliant, bg: Colors.nonCompliantBg, border: Colors.nonCompliantBorder, icon: "close-circle", label: "Violation" },
  pass: { color: Colors.compliant, bg: Colors.compliantBg, border: Colors.compliantBorder, icon: "checkmark-circle", label: "Passed" },
  inconclusive: { color: Colors.inconclusive, bg: Colors.inconclusiveBg, border: Colors.inconclusiveBorder, icon: "help-circle", label: "Inconclusive" },
};

export default function ViolationsScreen() {
  const [violations, setViolations] = useState<ViolationListOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await listViolations(undefined, isRefresh);
      setViolations(data);
    } catch {
      // retain
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = violations.filter((v) => {
    if (filter !== "all" && v.result !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return v.explanation.toLowerCase().includes(q) || v.rule_id.toLowerCase().includes(q);
    }
    return true;
  });

  const failCount = violations.filter((v) => v.result === "fail").length;
  const passCount = violations.filter((v) => v.result === "pass").length;

  const renderItem = ({ item }: { item: ViolationListOut }) => {
    const cfg = RESULT_CONFIG[item.result] || RESULT_CONFIG.inconclusive;
    return (
      <View style={[styles.card, { borderLeftColor: cfg.color, borderLeftWidth: 3 }]}>
        <View style={styles.cardTop}>
          <View style={[styles.resultBadge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
            <Icon name={cfg.icon} size={12} color={cfg.color} />
            <Text style={[styles.resultText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
          {item.reviewed && (
            <View style={styles.reviewedBadge}>
              <Icon name="checkmark-done" size={11} color={Colors.textMuted} />
              <Text style={styles.reviewedText}>Reviewed</Text>
            </View>
          )}
        </View>
        <Text style={styles.explanation} numberOfLines={3}>{item.explanation}</Text>
        <View style={styles.cardFooter}>
          <Icon name="document-text-outline" size={12} color={Colors.textMuted} />
          <Text style={styles.ruleId}>Rule ID: {item.rule_id.slice(0, 16)}…</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* ── Header ─────────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerAgency}>COMPLIANCE MONITORING</Text>
        <Text style={styles.headerTitle}>Violations Registry</Text>
        {/* Summary row */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryPill, { borderColor: Colors.nonCompliantBorder, backgroundColor: Colors.nonCompliantBg }]}>
            <Icon name="close-circle" size={13} color={Colors.nonCompliant} />
            <Text style={[styles.summaryText, { color: Colors.nonCompliant }]}>{failCount} Violations</Text>
          </View>
          <View style={[styles.summaryPill, { borderColor: Colors.compliantBorder, backgroundColor: Colors.compliantBg }]}>
            <Icon name="checkmark-circle" size={13} color={Colors.compliant} />
            <Text style={[styles.summaryText, { color: Colors.compliant }]}>{passCount} Passed</Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <Icon name="search" size={15} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by explanation or rule ID…"
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Icon name="close-circle" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filters */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
              onPress={() => setFilter(f.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── List ─────────────────────────────────────── */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          filtered.length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={Colors.accentLight}
            colors={[Colors.accentLight]}
          />
        }
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.emptyWrap}>
              <Icon name="shield-checkmark" size={44} color={Colors.compliant} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyTitle}>
                {search || filter !== "all" ? "No Matching Results" : "No Violations Found"}
              </Text>
              <Text style={styles.emptyText}>
                {search || filter !== "all"
                  ? "Try adjusting your search or filter."
                  : "All inspected commodities are currently within statutory compliance."}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  header: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerAgency: {
    color: Colors.nonCompliant,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  summaryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  summaryText: {
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 38,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
  },
  filterRow: { flexDirection: "row", gap: 6 },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgMuted,
  },
  filterChipActive: {
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  filterTextActive: { color: Colors.accent, fontWeight: Typography.bold },

  list: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  listEmpty: { flexGrow: 1, justifyContent: "center" },

  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  resultBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  resultText: { fontSize: Typography.xxs, fontWeight: Typography.bold },
  reviewedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.bgMuted,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  reviewedText: { color: Colors.textMuted, fontSize: Typography.xxs },
  explanation: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    lineHeight: 19,
    marginBottom: Spacing.sm,
  },
  cardFooter: { flexDirection: "row", alignItems: "center", gap: 4 },
  ruleId: { color: Colors.textMuted, fontSize: Typography.xxs, fontFamily: "monospace" },

  emptyWrap: { alignItems: "center", gap: Spacing.md },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    textAlign: "center",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    maxWidth: 280,
    lineHeight: 19,
  },
});
