/**
 * NirikshanAI — Products Registry Screen
 *
 * Searchable commodity registry:
 * - Search by product name, barcode, manufacturer, or category
 * - Product cards with barcode, category, and manufacturer info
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
import { listProducts, ProductOut } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

const CATEGORIES = ["All", "Food", "Beverage", "Personal Care", "Household", "Other"];

export default function ProductsScreen() {
  const [products, setProducts] = useState<ProductOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await listProducts(undefined, isRefresh);
      setProducts(data);
    } catch {
      // retain
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = products.filter((p) => {
    if (category !== "All" && p.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.includes(q)) ||
        (p.manufacturer_declared && p.manufacturer_declared.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const renderItem = ({ item }: { item: ProductOut }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={styles.iconBox}>
          <Icon name="cube" size={20} color={Colors.accent} />
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        {item.manufacturer_declared ? (
          <Text style={styles.manufacturer} numberOfLines={1}>
            <Icon name="business-outline" size={11} color={Colors.textMuted} /> {item.manufacturer_declared}
          </Text>
        ) : null}
        <View style={styles.cardMeta}>
          {item.barcode ? (
            <View style={styles.metaPill}>
              <Icon name="barcode-outline" size={11} color={Colors.textMuted} />
              <Text style={styles.metaText}>{item.barcode}</Text>
            </View>
          ) : null}
          {item.category ? (
            <View style={[styles.metaPill, { backgroundColor: Colors.accentSubtle, borderColor: Colors.accentGlow }]}>
              <Text style={[styles.metaText, { color: Colors.accent }]}>{item.category}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Icon name="chevron-forward" size={18} color={Colors.textMuted} />
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* ── Header ─────────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerAgency}>COMMODITY REGISTRY</Text>
        <Text style={styles.headerTitle}>Products Database</Text>
        <Text style={styles.headerCount}>{products.length} registered commodities</Text>

        <View style={styles.searchWrap}>
          <Icon name="search" size={15} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search name, barcode, manufacturer…"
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

        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.catChip, category === item && styles.catChipActive]}
              onPress={() => setCategory(item)}
              activeOpacity={0.8}
            >
              <Text style={[styles.catText, category === item && styles.catTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ gap: 6 }}
        />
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
              <Icon name="cube-outline" size={44} color={Colors.textMuted} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyTitle}>
                {search ? "No Matching Products" : "No Products Registered"}
              </Text>
              <Text style={styles.emptyText}>
                {search
                  ? "Try adjusting your search term."
                  : "Products are registered automatically when new inspections are created."}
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
    color: Colors.accentLight,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  headerCount: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginBottom: Spacing.md,
    marginTop: 2,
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
  catChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.accentSubtle,
    borderColor: Colors.accent,
  },
  catText: { color: Colors.textSecondary, fontSize: Typography.xxs, fontWeight: Typography.semibold },
  catTextActive: { color: Colors.accent, fontWeight: Typography.bold },

  list: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  listEmpty: { flexGrow: 1, justifyContent: "center" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadow.card,
  },
  cardLeft: {},
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: { flex: 1 },
  productName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    marginBottom: 3,
  },
  manufacturer: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: 6,
  },
  cardMeta: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.bgMuted,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radius.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaText: { color: Colors.textMuted, fontSize: Typography.xxs, fontFamily: "monospace" },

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
