/**
 * CaptureScreen — Image capture + upload + AI analysis trigger.
 *
 * Features:
 * - Surface selector (Front / Back / Side / Close-up)
 * - Camera button (live expo-camera) or Gallery
 * - Per-image thumbnail with surface label
 * - Upload progress via LoadingOverlay
 * - Step progress indicator (Capture → Upload → Analyze)
 * - Analysis triggers backend OCR + rule engine
 */
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { uploadImage, analyzeInspection } from "../lib/api";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Capture">;

const SURFACES = ["front", "back", "side", "label_closeup"] as const;
type SurfaceType = typeof SURFACES[number];

const SURFACE_LABELS: Record<SurfaceType, string> = {
  front: "Front",
  back: "Back",
  side: "Side",
  label_closeup: "Label Close-up",
};
const SURFACE_ICONS: Record<SurfaceType, string> = {
  front: "🔵",
  back: "🟣",
  side: "🟡",
  label_closeup: "🔎",
};

interface CapturedImage {
  uri: string;
  surface: SurfaceType;
  uploaded: boolean;
}

const ANALYSIS_STEPS = ["Capture", "Upload", "Analyze", "Review"];

export default function CaptureScreen({ route, navigation }: Props) {
  const { inspectionId } = route.params;
  const [images, setImages] = useState<CapturedImage[]>([]);
  const [selectedSurface, setSelectedSurface] = useState<SurfaceType>("front");
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  async function pickFromCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Required", "Camera access is needed to capture product images.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.85, allowsEditing: false });
    if (!result.canceled) {
      await handleUpload(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.85, allowsEditing: false });
    if (!result.canceled) {
      await handleUpload(result.assets[0].uri);
    }
  }

  async function handleUpload(uri: string) {
    setUploading(true);
    setUploadMsg(`Uploading ${SURFACE_LABELS[selectedSurface]} image…`);
    try {
      await uploadImage(inspectionId, uri, selectedSurface);
      setImages((prev) => [...prev, { uri, surface: selectedSurface, uploaded: true }]);
      // Auto-advance surface
      const idx = SURFACES.indexOf(selectedSurface);
      if (idx < SURFACES.length - 1) {
        setSelectedSurface(SURFACES[idx + 1]);
      }
    } catch (err: any) {
      Alert.alert("Upload Failed", err?.response?.data?.detail || "Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleAnalyze() {
    if (images.length === 0) {
      Alert.alert("No Images", "Capture at least one image before running analysis.");
      return;
    }
    setAnalyzing(true);
    try {
      await analyzeInspection(inspectionId);
      navigation.replace("Review", { inspectionId });
    } catch (err: any) {
      Alert.alert("Analysis Failed", err?.response?.data?.detail || "Check your connection and try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  const step = images.length === 0 ? 0 : analyzing ? 2 : 1;

  return (
    <View style={styles.root}>
      {/* Step Indicator */}
      <View style={styles.stepsRow}>
        {ANALYSIS_STEPS.map((s, i) => (
          <View key={s} style={styles.stepItem}>
            <View style={[styles.stepDot, i <= step && styles.stepDotActive]}>
              <Text style={[styles.stepDotText, i <= step && styles.stepDotTextActive]}>
                {i < step ? "✓" : `${i + 1}`}
              </Text>
            </View>
            {i < ANALYSIS_STEPS.length - 1 && (
              <View style={[styles.stepLine, i < step && styles.stepLineActive]} />
            )}
          </View>
        ))}
      </View>
      <View style={styles.stepLabels}>
        {ANALYSIS_STEPS.map((s) => (
          <Text key={s} style={styles.stepLabel}>{s}</Text>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Surface Selector */}
        <Text style={styles.sectionTitle}>Image Surface</Text>
        <View style={styles.surfaceRow}>
          {SURFACES.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.surfaceBtn, selectedSurface === s && styles.surfaceBtnActive]}
              onPress={() => setSelectedSurface(s)}
              activeOpacity={0.85}
            >
              <Text style={styles.surfaceIcon}>{SURFACE_ICONS[s]}</Text>
              <Text style={[styles.surfaceLabel, selectedSurface === s && styles.surfaceLabelActive]}>
                {SURFACE_LABELS[s]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Hint */}
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            📸 Capture all panels containing declarations: MRP, net quantity, manufacturer name/address, consumer care, date of manufacture, country of origin.
          </Text>
        </View>

        {/* Captured images preview */}
        {images.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Captured Images ({images.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbScroll}>
              {images.map((img, idx) => (
                <View key={idx} style={styles.thumbWrap}>
                  <Image source={{ uri: img.uri }} style={styles.thumb} />
                  <View style={styles.thumbLabel}>
                    <Text style={styles.thumbLabelText}>{SURFACE_LABELS[img.surface]}</Text>
                  </View>
                  {img.uploaded && (
                    <View style={styles.uploadedBadge}>
                      <Text style={styles.uploadedBadgeText}>✓</Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {/* Action Buttons */}
        <Text style={styles.sectionTitle}>Capture {SURFACE_LABELS[selectedSurface]}</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.cameraBtn}
            onPress={pickFromCamera}
            disabled={uploading}
            activeOpacity={0.85}
          >
            <Text style={styles.cameraBtnIcon}>📷</Text>
            <Text style={styles.cameraBtnText}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.galleryBtn}
            onPress={pickFromGallery}
            disabled={uploading}
            activeOpacity={0.85}
          >
            <Text style={styles.galleryBtnIcon}>🖼</Text>
            <Text style={styles.galleryBtnText}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Run Analysis */}
        <TouchableOpacity
          style={[styles.analyzeBtn, (images.length === 0 || analyzing) && styles.analyzeBtnDisabled]}
          onPress={handleAnalyze}
          disabled={images.length === 0 || analyzing}
          activeOpacity={0.85}
        >
          <Text style={styles.analyzeBtnText}>
            {images.length === 0
              ? "Capture at least 1 image"
              : `Run AI Analysis  →  (${images.length} image${images.length > 1 ? "s" : ""})`}
          </Text>
        </TouchableOpacity>

        <View style={styles.aiDisclaimer}>
          <Text style={styles.aiDisclaimerText}>
            🤖 AI performs OCR + field extraction + rule evaluation. Results are decision support — final compliance determination remains with the authorised officer.
          </Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <LoadingOverlay
        visible={uploading}
        message="Uploading Image"
        subMessage={uploadMsg}
      />
      <LoadingOverlay
        visible={analyzing}
        message="Running AI Analysis"
        subMessage="OCR → Field Extraction → Rule Evaluation…"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },

  // Steps
  stepsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  stepItem: { flexDirection: "row", alignItems: "center" },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.bgMuted,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  stepDotText: { color: Colors.textMuted, fontSize: Typography.xs, fontWeight: Typography.bold },
  stepDotTextActive: { color: "#fff" },
  stepLine: { width: 40, height: 2, backgroundColor: Colors.border },
  stepLineActive: { backgroundColor: Colors.accent },
  stepLabels: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    paddingTop: 4,
  },
  stepLabel: { color: Colors.textMuted, fontSize: 9, textAlign: "center", width: 60 },

  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
  },

  // Surface selector
  surfaceRow: { flexDirection: "row", gap: 8 },
  surfaceBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    alignItems: "center",
    gap: 4,
  },
  surfaceBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentGlow,
  },
  surfaceIcon: { fontSize: 18 },
  surfaceLabel: { color: Colors.textSecondary, fontSize: Typography.xs, textAlign: "center" },
  surfaceLabelActive: { color: Colors.accentLight, fontWeight: Typography.semibold },

  // Hint
  hint: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hintText: { color: Colors.textSecondary, fontSize: Typography.xs, lineHeight: 17 },

  // Thumbnails
  thumbScroll: { marginBottom: 8 },
  thumbWrap: {
    marginRight: 10,
    position: "relative",
  },
  thumb: {
    width: 90,
    height: 90,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgMuted,
  },
  thumbLabel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: Radius.md,
    paddingVertical: 3,
    alignItems: "center",
  },
  thumbLabelText: { color: "#fff", fontSize: 9, fontWeight: Typography.semibold },
  uploadedBadge: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.compliant,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadedBadgeText: { color: "#fff", fontSize: 10, fontWeight: Typography.bold },

  // Action buttons
  actionRow: { flexDirection: "row", gap: 10 },
  cameraBtn: {
    flex: 1,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
    ...Shadow.accent,
  },
  cameraBtnIcon: { fontSize: 22 },
  cameraBtnText: { color: "#fff", fontWeight: Typography.semibold, fontSize: Typography.sm },

  galleryBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  galleryBtnIcon: { fontSize: 22 },
  galleryBtnText: { color: Colors.textSecondary, fontWeight: Typography.medium, fontSize: Typography.sm },

  // Analyze
  analyzeBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.compliant,
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: "center",
  },
  analyzeBtnDisabled: { opacity: 0.35 },
  analyzeBtnText: { color: "#fff", fontSize: Typography.md, fontWeight: Typography.semibold },

  aiDisclaimer: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: "rgba(59,130,246,0.05)",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentGlow,
  },
  aiDisclaimerText: { color: Colors.textSecondary, fontSize: Typography.xs, lineHeight: 17 },
});
