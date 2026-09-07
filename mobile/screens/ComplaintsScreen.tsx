/**
 * NirikshanAI — Complaints & Grievances Screen
 *
 * Scoped experience:
 * - Public / Citizen: Displays their filed packaging complaints and grievances, with status tracking.
 * - Supervisor: Displays all public grievances lodged across the division for oversight and assignment.
 */
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { listInspections, getStoredUser, InspectionOut, UserOut } from "../lib/api";
import { Icon } from "../components/Icon";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = {
  navigation: any;
  route?: any;
};

export default function ComplaintsScreen({ navigation }: Props) {
  const [complaints, setComplaints] = useState<InspectionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserOut | null>(null);

  const fetchComplaints = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const user = await getStoredUser();
      setCurrentUser(user);

      // Fetch inspections filtered by consumer_complaint
      const data = await listInspections(undefined, "consumer_complaint", isRefresh);
      setComplaints(data);
    } catch (err: any) {
      console.warn("Failed to load complaints:", err);
      Alert.alert("Error", "Could not load grievances. Please check your connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const isSupervisor = currentUser?.role === "admin";

  const renderStatusBadge = (outcome?: string | null) => {
    const isCompliant = outcome === "compliant";
    const isNonCompliant = outcome === "non_compliant";

    let bg = Colors.partialCompliantBg;
    let border = Colors.partialCompliantBorder;
    let text = Colors.partialCompliant;
    let label = "UNDER INVESTIGATION";

    if (isNonCompliant) {
      bg = Colors.nonCompliantBg;
      border = Colors.nonCompliantBorder;
      text = Colors.nonCompliant;
      label = "VIOLATION CONFIRMED";
    } else if (isCompliant) {
      bg = Colors.compliantBg;
      border = Colors.compliantBorder;
      text = Colors.compliant;
      label = "CASE RESOLVED";
    }

    return (
      <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
        <Text style={[styles.badgeText, { color: text }]}>{label}</Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: InspectionOut }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => {
        Alert.alert(
          `Grievance #${item.inspection_number}`,
          `Product: ${item.product?.name || "Scanned Commodity"}\nStatus: ${(item.outcome || "PENDING").toUpperCase()}\nFiled: ${new Date(
            item.created_at
          ).toLocaleDateString()}\n\nNote: ${item.notes || item.location_note || "Consumer filed packaging irregularity"}`,
          [{ text: "Close", style: "cancel" }]
        );
      }}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.iconCircle}>
            <Icon name="alert-circle" size={18} color={Colors.accent} />
          </View>
          <View>
            <Text style={styles.caseNumber}>{item.inspection_number}</Text>
            <Text style={styles.dateText}>
              {new Date(item.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>
        {renderStatusBadge(item.outcome)}
      </View>

      <Text style={styles.productName}>{item.product?.name || "Packaged Commodity"}</Text>

      {item.notes ? (
        <Text style={styles.notesText} numberOfLines={2}>
          {item.notes}
        </Text>
      ) : (
        <Text style={styles.notesPlaceholder}>Consumer filed statutory irregularity under LM Rule 6</Text>
      )}

      <View style={styles.cardFooter}>
        <View style={styles.tagRow}>
          <Icon name="location" size={12} color={Colors.textMuted} />
          <Text style={styles.tagText}>{item.location_note || "Consumer Submission"}</Text>
        </View>
        <Text style={styles.viewDetailText}>View Details →</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.roleBadge}>
            <Icon name="shield-checkmark" size={11} color={Colors.accent} />
            <Text style={styles.roleBadgeText}>
              {isSupervisor ? "SUPERVISOR GRIEVANCE CELL" : "CONSUMER REDRESSAL"}
            </Text>
          </View>
          <Text style={styles.countBadge}>
            {complaints.length} {complaints.length === 1 ? "Record" : "Records"}
          </Text>
        </View>
        <Text style={styles.title}>
          {isSupervisor ? "Public Grievances Queue" : "My Filed Complaints"}
        </Text>
        <Text style={styles.subtitle}>
          {isSupervisor
            ? "Monitor, assign, and review Legal Metrology complaints submitted by citizens"
            : "Track statutory actions taken against misleading or non-compliant product packaging"}
        </Text>
      </View>

      {/* Main List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Fetching grievance records…</Text>
        </View>
      ) : complaints.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Icon name="checkmark-circle" size={38} color={Colors.compliant} />
          </View>
          <Text style={styles.emptyTitle}>No Grievances Recorded</Text>
          <Text style={styles.emptySubtitle}>
            {isSupervisor
              ? "All citizen packaging grievances have been processed and resolved."
              : "You haven't filed any packaging complaints yet. Use Scan & Check to report non-compliant products."}
          </Text>
          {!isSupervisor && (
            <TouchableOpacity
              style={styles.scanBtn}
              onPress={() => navigation.navigate("ScanCheck")}
              activeOpacity={0.88}
            >
              <Icon name="camera" size={16} color="#FFF" />
              <Text style={styles.scanBtnText}>Scan & Check a Product</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchComplaints(true)}
              colors={[Colors.accent]}
            />
          }
        />
      )}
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
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.accentSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  roleBadgeText: {
    color: Colors.accent,
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  countBadge: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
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
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  caseNumber: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  dateText: {
    color: Colors.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },
  productName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    marginBottom: 4,
  },
  notesText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 18,
  },
  notesPlaceholder: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    fontStyle: "italic",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tagText: {
    color: Colors.textMuted,
    fontSize: 10,
  },
  viewDetailText: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xxl,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    marginTop: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xxl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.compliantBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
    marginBottom: Spacing.xl,
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    ...Shadow.card,
  },
  scanBtnText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
});
