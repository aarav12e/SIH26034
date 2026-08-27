/**
 * ReviewScreen — AI analysis results: declarations, rule findings, violations.
 *
 * Features:
 * - Skeleton loading while data fetches
 * - Outcome banner with gradient colour
 * - Expandable declaration cards with inline edit
 * - Violation cards colour-coded by severity/result
 * - Finalize button with audit note
 */
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Platform,
  Linking,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import {
  getInspection,
  editDeclaration,
  recalculate,
  finalizeInspection,
  getReportPdfUrl,
  getReportDocxUrl,
  InspectionDetailOut,
} from "../lib/api";
import { DeclarationSkeleton, SkeletonBlock } from "../components/SkeletonLoader";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Review">;

const OUTCOME_GRADIENT: Record<string, { border: string; bg: string; text: string }> = {
  compliant:           { border: Colors.compliant,       bg: Colors.compliantBg,       text: Colors.compliant },
  non_compliant:       { border: Colors.nonCompliant,    bg: Colors.nonCompliantBg,    text: Colors.nonCompliant },
  partially_compliant: { border: Colors.partialCompliant,bg: Colors.partialCompliantBg,text: Colors.partialCompliant },
  inconclusive:        { border: Colors.inconclusive,    bg: Colors.inconclusiveBg,    text: Colors.inconclusive },
};

