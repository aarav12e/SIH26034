/**
 * NewInspectionScreen — Form to start a new inspection.
 * Features live barcode scanning via ScanModal + auto-fill.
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
    // Instant lookup from backend product database
    const match = await lookupProductByBarcode(code);
    if (match && match.name) {
      setProductName(match.name);
    }
  }

  async function handleCreate() {
    if (!productName.trim()) {
      Alert.alert("Product Name Required", "Please enter the product name to proceed.");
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
      navigation.replace("Capture", { inspectionId: inspection.id });
    } catch (err: any) {
      Alert.alert(
        "Could Not Create Inspection",
        err?.response?.data?.detail || "Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Section: Product Identity */}
        <SectionHeader icon="📦" title="Product Identity" />

        <FieldLabel label="Product Name" required />
        <TextInput
          style={[styles.input, focusedField === "name" && styles.inputFocused]}
          placeholder="e.g. Maggi Masala Noodles 70g"
          placeholderTextColor={Colors.textMuted}
          value={productName}
          onChangeText={setProductName}
          onFocus={() => setFocusedField("name")}
          onBlur={() => setFocusedField(null)}
        />

        <FieldLabel label="Barcode / EAN" hint="Scan or type manually" />
        <View style={styles.barcodeRow}>
          <TextInput
            style={[styles.input, styles.barcodeInput, focusedField === "barcode" && styles.inputFocused]}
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
            activeOpacity={0.85}
          >
            <Text style={styles.scanBtnIcon}>▣</Text>
            <Text style={styles.scanBtnText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {barcode ? (
          <View style={styles.scannedBadge}>
            <Text style={styles.scannedBadgeText}>✓ Barcode captured: {barcode}</Text>
          </View>
        ) : null}

        {/* Section: Location */}
        <SectionHeader icon="📍" title="Inspection Location" />

        <FieldLabel label="Store / Premises" hint="Name and address" />
        <TextInput
          style={[styles.input, focusedField === "loc" && styles.inputFocused]}
          placeholder="e.g. Super Mart, Sector 12, New Delhi"
          placeholderTextColor={Colors.textMuted}
          value={locationNote}
          onChangeText={setLocationNote}
          onFocus={() => setFocusedField("loc")}
          onBlur={() => setFocusedField(null)}
        />

        <FieldLabel label="Inspector Notes" hint="Optional" />
        <TextInput
          style={[styles.input, styles.textArea, focusedField === "notes" && styles.inputFocused]}
          placeholder="Any additional context for this inspection…"
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
          value={notes}
          onChangeText={setNotes}
          onFocus={() => setFocusedField("notes")}
          onBlur={() => setFocusedField(null)}
        />

        {/* Legal notice */}
        <View style={styles.legalNotice}>
          <Text style={styles.legalText}>
            ⚠ AI findings are decision support only. Final enforcement action remains with authorized Legal Metrology Officers per the Legal Metrology Act, 2009.
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.createBtn, !productName.trim() && styles.createBtnDisabled]}
          onPress={handleCreate}
          disabled={!productName.trim() || loading}
          activeOpacity={0.85}
        >
          <Text style={styles.createBtnText}>Start Inspection  →</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>

      <ScanModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onScanned={handleScanned}
      />
      <LoadingOverlay visible={loading} message="Creating Inspection" subMessage="Setting up your inspection record…" />
    </KeyboardAvoidingView>
  );
}

function SectionHeader({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={sectionStyles.row}>
      <Text style={sectionStyles.icon}>{icon}</Text>
      <Text style={sectionStyles.title}>{title}</Text>
    </View>
  );
}
const sectionStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: Spacing.xxl,
    marginBottom: Spacing.sm,
  },
  icon: { fontSize: 16 },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    letterSpacing: 0.2,
  },
});

function FieldLabel({ label, hint, required }: { label: string; hint?: string; required?: boolean }) {
  return (
    <View style={fieldStyles.row}>
      <Text style={fieldStyles.label}>
        {label}{required ? <Text style={fieldStyles.req}> *</Text> : null}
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
    fontWeight: Typography.medium,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  req: { color: Colors.nonCompliant },
  hint: { color: Colors.textMuted, fontSize: Typography.xs },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },

  input: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    color: Colors.textPrimary,
    fontSize: Typography.base,
  },
  inputFocused: {
    borderColor: Colors.borderFocus,
    backgroundColor: Colors.bgElevated,
  },
  textArea: {
    height: 90,
    textAlignVertical: "top",
    paddingTop: 12,
  },

  barcodeRow: {
    flexDirection: "row",
    gap: 10,
  },
  barcodeInput: {
    flex: 1,
  },
  scanBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    ...Shadow.accent,
  },
  scanBtnIcon: {
    color: "#fff",
    fontSize: 18,
  },
  scanBtnText: {
    color: "#fff",
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },

  scannedBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.compliantBg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.compliant + "40",
  },
  scannedBadgeText: {
    color: Colors.compliant,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },

  legalNotice: {
    marginTop: Spacing.xl,
    padding: Spacing.md,
    backgroundColor: "rgba(245,158,11,0.08)",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
  },
  legalText: {
    color: Colors.partialCompliant,
    fontSize: Typography.xs,
    lineHeight: 17,
  },

  createBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: "center",
    ...Shadow.accent,
  },
  createBtnDisabled: {
    opacity: 0.4,
  },
  createBtnText: {
    color: "#fff",
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    letterSpacing: 0.3,
  },
});
