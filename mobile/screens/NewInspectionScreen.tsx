/**
 * NirikshanAI — New Statutory Inspection Initiation Screen
 *
 * Professional GovTech Form:
 * - Live Optical Barcode Scanner (`CameraView`) with instant registry auto-fill
 * - Package identity, category, and premises location tracking
 * - Direct routing to Live Multi-Surface Camera Viewfinder
 */
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { RootStackParamList, MainTabParamList } from "../App";
import { createInspection, lookupProductByBarcode } from "../lib/api";
import { ScanModal } from "../components/ScanModal";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "NewInspection">,
  NativeStackScreenProps<RootStackParamList>
>;

export default function NewInspectionScreen({ navigation }: Props) {
  const [productName, setProductName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [locationNote, setLocationNote] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  async function handleScanned(code: string) {
    setBarcode(code);
    setShowScanner(false);
    try {
      const match = await lookupProductByBarcode(code);
      if (match && match.name) {
        setProductName(match.name);
      }
    } catch {
      // Manual input fallback
    }
  }

  async function handleCreate() {
    if (!productName.trim()) {
      Alert.alert(
        "Commodity Name Required",
        "Please enter the packaged product name to initiate inspection."
      );
      return;
    }
    setLoading(true);
    try {
      const inspection = await createInspection({
        product_name: productName.trim(),
        barcode: barcode.trim() || undefined,
        location_note: locationNote.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      // Navigate to the Root Stack "Capture" screen
      (navigation as any).navigate("Capture", { inspectionId: inspection.id });
    } catch (err: any) {
      Alert.alert(
        "Initiation Error",
        err?.response?.data?.detail || "Connection failure. Please ensure your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bgCard} />

      <View style={styles.header}>
        <Text style={styles.headerAgency}>STATUTORY DOSSIER CREATION</Text>
        <Text style={styles.headerTitle}>New Commodity Inspection</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Card: Commodity Identification */}
          <View style={styles.card}>
            <Text style={styles.cardHeaderTitle}>COMMODITY IDENTIFICATION</Text>

            <FieldLabel label="Product / Brand Name" required />
            <TextInput
              style={[
                styles.input,
                focusedField === "name" && styles.inputFocused,
              ]}
              placeholder="e.g. Fortune Sunlite Refined Sunflower Oil 1L"
              placeholderTextColor={Colors.textMuted}
              value={productName}
              onChangeText={setProductName}
              onFocus={() => setFocusedField("name")}
              onBlur={() => setFocusedField(null)}
            />

            <FieldLabel label="Barcode / EAN-13" hint="Optical scan or manual" />
            <View style={styles.barcodeRow}>
              <TextInput
                style={[
                  styles.input,
                  styles.barcodeInput,
                  focusedField === "barcode" && styles.inputFocused,
                ]}
                placeholder="e.g. 8901234567890"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
                value={barcode}
                onChangeText={setBarcode}
                onFocus={() => setFocusedField("barcode")}
                onBlur={() => setFocusedField(null)}
              />
              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => setShowScanner(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.scanBtnIcon}>📷</Text>
                <Text style={styles.scanBtnText}>Scan Code</Text>
              </TouchableOpacity>
            </View>

            {barcode ? (
              <View style={styles.scannedBadge}>
                <Text style={styles.scannedBadgeText}>
                  ✓ EAN Barcode Attached: {barcode}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Card: Premises & Location */}
          <View style={styles.card}>
            <Text style={styles.cardHeaderTitle}>PREMISES & JURISDICTION</Text>

            <FieldLabel label="Retail Store / Warehouse Location" />
            <TextInput
              style={[
                styles.input,
                focusedField === "loc" && styles.inputFocused,
              ]}
              placeholder="e.g. HyperMarket, Indiranagar, Bengaluru, Karnataka"
              placeholderTextColor={Colors.textMuted}
              value={locationNote}
              onChangeText={setLocationNote}
              onFocus={() => setFocusedField("loc")}
              onBlur={() => setFocusedField(null)}
            />

            <FieldLabel label="Officer Observations / Case Notes" hint="Optional" />
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                focusedField === "notes" && styles.inputFocused,
              ]}
              placeholder="Record batch identifiers, packaging anomalies, or sampling notes..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={3}
              value={notes}
              onChangeText={setNotes}
              onFocus={() => setFocusedField("notes")}
              onBlur={() => setFocusedField(null)}
            />
          </View>

          {/* Statutory Enforcement Notice */}
          <View style={styles.legalNotice}>
            <Text style={styles.legalText}>
              ⚖️ Inspections are logged under Section 18/36 of the Legal Metrology Act, 2009.
              Next step opens the live camera to capture Front, Back, and MRP declaration panels.
            </Text>
          </View>

          {/* Launch Camera Button */}
          <TouchableOpacity
            style={[
              styles.createBtn,
              !productName.trim() && styles.createBtnDisabled,
            ]}
            onPress={handleCreate}
            disabled={loading}
            activeOpacity={0.88}
          >
            <Text style={styles.createBtnText}>
              Proceed to Camera Viewfinder  →
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <ScanModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onScanned={handleScanned}
      />
      <LoadingOverlay
        visible={loading}
        message="Initializing Inspection Record"
        subMessage="Assigning Dossier Number & Linking Rulebook..."
      />
    </SafeAreaView>
  );
}

function FieldLabel({
  label,
  hint,
  required,
}: {
  label: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <View style={fieldStyles.row}>
      <Text style={fieldStyles.label}>
        {label}
        {required ? <Text style={fieldStyles.req}> *</Text> : null}
      </Text>
      {hint ? <Text style={fieldStyles.hint}>{hint}</Text> : null}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    marginTop: 12,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  req: { color: Colors.nonCompliant },
  hint: { color: Colors.textMuted, fontSize: Typography.xxs },
});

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
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardHeaderTitle: {
    color: Colors.accentLight,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },

  input: {
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
  },
  inputFocused: {
    borderColor: Colors.accentLight,
    backgroundColor: Colors.bgElevated,
  },
  barcodeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  barcodeInput: { flex: 1 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  scanBtnIcon: { marginRight: 6, fontSize: 14 },
  scanBtnText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  scannedBadge: {
    backgroundColor: Colors.compliantBg,
    borderWidth: 1,
    borderColor: Colors.compliantBorder,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    marginTop: Spacing.sm,
  },
  scannedBadgeText: {
    color: Colors.compliant,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },

  textArea: {
    height: 75,
    textAlignVertical: "top",
  },

  legalNotice: {
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accentGlow,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  legalText: {
    color: Colors.textSecondary,
    fontSize: Typography.xxs,
    lineHeight: 16,
  },

  createBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: "center",
    ...Shadow.glowAccent,
  },
  createBtnDisabled: {
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  createBtnText: {
    color: "#FFF",
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
});