export default function ReviewScreen({ route }: Props) {
  const { inspectionId } = route.params;
  const [inspection, setInspection] = useState<InspectionDetailOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyMsg, setBusyMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getInspection(inspectionId);
      setInspection(data);
    } catch {
      // keep last known data
    } finally {
      setLoading(false);
    }
  }, [inspectionId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function saveEdit(declId: string) {
    setBusy(true);
    setBusyMsg("Saving and recalculating…");
    try {
      await editDeclaration(declId, editValue);
      await recalculate(inspectionId);
      setEditingId(null);
      await load();
    } catch (err: any) {
      Alert.alert("Could Not Save", err?.response?.data?.detail || "Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFinalize() {
    if (inspection?.status === "finalized") return;
    Alert.alert(
      "Finalize Inspection",
      "This will lock the inspection record. Confirm you have reviewed all findings.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finalize",
          style: "default",
          onPress: async () => {
            setBusy(true);
            setBusyMsg("Finalizing inspection record…");
            try {
              await finalizeInspection(inspectionId);
              await load();
            } catch (err: any) {
              Alert.alert("Could Not Finalize", err?.response?.data?.detail || "Try again.");
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  }

  // --- Skeleton ---
  if (loading) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
        <SkeletonBlock height={72} borderRadius={Radius.lg} style={{ marginBottom: Spacing.xl }} />
        <SkeletonBlock width="45%" height={14} borderRadius={Radius.sm} style={{ marginBottom: Spacing.md }} />
        {[1, 2, 3].map((k) => <DeclarationSkeleton key={k} />)}
        <SkeletonBlock width="45%" height={14} borderRadius={Radius.sm} style={{ marginBottom: Spacing.md, marginTop: Spacing.md }} />
        {[1, 2].map((k) => <DeclarationSkeleton key={k} />)}
      </ScrollView>
    );
  }

  if (!inspection) return null;

  const outcomeKey = inspection.outcome?.toLowerCase() ?? "inconclusive";
  const oc = OUTCOME_GRADIENT[outcomeKey] ?? OUTCOME_GRADIENT.inconclusive;
  const isFinalized = inspection.status === "finalized";

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Outcome Banner */}
        <View style={[styles.outcomeBanner, { borderColor: oc.border, backgroundColor: oc.bg }]}>
          <View>
            <Text style={styles.outcomeLabel}>Overall Compliance Outcome</Text>
            <Text style={[styles.outcomeValue, { color: oc.text }]}>
              {(inspection.outcome || "Not Yet Analyzed").replace(/_/g, " ").toUpperCase()}
            </Text>
          </View>
          <StatusBadge status={inspection.status} size="md" />
        </View>

        {/* Inspection number */}
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Inspection No.</Text>
          <Text style={styles.metaValue}>{inspection.inspection_number}</Text>
        </View>

        {/* Legal disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            ⚠ AI-ASSISTED ANALYSIS — This is decision support only. Final enforcement action is the responsibility of the authorized Legal Metrology Officer.
          </Text>
        </View>

        {/* Declarations */}
        <SectionHeader title="Extracted Declarations" count={inspection.declarations.length} />
        {inspection.declarations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No declarations extracted. Run analysis from the Capture screen.</Text>
          </View>
        ) : (
          inspection.declarations.map((d) => (
            <View key={d.id} style={styles.declCard}>
              <View style={styles.declLeft}>
                <Text style={styles.declLabel}>{d.field_label}</Text>
                {editingId === d.id ? (
                  <TextInput
                    style={styles.editInput}
                    value={editValue}
                    onChangeText={setEditValue}
                    autoFocus
                    selectTextOnFocus
                    placeholderTextColor={Colors.textMuted}
                  />
                ) : (
                  <Text style={styles.declValue}>
                    {d.normalized_value || "—"}{d.unit ? ` ${d.unit}` : ""}
                  </Text>
                )}
                <View style={styles.declMeta}>
                  <View style={[
                    styles.confPill,
                    d.confidence >= 75
                      ? { backgroundColor: Colors.compliantBg }
                      : { backgroundColor: Colors.partialCompliantBg }
                  ]}>
                    <Text style={[
                      styles.confText,
                      { color: d.confidence >= 75 ? Colors.compliant : Colors.partialCompliant }
                    ]}>
                      {d.confidence.toFixed(0)}% confidence
                    </Text>
                  </View>
                  <StatusBadge status={d.review_status} size="sm" />
                </View>
              </View>
              <View style={styles.declActions}>
                {editingId === d.id ? (
                  <>
                    <TouchableOpacity style={styles.saveBtn} onPress={() => saveEdit(d.id)}>
                      <Text style={styles.saveBtnText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingId(null)}>
                      <Text style={styles.cancelBtnText}>✕</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => { setEditingId(d.id); setEditValue(d.normalized_value || ""); }}
                  >
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}

        {/* Rule Findings */}
        <SectionHeader title="Rule Findings" count={inspection.violations.length} />
        {inspection.violations.length === 0 && inspection.declarations.length > 0 ? (
          <View style={[styles.emptyCard, { borderColor: Colors.compliant + "40", backgroundColor: Colors.compliantBg }]}>
            <Text style={[styles.emptyText, { color: Colors.compliant }]}>✓ No violations found. All applicable rules passed.</Text>
          </View>
        ) : inspection.violations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No findings yet. Run analysis first.</Text>
          </View>
        ) : (
          inspection.violations.map((v) => {
            const voc = OUTCOME_GRADIENT[v.result?.toLowerCase?.()] ?? OUTCOME_GRADIENT.inconclusive;
            return (
              <View key={v.id} style={[styles.violationCard, { borderLeftColor: voc.border }]}>
                <View style={[styles.violationDot, { backgroundColor: voc.border }]} />
                <View style={styles.violationBody}>
                  <Text style={styles.violationText}>{v.explanation}</Text>
                  <StatusBadge status={v.result} size="sm" />
                </View>
              </View>
            );
          })
        )}

        {/* Export Reports */}
        <View style={styles.exportSection}>
          <Text style={styles.exportTitle}>Download Compliance Reports</Text>
          <View style={styles.exportRow}>
            <TouchableOpacity
              style={styles.pdfBtn}
              onPress={() => Linking.openURL(getReportPdfUrl(inspectionId))}
              activeOpacity={0.85}
            >
              <Text style={styles.exportBtnIcon}>📄</Text>
              <Text style={styles.exportBtnText}>PDF Report</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.docxBtn}
              onPress={() => Linking.openURL(getReportDocxUrl(inspectionId))}
              activeOpacity={0.85}
            >
              <Text style={styles.exportBtnIcon}>📝</Text>
              <Text style={styles.docxBtnText}>Editable Word (.docx)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Finalize */}
        <TouchableOpacity
          style={[styles.finalizeBtn, isFinalized && styles.finalizeBtnDone, busy && styles.finalizeBtnDisabled]}
          onPress={handleFinalize}
          disabled={isFinalized || busy}
          activeOpacity={0.85}
        >
          <Text style={styles.finalizeBtnText}>
            {isFinalized ? "✓ Inspection Finalized" : "Finalize & Lock Inspection"}
          </Text>
        </TouchableOpacity>

        {isFinalized && inspection.finalized_at ? (
          <Text style={styles.finalizedAt}>
            Finalized on {new Date(inspection.finalized_at).toLocaleString("en-IN")}
          </Text>
        ) : null}

        <View style={{ height: 48 }} />
      </ScrollView>

      <LoadingOverlay visible={busy} message="Updating" subMessage={busyMsg} />
    </View>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <View style={shStyles.row}>
      <Text style={shStyles.title}>{title}</Text>
      <View style={shStyles.badge}>
        <Text style={shStyles.badgeText}>{count}</Text>
      </View>
    </View>
  );
}
const shStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: Spacing.xl, marginBottom: Spacing.md },
  title: { color: Colors.textPrimary, fontSize: Typography.md, fontWeight: Typography.semibold },
  badge: {
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeText: { color: Colors.textSecondary, fontSize: Typography.xs, fontWeight: Typography.semibold },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.xl },

  outcomeBanner: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  outcomeLabel: { color: Colors.textSecondary, fontSize: Typography.xs, textTransform: "uppercase", letterSpacing: 0.5 },
  outcomeValue: { fontSize: Typography.xl, fontWeight: Typography.bold, marginTop: 3 },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
    paddingHorizontal: 2,
  },
  metaLabel: { color: Colors.textMuted, fontSize: Typography.xs },
  metaValue: { color: Colors.textSecondary, fontSize: Typography.xs, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },

  disclaimerBox: {
    padding: Spacing.md,
    backgroundColor: "rgba(245,158,11,0.07)",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
  },
  disclaimerText: { color: Colors.partialCompliant, fontSize: Typography.xs, lineHeight: 17 },

  emptyCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: { color: Colors.textSecondary, fontSize: Typography.sm, lineHeight: 20 },

  declCard: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: 8,
    alignItems: "flex-start",
    ...Shadow.card,
  },
  declLeft: { flex: 1, gap: 4 },
  declLabel: { color: Colors.textMuted, fontSize: Typography.xs, textTransform: "uppercase", letterSpacing: 0.5 },
  declValue: { color: Colors.textPrimary, fontSize: Typography.md, fontWeight: Typography.semibold },
  declMeta: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  confPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  confText: { fontSize: Typography.xs, fontWeight: Typography.medium },
  editInput: {
    borderWidth: 1,
    borderColor: Colors.borderFocus,
    borderRadius: Radius.sm,
    padding: 8,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    backgroundColor: Colors.bgElevated,
  },
  declActions: { gap: 6, marginLeft: 10 },
  editBtn: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  editBtnText: { color: Colors.textSecondary, fontSize: Typography.xs, fontWeight: Typography.medium },
  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
    ...Shadow.accent,
  },
  saveBtnText: { color: "#fff", fontSize: Typography.xs, fontWeight: Typography.semibold },
  cancelBtn: {
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  cancelBtnText: { color: Colors.textSecondary, fontSize: Typography.xs },

  violationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 4,
    padding: Spacing.md,
    marginBottom: 8,
    gap: 10,
    ...Shadow.card,
  },
  violationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    flexShrink: 0,
  },
  violationBody: { flex: 1, gap: 6 },
  violationText: { color: Colors.textSecondary, fontSize: Typography.sm, lineHeight: 19 },

  finalizeBtn: {
    marginTop: Spacing.xxxl,
    backgroundColor: Colors.bgCard,
    borderWidth: 2,
    borderColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: "center",
  },
  finalizeBtnDone: {
    borderColor: Colors.compliant,
    backgroundColor: Colors.compliantBg,
  },
  finalizeBtnDisabled: { opacity: 0.5 },
  finalizeBtnText: { color: Colors.textPrimary, fontSize: Typography.md, fontWeight: Typography.semibold },
  finalizedAt: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: "center",
    marginTop: 8,
  },
  exportSection: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exportTitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    fontWeight: Typography.medium,
  },
  exportRow: {
    flexDirection: "row",
    gap: 8,
  },
  pdfBtn: {
    flex: 1,
    backgroundColor: Colors.accentGlow,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  docxBtn: {
    flex: 1,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingVertical: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  exportBtnIcon: {
    fontSize: 14,
  },
  exportBtnText: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  docxBtnText: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
});
