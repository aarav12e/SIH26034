/**
 * NirikshanAI — Statutory Compliance Findings & Final Review Screen
 *
 * Professional GovTech Interface:
 * - Legal Metrology Outcome Verdict (Compliant / Non-Compliant / Partial / Inconclusive)
 * - Declaration Extracted Values with inline verification editor
 * - Detailed Statutory Violation Cards with Section citations
 * - Export Notice to PDF and editable Word (.docx)
 * - Finalize & Seal Inspection Record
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
  SafeAreaView,
  StatusBar,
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
import {
  DeclarationSkeleton,
  SkeletonBlock,
} from "../components/SkeletonLoader";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { Colors, Typography, Radius, Spacing, Shadow, OutcomeConfig } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Review">;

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
      // Retain last known data
    } finally {
      setLoading(false);
    }
  }, [inspectionId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function saveEdit(declId: string) {
    setBusy(true);
    setBusyMsg("Recalculating Statutory Rule Engine...");
    try {
      await editDeclaration(declId, editValue);
      await recalculate(inspectionId);
      setEditingId(null);
      await load();
    } catch (err: any) {
      Alert.alert(
        "Update Error",
        err?.response?.data?.detail || "Could not save declaration."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleFinalize() {
    if (inspection?.status === "finalized") return;
    Alert.alert(
      "Seal Statutory Inspection",
      "This will lock the inspection findings into the official Department registry.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Seal & Finalize",
          style: "default",
          onPress: async () => {
            setBusy(true);
            setBusyMsg("Locking and sealing official record...");
            try {
              await finalizeInspection(inspectionId);
              await load();
            } catch (err: any) {
              Alert.alert(
                "Finalize Failed",
                err?.response?.data?.detail || "Please retry."
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  }

  function openPdf() {
    const url = getReportPdfUrl(inspectionId);
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Could not open PDF report.")
    );
  }

  function openDocx() {
    const url = getReportDocxUrl(inspectionId);
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Could not download Word document.")
    );
  }

  const outcomeKey = inspection?.outcome || "inconclusive";
  const outcomeMeta = OutcomeConfig[outcomeKey] || OutcomeConfig.inconclusive;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bgCard} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ gap: Spacing.md }}>
            <SkeletonBlock height={80} borderRadius={Radius.lg} />
            <SkeletonBlock height={40} borderRadius={Radius.md} />
            <DeclarationSkeleton />
            <DeclarationSkeleton />
          </View>
        ) : inspection ? (
          <>
            {/* Outcome Banner */}
            <View
              style={[
                styles.outcomeBanner,
                {
                  backgroundColor: outcomeMeta.bg,
                  borderColor: outcomeMeta.border,
                },
              ]}
            >
              <View>
                <Text style={styles.outcomeAgency}>STATUTORY COMPLIANCE VERDICT</Text>
                <Text
                  style={[styles.outcomeValue, { color: outcomeMeta.color }]}
                >
                  {outcomeMeta.icon} {outcomeMeta.label.toUpperCase()}
                </Text>
              </View>
              <StatusBadge status={inspection.status} size="sm" />
            </View>

            {/* Dossier Meta Card */}
            <View style={styles.metaCard}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Dossier Number</Text>
                <Text style={styles.metaValue}>{inspection.inspection_number}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Commodity</Text>
                <Text style={styles.metaValueHighlight}>
                  {inspection.product?.name || "Packaged Commodity"}
                </Text>
              </View>
              {inspection.product?.barcode && (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>EAN-13 Barcode</Text>
                  <Text style={styles.metaValueMono}>
                    {inspection.product.barcode}
                  </Text>
                </View>
              )}
            </View>

            {/* Statutory Violations Section */}
            <SectionHeader
              title="Statutory Rule Violations"
              count={inspection.violations?.length || 0}
            />

            {inspection.violations && inspection.violations.length > 0 ? (
              inspection.violations.map((v) => {
                const isFail = v.result === "fail";
                return (
                  <View
                    key={v.id}
                    style={[
                      styles.violationCard,
                      {
                        borderLeftColor: isFail
                          ? Colors.nonCompliant
                          : Colors.partialCompliant,
                      },
                    ]}
                  >
                    <View style={styles.violationBody}>
                      <View style={styles.violationHeader}>
                        <Text style={styles.violationRuleCode}>
                          {v.rule?.code || "STATUTORY_VIOLATION"}
                        </Text>
                        <Text
                          style={[
                            styles.violationResultBadge,
                            {
                              color: isFail
                                ? Colors.nonCompliant
                                : Colors.partialCompliant,
                            },
                          ]}
                        >
                          {v.result.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.violationTitle}>
                        {v.rule?.title || "Mandatory Package Declaration Standard"}
                      </Text>
                      <Text style={styles.violationCitation}>
                        Ref: {v.rule?.section_reference || "Rule 6, LM(PC) Rules 2011"}
                      </Text>
                      <Text style={styles.violationExplanation}>
                        {v.explanation}
                      </Text>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  ✓ No statutory non-compliance flagged. All mandatory declarations satisfy Legal Metrology standards.
                </Text>
              </View>
            )}

            {/* Declarations Extraction Section */}
            <SectionHeader
              title="Extracted Package Declarations"
              count={inspection.declarations?.length || 0}
            />

            {inspection.declarations && inspection.declarations.length > 0 ? (
              inspection.declarations.map((d) => {
                const isEditing = editingId === d.id;
                return (
                  <View key={d.id} style={styles.declCard}>
                    <View style={styles.declLeft}>
                      <Text style={styles.declLabel}>{d.field_label}</Text>
                      {isEditing ? (
                        <TextInput
                          style={styles.editInput}
                          value={editValue}
                          onChangeText={setEditValue}
                          autoFocus
                        />
                      ) : (
                        <Text style={styles.declValue}>
                          {d.normalized_value || "(Not Declared)"}
                        </Text>
                      )}
                      <View style={styles.declMeta}>
                        <Text style={styles.confText}>
                          Confidence: {Math.round(d.confidence || 0)}%
                        </Text>
                        {d.review_status && (
                          <Text style={styles.reviewStatusText}>
                            • {d.review_status.replace("_", " ")}
                          </Text>
                        )}
                      </View>
                    </View>

                    <View style={styles.declActions}>
                      {isEditing ? (
                        <>
                          <TouchableOpacity
                            style={styles.saveBtn}
                            onPress={() => saveEdit(d.id)}
                          >
                            <Text style={styles.saveBtnText}>Save</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => setEditingId(null)}
                          >
                            <Text style={styles.cancelBtnText}>✕</Text>
                          </TouchableOpacity>
                        </>
                      ) : (
                        <TouchableOpacity
                          style={styles.editBtn}
                          onPress={() => {
                            setEditingId(d.id);
                            setEditValue(d.normalized_value || "");
                          }}
                        >
                          <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  No declarations extracted yet. Capture photographs and run AI analysis.
                </Text>
              </View>
            )}

            {/* Export Official Reports Card */}
            <View style={styles.exportSection}>
              <Text style={styles.exportTitle}>
                OFFICIAL STATUTORY NOTICES & REPORTS
              </Text>
              <View style={styles.exportRow}>
                <TouchableOpacity style={styles.pdfBtn} onPress={openPdf}>
                  <Text style={styles.pdfBtnText}>📄 Download PDF Notice</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.docxBtn} onPress={openDocx}>
                  <Text style={styles.docxBtnText}>📝 Editable Word (.docx)</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Finalize Record Button */}
            <TouchableOpacity
              style={[
                styles.finalizeBtn,
                inspection.status === "finalized" && styles.finalizeBtnDone,
              ]}
              onPress={handleFinalize}
              disabled={inspection.status === "finalized" || busy}
              activeOpacity={0.88}
            >
              <Text style={styles.finalizeBtnText}>
                {inspection.status === "finalized"
                  ? "✓ Record Sealed & Archived in Registry"
                  : "Seal Official Inspection Record"}
              </Text>
            </TouchableOpacity>
          </>
        ) : null}
      </ScrollView>

      <LoadingOverlay visible={busy} message="Processing" subMessage={busyMsg} />
    </SafeAreaView>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  badge: {
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeText: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  outcomeBanner: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  outcomeAgency: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1,
  },
  outcomeValue: {
    fontSize: Typography.xl,
    fontWeight: Typography.extrabold,
    marginTop: 2,
  },

  metaCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  metaLabel: { color: Colors.textMuted, fontSize: Typography.xs },
  metaValue: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  metaValueHighlight: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  metaValueMono: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontFamily: "monospace",
  },

  emptyCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    color: Colors.compliant,
    fontSize: Typography.sm,
    lineHeight: 20,
  },

  violationCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 4,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  violationBody: { flex: 1 },
  violationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  violationRuleCode: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  violationResultBadge: {
    fontSize: Typography.xxs,
    fontWeight: Typography.extrabold,
  },
  violationTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginBottom: 2,
  },
  violationCitation: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginBottom: 4,
  },
  violationExplanation: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 16,
  },

  declCard: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    alignItems: "center",
  },
  declLeft: { flex: 1 },
  declLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  declValue: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    marginTop: 2,
  },
  declMeta: { flexDirection: "row", marginTop: 4 },
  confText: { color: Colors.textMuted, fontSize: Typography.xxs },
  reviewStatusText: { color: Colors.accentLight, fontSize: Typography.xxs, marginLeft: 4 },

  declActions: { flexDirection: "row", gap: 6, marginLeft: 8 },
  editBtn: {
    backgroundColor: Colors.bgMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  editBtnText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  saveBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  saveBtnText: { color: "#FFF", fontSize: Typography.xs, fontWeight: Typography.bold },
  cancelBtn: {
    backgroundColor: Colors.bgMuted,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  cancelBtnText: { color: Colors.textMuted, fontSize: Typography.xs },
  editInput: {
    backgroundColor: Colors.bgMuted,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    padding: 6,
    borderRadius: Radius.sm,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },

  exportSection: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exportTitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
  },
  exportRow: { flexDirection: "row", gap: Spacing.sm },
  pdfBtn: {
    flex: 1,
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  pdfBtnText: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  docxBtn: {
    flex: 1,
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  docxBtnText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  finalizeBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: "center",
    marginTop: Spacing.xl,
    ...Shadow.glowAccent,
  },
  finalizeBtnDone: {
    backgroundColor: Colors.compliantBg,
    borderWidth: 1,
    borderColor: Colors.compliantBorder,
  },
  finalizeBtnText: {
    color: "#FFF",
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
});
