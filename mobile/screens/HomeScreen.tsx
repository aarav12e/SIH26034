/**
 * HomeScreen — Inspector's inspection list with skeleton loading,
 * stats header, and premium dark glass cards.
 *
 * DaisyUI equivalents used:
 * - InspectionCardSkeleton = `skeleton` class
 * - StatusBadge = `badge badge-success/error/warning`
 * - Pull-to-refresh = standard React Native pattern
 */
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
  Platform,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { RootStackParamList, MainTabParamList } from "../App";
import { listInspections, InspectionOut } from "../lib/api";
import { InspectionCardSkeleton } from "../components/SkeletonLoader";
import { StatusBadge } from "../components/StatusBadge";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "Home">,
  NativeStackScreenProps<RootStackParamList>
>;

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function HomeScreen({ navigation }: Props) {
  const [inspections, setInspections] = useState<InspectionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await listInspections();
      setInspections(data);
    } catch {
      // keep last list on transient error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // Filter logic
  const filtered = inspections.filter((i) => {
    const matchesSearch =
      !searchTerm ||
      i.inspection_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.product?.name && i.product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.product?.barcode && i.product.barcode.includes(searchTerm));

    if (!matchesSearch) return false;

    if (selectedFilter === "COMPLIANT") return i.outcome === "compliant";
    if (selectedFilter === "NON_COMPLIANT") return i.outcome === "non_compliant";
    if (selectedFilter === "PENDING") return !i.outcome;
    return true;
  });

  // Stat counts
  const total = inspections.length;
  const compliant = inspections.filter((i) => i.outcome === "compliant").length;
  const nonCompliant = inspections.filter((i) => i.outcome === "non_compliant").length;
  const pending = inspections.filter((i) => !i.outcome).length;

  const renderSkeleton = () => (
    <View style={styles.listContent}>
      {[1, 2, 3].map((k) => <InspectionCardSkeleton key={k} />)}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>
        {searchTerm ? "No Matching Inspections" : "No Inspections Yet"}
      </Text>
      <Text style={styles.emptyText}>
        {searchTerm
          ? "Try a different product name, barcode, or inspection number."
          : "Tap '+' below to start your first Legal Metrology compliance inspection."}
      </Text>
    </View>
  );

  return (
    <View style={styles.root}>
      {/* Stats Header */}
      <View style={styles.statsHeader}>
        <Text style={styles.welcomeLabel}>My Inspections</Text>
        <Text style={styles.welcomeSub}>Legal Metrology Field Records</Text>
        <View style={styles.statsRow}>
          <StatPill label="Total" value={total} color={Colors.accentLight} />
          <StatPill label="Compliant" value={compliant} color={Colors.compliant} />
          <StatPill label="Non-Compliant" value={nonCompliant} color={Colors.nonCompliant} />
          <StatPill label="Pending" value={pending} color={Colors.partialCompliant} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search product, barcode, inspection #…"
            placeholderTextColor={Colors.textMuted}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          {searchTerm ? (
            <TouchableOpacity onPress={() => setSearchTerm("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {[
            { key: "ALL", label: "All" },
            { key: "COMPLIANT", label: "Compliant" },
            { key: "NON_COMPLIANT", label: "Non-Compliant" },
            { key: "PENDING", label: "Pending" },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, selectedFilter === f.key && styles.filterChipActive]}
              onPress={() => setSelectedFilter(f.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, selectedFilter === f.key && styles.filterChipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        renderSkeleton()
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          contentContainerStyle={[styles.listContent, filtered.length === 0 && styles.listContentEmpty]}
          ListEmptyComponent={renderEmpty}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate("Review", { inspectionId: item.id })}
              activeOpacity={0.8}
            >
              {/* Left accent bar */}
              <View style={[styles.accentBar, {
                backgroundColor: item.outcome === "compliant" ? Colors.compliant
                  : item.outcome === "non_compliant" ? Colors.nonCompliant
                  : item.outcome === "partially_compliant" ? Colors.partialCompliant
                  : Colors.inconclusive
              }]} />

              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.inspNum}>{item.inspection_number}</Text>
                  <StatusBadge status={item.outcome || item.status} size="sm" />
                </View>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.product?.name || "Unnamed Product"}
                </Text>
                {item.location_note ? (
                  <Text style={styles.locationNote} numberOfLines={1}>
                    📍 {item.location_note}
                  </Text>
                ) : null}
                <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
              </View>

              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.statPill, { borderColor: color + "30", backgroundColor: color + "10" }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

  statsHeader: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  welcomeLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  welcomeSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
    marginBottom: Spacing.md,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statPill: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  statValue: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginTop: 2,
    textAlign: "center",
  },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
  },
  clearSearch: {
    color: Colors.textMuted,
    fontSize: 14,
    paddingHorizontal: 4,
  },

  filterRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.accentGlow,
    borderColor: Colors.accent,
  },
  filterChipText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },
  filterChipTextActive: {
    color: Colors.accentLight,
    fontWeight: Typography.semibold,
  },

  listContent: {
    padding: Spacing.lg,
    gap: 10,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: "center",
  },

  emptyWrap: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: Spacing.xxl,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    marginBottom: 8,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.card,
  },
  accentBar: {
    width: 4,
    alignSelf: "stretch",
  },
  cardBody: {
    flex: 1,
    padding: 14,
    gap: 3,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  inspNum: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  productName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.medium,
  },
  locationNote: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  dateText: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  chevron: {
    color: Colors.textMuted,
    fontSize: 22,
    paddingRight: 14,
  },
});

