/**
 * NirikshanAI — Inspector Command & Inspection History Screen
 *
 * Executive GovTech Interface:
 * - Real-time compliance statistics summary
 * - Search by product name, barcode, or inspection dossier number
 * - Filter by Compliant / Non-Compliant / Pending status
 * - Quick Action Launchers (New Inspection & Barcode Scan)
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
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
      // Retain last list on network hiccup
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

  const filtered = inspections.filter((i) => {
    const matchesSearch =
      !searchTerm ||
      i.inspection_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.product?.name &&
        i.product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.product?.barcode && i.product.barcode.includes(searchTerm));

    if (!matchesSearch) return false;

    if (selectedFilter === "COMPLIANT") return i.outcome === "compliant";
    if (selectedFilter === "NON_COMPLIANT") return i.outcome === "non_compliant";
    if (selectedFilter === "PENDING") return !i.outcome;
    return true;
  });

  const total = inspections.length;
  const compliant = inspections.filter((i) => i.outcome === "compliant").length;
  const nonCompliant = inspections.filter((i) => i.outcome === "non_compliant").length;
  const pending = inspections.filter((i) => !i.outcome).length;

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>
        {searchTerm ? "No Matching Records" : "No Inspections Logged"}
      </Text>
      <Text style={styles.emptyText}>
        {searchTerm
          ? "Check the search term or clear the filter."
          : "Tap 'New Inspection' below to start your first Legal Metrology scan."}
      </Text>
      <TouchableOpacity
        style={styles.startInspectionBtn}
        onPress={() => navigation.navigate("NewInspection")}
      >
        <Text style={styles.startInspectionBtnText}>📷 Scan & Check Product</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* Executive Command Header */}
      <View style={styles.statsHeader}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerAgency}>DEPARTMENT OF CONSUMER AFFAIRS</Text>
            <Text style={styles.welcomeLabel}>Field Inspection Log</Text>
          </View>
          <TouchableOpacity
            style={styles.newHeaderBtn}
            onPress={() => navigation.navigate("NewInspection")}
            activeOpacity={0.8}
          >
            <Text style={styles.newHeaderBtnText}>📷 Scan & Check</Text>
          </TouchableOpacity>
        </View>

        {/* Statistical Metric Tiles */}
        <View style={styles.statsRow}>
          <StatTile label="Total" value={total} color={Colors.textPrimary} />
          <StatTile label="Compliant" value={compliant} color={Colors.compliant} />
          <StatTile label="Violations" value={nonCompliant} color={Colors.nonCompliant} />
          <StatTile label="Pending" value={pending} color={Colors.partialCompliant} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search product, barcode, or dossier #..."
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

        {/* Status Filter Tabs */}
        <View style={styles.filterRow}>
          {[
            { key: "ALL", label: "All Records" },
            { key: "COMPLIANT", label: "Compliant" },
            { key: "NON_COMPLIANT", label: "Violations Found" },
            { key: "PENDING", label: "In Progress" },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                selectedFilter === f.key && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(f.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === f.key && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Inspections List */}
      {loading ? (
        <View style={styles.listContent}>
          {[1, 2, 3].map((k) => (
            <InspectionCardSkeleton key={k} />
          ))}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={Colors.accentLight}
              colors={[Colors.accentLight]}
            />
          }
          contentContainerStyle={[
            styles.listContent,
            filtered.length === 0 && styles.listContentEmpty,
          ]}
          ListEmptyComponent={renderEmpty}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("Review", { inspectionId: item.id })
              }
              activeOpacity={0.8}
            >
              {/* Left Color Indicator Bar */}
              <View
                style={[
                  styles.accentBar,
                  {
                    backgroundColor:
                      item.outcome === "compliant"
                        ? Colors.compliant
                        : item.outcome === "non_compliant"
                        ? Colors.nonCompliant
                        : item.outcome === "partially_compliant"
                        ? Colors.partialCompliant
                        : Colors.inconclusive,
                  },
                ]}
              />

              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.inspNum}>{item.inspection_number}</Text>
                  <StatusBadge
                    status={item.outcome || item.status}
                    size="sm"
                  />
                </View>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.product?.name || "Unregistered Commodity"}
                </Text>
                {item.location_note ? (
                  <Text style={styles.locationNote} numberOfLines={1}>
                    📍 {item.location_note}
                  </Text>
                ) : null}
                <View style={styles.cardFooter}>
                  <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
                  {item.product?.barcode && (
                    <Text style={styles.barcodeText}>
                      BARCODE: {item.product.barcode}
                    </Text>
                  )}
                </View>
              </View>

              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function StatTile({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View style={styles.statTile}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  statsHeader: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerAgency: {
    color: Colors.accent,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1.1,
  },
  welcomeLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  newHeaderBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  newHeaderBtnText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  statTile: {
    flex: 1,
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    alignItems: "center",
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.semibold,
    marginTop: 2,
    textTransform: "uppercase",
  },

  // Search
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  searchIcon: { marginRight: 8, fontSize: 13 },
  searchInput: {
    flex: 1,
    height: 38,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
  },
  clearSearch: { color: Colors.textMuted, fontSize: 14, padding: 4 },

  // Filters
  filterRow: { flexDirection: "row", justifyContent: "space-between" },
  filterChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    alignItems: "center",
    backgroundColor: Colors.bgMuted,
    marginHorizontal: 2,
  },
  filterChipActive: {
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  filterChipText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.semibold,
  },
  filterChipTextActive: { color: Colors.accentLight, fontWeight: Typography.bold },

  // List
  listContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  listContentEmpty: { flexGrow: 1, justifyContent: "center" },

  card: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    alignItems: "center",
    ...Shadow.card,
  },
  accentBar: { width: 4, height: "100%" },
  cardBody: { flex: 1, padding: Spacing.md },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  inspNum: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  productName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    marginBottom: 2,
  },
  locationNote: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: 4,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  dateText: { color: Colors.textMuted, fontSize: Typography.xxs },
  barcodeText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontFamily: "monospace",
  },
  chevron: {
    color: Colors.textMuted,
    fontSize: 22,
    paddingHorizontal: Spacing.md,
  },

  emptyWrap: { alignItems: "center", paddingVertical: Spacing.xxxl },
  emptyIcon: { fontSize: 40, marginBottom: Spacing.md },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: 4,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    maxWidth: 280,
    marginBottom: Spacing.lg,
  },
  startInspectionBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
  },
  startInspectionBtnText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
});
