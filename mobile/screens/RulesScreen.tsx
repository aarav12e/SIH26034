/**
 * NirikshanAI — Statutory Rules Catalog Screen
 *
 * Official Legal Metrology rule browser:
 * - Displays active rule version with version label & effective date
 * - Searchable list of all statutory rules
 * - Filter by severity: All | Critical | High | Medium | Low
 * - Expandable rule cards with full description & section reference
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
  LayoutAnimation,
  Platform,
  UIManager,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Icon } from "../components/Icon";
import { listRules, RuleVersionOut, RuleOut, FALLBACK_RULE_VERSION } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow, SeverityConfig } from "../lib/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SEVERITY_FILTERS = ["All", "critical", "high", "medium", "low"];

export default function RulesScreen() {
  const [ruleVersion, setRuleVersion] = useState<RuleVersionOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await listRules(isRefresh);
      if (data && data.rules && data.rules.length > 0) {
        setRuleVersion(data);
      } else {
        setRuleVersion(FALLBACK_RULE_VERSION);
      }
    } catch {
      setRuleVersion(FALLBACK_RULE_VERSION);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const allRules = ruleVersion?.rules ?? [];

  const filtered = allRules.filter((r) => {
    if (severity !== "All" && r.severity !== severity) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        r.code.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.section_reference.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function toggleExpand(id: string) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId((prev) => (prev === id ? null : id));
  }

  const renderItem = ({ item }: { item: RuleOut }) => {
    const sev = SeverityConfig[item.severity] ?? SeverityConfig.low;
    const isExpanded = expandedId === item.id;

    return (
      <TouchableOpacity
        style={[styles.card, isExpanded && styles.cardExpanded]}
        onPress={() => toggleExpand(item.id)}
        activeOpacity={0.85}
      >
        <View style={styles.cardTop}>
          <View style={styles.codeRow}>
            <Text style={styles.ruleCode}>{item.code}</Text>
            <View style={[styles.severityBadge, { backgroundColor: sev.color + "22", borderColor: sev.color + "66" }]}>
              <Text style={[styles.severityText, { color: sev.color }]}>{sev.label}</Text>
            </View>
          </View>
          <Icon
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={Colors.textMuted}
          />
        </View>

        <Text style={styles.ruleTitle} numberOfLines={isExpanded ? undefined : 2}>{item.title}</Text>

        <View style={styles.sectionRef}>
          <Icon name="document-text-outline" size={11} color={Colors.textMuted} />
          <Text style={styles.sectionRefText}>{item.section_reference}</Text>
        </View>

        {isExpanded && (
          <View style={styles.expandedBody}>
            <View style={styles.divider} />
            <Text style={styles.expandLabel}>DESCRIPTION</Text>
            <Text style={styles.description}>{item.description}</Text>

            <Text style={styles.expandLabel}>FIELD KEY</Text>
            <View style={styles.fieldKeyPill}>
              <Text style={styles.fieldKeyText}>{item.field_key}</Text>
            </View>

            {item.applicability_condition ? (
              <>
                <Text style={styles.expandLabel}>APPLICABILITY</Text>
                <Text style={styles.description}>{item.applicability_condition}</Text>
              </>
            ) : null}

            <Text style={styles.expandLabel}>TEST LOGIC</Text>
            <Text style={[styles.description, styles.monoText]}>{item.test_logic}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* ── Header ─────────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerAgency}>LEGAL METROLOGY AUTHORITY</Text>
        <Text style={styles.headerTitle}>Statutory Rules</Text>
        {ruleVersion && (
          <View style={styles.versionBadge}>
            <Icon name="library" size={12} color={Colors.partialCompliant} />
            <Text style={styles.versionText}>
              v{ruleVersion.version_label} · {allRules.length} Rules · Effective {ruleVersion.effective_from}
            </Text>
          </View>
        )}

        {/* Search */}
        <View style={styles.searchWrap}>
          <Icon name="search" size={15} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search code, title, or section…"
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

        {/* Severity Filters */}
        <FlatList
          data={SEVERITY_FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(s) => s}
          renderItem={({ item }) => {
            const sev = item === "All" ? null : SeverityConfig[item];
            const isActive = severity === item;
            return (
              <TouchableOpacity
                style={[
                  styles.sevChip,
                  isActive && {
                    backgroundColor: (sev?.color ?? Colors.accentLight) + "22",
                    borderColor: (sev?.color ?? Colors.accentLight) + "88",
                  },
                ]}
                onPress={() => setSeverity(item)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.sevText,
                    isActive && { color: sev?.color ?? Colors.accentLight, fontWeight: Typography.bold },
                  ]}
                >
                  {item === "All" ? "All Severities" : sev?.label}
                </Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ gap: 6 }}
        />
      </View>

      {/* ── Rules List ─────────────────────────────────────── */}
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
          loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={Colors.accent} />
              <Text style={styles.loadingText}>Loading statutory PCR 2011 rules…</Text>
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <Icon name="book-outline" size={44} color={Colors.textMuted} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyTitle}>
                {search || severity !== "All" ? "No Matching Rules" : "Rules Not Available"}
              </Text>
              <Text style={styles.emptyText}>
                {search || severity !== "All"
                  ? "Try adjusting your search or severity filter."
                  : "Tap reload or pull down to refresh the statutory rules catalog."}
              </Text>
              {!search && severity === "All" && (
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={() => load(true)}
                  activeOpacity={0.8}
                >
                  <Icon name="refresh" size={14} color="#FFFFFF" />
                  <Text style={styles.retryBtnText}>Reload Rules</Text>
                </TouchableOpacity>
              )}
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
    color: Colors.partialCompliant,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    marginBottom: 4,
  },
  versionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.partialCompliantBg,
    borderWidth: 1,
    borderColor: Colors.partialCompliantBorder,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginBottom: Spacing.md,
  },
  versionText: {
    color: Colors.partialCompliant,
    fontSize: Typography.xxs,
    fontWeight: Typography.semibold,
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
  sevChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sevText: { color: Colors.textMuted, fontSize: Typography.xxs, fontWeight: Typography.semibold },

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
  cardExpanded: {
    borderColor: Colors.accentGlow,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  codeRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  ruleCode: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: Typography.extrabold,
    fontFamily: "monospace",
    letterSpacing: 0.5,
  },
  severityBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radius.xs,
    borderWidth: 1,
  },
  severityText: { fontSize: Typography.xxs, fontWeight: Typography.bold },
  ruleTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    lineHeight: 18,
    marginBottom: 6,
  },
  sectionRef: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionRefText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontFamily: "monospace",
  },

  expandedBody: { marginTop: Spacing.md },
  divider: { height: 1, backgroundColor: Colors.border, marginBottom: Spacing.md },
  expandLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.8,
    marginBottom: 4,
    marginTop: Spacing.md,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 17,
  },
  monoText: { fontFamily: "monospace", color: Colors.accentLight, fontSize: Typography.xxs },
  fieldKeyPill: {
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  fieldKeyText: { color: Colors.accentLight, fontSize: Typography.xxs, fontFamily: "monospace" },

  loadingWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: Spacing.md,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  emptyWrap: { alignItems: "center", gap: Spacing.md, paddingVertical: 40 },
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
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  retryBtnText: {
    color: "#FFFFFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
});
