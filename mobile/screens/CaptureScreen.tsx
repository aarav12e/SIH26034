/**
 * NirikshanAI — Executive Multi-Surface Inspection Camera & Capture Screen
 *
 * Professional Features:
 * - In-app Live Viewfinder with statutory declaration targeting guidelines
 * - High-precision Shutter Capture Button with concentric glowing outer ring
 * - Auto-Surface Sequencer (Front → Back → Side → Close-up)
 * - Gallery upload fallback
 * - Real-time upload progress with Cloudinary storage
 * - Instant AI Statutory Analysis trigger
 */
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  Modal,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { uploadImage, analyzeInspection } from "../lib/api";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const FINDER_WIDTH = SCREEN_W * 0.82;
const FINDER_HEIGHT = SCREEN_W * 0.82 * 1.35;

type Props = NativeStackScreenProps<RootStackParamList, "Capture">;

const SURFACES = ["front", "back", "side", "label_closeup"] as const;
type SurfaceType = (typeof SURFACES)[number];

const SURFACE_LABELS: Record<SurfaceType, string> = {
  front: "Front Panel",
  back: "Back / Nutrition Panel",
  side: "Side Panel",
  label_closeup: "MRP & Date Close-up",
};

const SURFACE_CODES: Record<SurfaceType, string> = {
  front: "F-01",
  back: "B-02",
  side: "S-03",
  label_closeup: "C-04",
};

interface CapturedImage {
  uri: string;
  surface: SurfaceType;
  uploaded: boolean;
}

const ANALYSIS_STEPS = ["Target", "Capture", "Verify", "AI Engine"];

export default function CaptureScreen({ route, navigation }: Props) {
  const { inspectionId } = route.params;
  const [images, setImages] = useState<CapturedImage[]>([]);
  const [selectedSurface, setSelectedSurface] = useState<SurfaceType>("front");
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  // Live Camera Viewfinder Modal
  const [cameraVisible, setCameraVisible] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const cameraRef = useRef<any>(null);
  const [permission, requestPermission] = useCameraPermissions();

  async function openLiveCamera() {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          "Camera Permission Required",
          "NirikshanAI requires camera access to inspect packaged commodities."
        );
        return;
      }
    }
    setCameraVisible(true);
  }

  async function handleShutterClick() {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.88,
        skipProcessing: false,
      });
      if (photo?.uri) {
        setCameraVisible(false);
        await handleUpload(photo.uri);
      }
    } catch (err: any) {
      Alert.alert("Capture Error", "Could not capture frame. Please try again.");
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.88,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      await handleUpload(result.assets[0].uri);
    }
  }

  async function handleUpload(uri: string) {
    setUploading(true);
    setUploadMsg(`Securing ${SURFACE_LABELS[selectedSurface]}...`);
    try {
      await uploadImage(inspectionId, uri, selectedSurface);
      setImages((prev) => [
        ...prev,
        { uri, surface: selectedSurface, uploaded: true },
      ]);
      // Auto-advance to the next statutory surface
      const idx = SURFACES.indexOf(selectedSurface);
      if (idx < SURFACES.length - 1) {
        setSelectedSurface(SURFACES[idx + 1]);
      }
    } catch (err: any) {
      Alert.alert(
        "Upload Failed",
        err?.response?.data?.detail || "Check network connection and retry."
      );
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleAnalyze() {
    if (images.length === 0) {
      Alert.alert(
        "No Photographs",
        "Capture at least one panel before executing compliance analysis."
      );
      return;
    }
    setAnalyzing(true);
    try {
      await analyzeInspection(inspectionId);
      navigation.replace("Review", { inspectionId });
    } catch (err: any) {
      Alert.alert(
        "Analysis Error",
        err?.response?.data?.detail || "Server analysis error. Check connection."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  const currentStep = images.length === 0 ? 0 : analyzing ? 3 : 2;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      {/* Top Protocol Progress */}
      <View style={styles.protocolHeader}>
        <View style={styles.protocolBadges}>
          <Text style={styles.protocolTitle}>STATUTORY EVIDENCE PROTOCOL</Text>
          <Text style={styles.protocolId}>LM-PC-2011</Text>
        </View>
        <View style={styles.stepsBar}>
          {ANALYSIS_STEPS.map((s, idx) => (
            <View key={s} style={styles.stepBlock}>
              <View
                style={[
                  styles.stepIndicator,
                  idx <= currentStep && styles.stepIndicatorActive,
                  idx < currentStep && styles.stepIndicatorDone,
                ]}
              >
                <Text
                  style={[
                    styles.stepNumber,
                    idx <= currentStep && styles.stepNumberActive,
                  ]}
                >
                  {idx < currentStep ? "✓" : `${idx + 1}`}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  idx <= currentStep && styles.stepLabelActive,
                ]}
              >
                {s}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Surface Selection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>TARGET PACKAGE SURFACE</Text>
            <Text style={styles.cardCount}>
              {images.length} / 4 PANELS CAPTURED
            </Text>
          </View>
          <View style={styles.surfaceGrid}>
            {SURFACES.map((s) => {
              const isCaptured = images.some((img) => img.surface === s);
              const isSelected = selectedSurface === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.surfacePill,
                    isSelected && styles.surfacePillActive,
                    isCaptured && styles.surfacePillCaptured,
                  ]}
                  onPress={() => setSelectedSurface(s)}
                  activeOpacity={0.8}
                >
                  <View style={styles.surfacePillTop}>
                    <Text
                      style={[
                        styles.surfaceCode,
                        isSelected && styles.surfaceCodeActive,
                      ]}
                    >
                      {SURFACE_CODES[s]}
                    </Text>
                    {isCaptured && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.surfacePillTitle,
                      isSelected && styles.surfacePillTitleActive,
                    ]}
                  >
                    {SURFACE_LABELS[s]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Primary Camera Action Card */}
        <View style={styles.actionCard}>
          <View style={styles.targetBanner}>
            <Text style={styles.targetBannerText}>
              Align {SURFACE_LABELS[selectedSurface]} with sharp focus
            </Text>
          </View>

          {/* Dedicated Big Camera Launch Trigger */}
          <TouchableOpacity
            style={styles.primaryCameraTrigger}
            onPress={openLiveCamera}
            activeOpacity={0.88}
          >
            <View style={styles.shutterRingOuter}>
              <View style={styles.shutterRingInner}>
                <Text style={styles.shutterIcon}>📷</Text>
              </View>
            </View>
            <View style={styles.cameraTriggerTextCol}>
              <Text style={styles.cameraTriggerHeading}>
                Open Inspection Camera
              </Text>
              <Text style={styles.cameraTriggerSub}>
                Auto-framing with Tesseract & PaddleOCR alignment
              </Text>
            </View>
          </TouchableOpacity>

          {/* Quick Secondary Actions */}
          <View style={styles.secondaryRow}>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={pickFromGallery}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryBtnIcon}>🖼️</Text>
              <Text style={styles.secondaryBtnText}>Select from Photos</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Captured Surfaces Reel */}
        {images.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>EVIDENCE PHOTOGRAPHS</Text>
              <Text style={styles.cardCount}>{images.length} READY</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.reelContent}
            >
              {images.map((img, idx) => (
                <View key={idx} style={styles.reelItem}>
                  <Image source={{ uri: img.uri }} style={styles.reelImage} />
                  <View style={styles.reelBadge}>
                    <Text style={styles.reelBadgeText}>
                      {SURFACE_CODES[img.surface]}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removeBadge}
                    onPress={() => removeImage(idx)}
                  >
                    <Text style={styles.removeBadgeText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Run AI Analysis CTA */}
        <TouchableOpacity
          style={[
            styles.executeButton,
            (images.length === 0 || analyzing) && styles.executeButtonDisabled,
          ]}
          onPress={handleAnalyze}
          disabled={images.length === 0 || analyzing}
          activeOpacity={0.88}
        >
          <Text style={styles.executeButtonText}>
            {images.length === 0
              ? "Capture Package Panel to Continue"
              : `Execute AI Compliance Analysis (${images.length} Panel${
                  images.length > 1 ? "s" : ""
                })`}
          </Text>
        </TouchableOpacity>

        {/* Legal Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            ⚖️ Statutory Rule Engine v2026.1 • Legal Metrology Act, 2009. Automated
            findings serve as decision support for Authorized Enforcement Officers.
          </Text>
        </View>
      </ScrollView>

      {/* Fullscreen Live Camera Viewfinder Modal */}
      <Modal
        visible={cameraVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setCameraVisible(false)}
      >
        <SafeAreaView style={styles.cameraModalRoot}>
          <StatusBar barStyle="light-content" backgroundColor="#000" />
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFillObject}
            facing="back"
            enableTorch={torchOn}
          />

          {/* Viewfinder Framing Overlay */}
          <View style={styles.viewfinderOverlay}>
            {/* Top Bar */}
            <View style={styles.cameraTopBar}>
              <TouchableOpacity
                style={styles.cameraIconBtn}
                onPress={() => setCameraVisible(false)}
              >
                <Text style={styles.cameraIconBtnText}>✕ Close</Text>
              </TouchableOpacity>

              <View style={styles.cameraActiveSurfacePill}>
                <Text style={styles.cameraActiveSurfaceText}>
                  {SURFACE_LABELS[selectedSurface]}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.cameraIconBtn,
                  torchOn && styles.cameraIconBtnActive,
                ]}
                onPress={() => setTorchOn(!torchOn)}
              >
                <Text style={styles.cameraIconBtnText}>
                  {torchOn ? "🔦 ON" : "🔦 OFF"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Center Target Box */}
            <View style={styles.centerTargetWrapper}>
              <View style={styles.reticleBox}>
                <View style={[styles.cornerBracket, styles.topLeft]} />
                <View style={[styles.cornerBracket, styles.topRight]} />
                <View style={[styles.cornerBracket, styles.bottomLeft]} />
                <View style={[styles.cornerBracket, styles.bottomRight]} />

                <Text style={styles.reticlePrompt}>
                  ALIGN DECLARATIONS INSIDE FRAME
                </Text>
                <Text style={styles.reticleSub}>
                  MRP • Net Quantity • Mfg Date • Address
                </Text>
              </View>
            </View>

            {/* Bottom Controls Bar */}
            <View style={styles.cameraBottomBar}>
              {/* Surface Quick Switcher */}
              <View style={styles.bottomSurfaceRow}>
                {SURFACES.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.bottomSurfaceChip,
                      selectedSurface === s && styles.bottomSurfaceChipActive,
                    ]}
                    onPress={() => setSelectedSurface(s)}
                  >
                    <Text
                      style={[
                        styles.bottomSurfaceChipText,
                        selectedSurface === s &&
                          styles.bottomSurfaceChipTextActive,
                      ]}
                    >
                      {SURFACE_CODES[s]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Shutter Capture Button */}
              <View style={styles.shutterContainer}>
                <TouchableOpacity
                  style={styles.mainShutterButton}
                  onPress={handleShutterClick}
                  activeOpacity={0.7}
                >
                  <View style={styles.mainShutterInner} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      <LoadingOverlay
        visible={uploading}
        message="Securing Photograph"
        subMessage={uploadMsg}
      />
      <LoadingOverlay
        visible={analyzing}
        message="Executing Statutory Rule Engine"
        subMessage="Extracting Declarations & Measuring Character Heights..."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },

  // Header & Steps
  protocolHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  protocolBadges: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  protocolTitle: {
    color: Colors.accentLight,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1.2,
  },
  protocolId: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.semibold,
  },
  stepsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: Spacing.xs,
  },
  stepBlock: { alignItems: "center", width: "22%" },
  stepIndicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.bgMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 4,
  },
  stepIndicatorActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accentLight,
  },
  stepIndicatorDone: {
    backgroundColor: Colors.compliant,
    borderColor: Colors.compliant,
  },
  stepNumber: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },
  stepNumberActive: { color: "#FFF" },
  stepLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.medium,
  },
  stepLabelActive: { color: Colors.textPrimary },

  // Card Structure
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  cardLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
  },
  cardCount: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },

  // Surface Grid
  surfaceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  surfacePill: {
    width: "48%",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  surfacePillActive: {
    borderColor: Colors.accentLight,
    backgroundColor: Colors.accentSubtle,
  },
  surfacePillCaptured: {
    borderColor: Colors.compliantBorder,
  },
  surfacePillTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  surfaceCode: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },
  surfaceCodeActive: { color: Colors.accentLight },
  checkMark: { color: Colors.compliant, fontWeight: Typography.bold, fontSize: 13 },
  surfacePillTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  surfacePillTitleActive: { color: "#FFF" },

  // Primary Action Card
  actionCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  targetBanner: {
    backgroundColor: Colors.accentSubtle,
    paddingVertical: 6,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.accentGlow,
  },
  targetBannerText: {
    color: Colors.accentLight,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  primaryCameraTrigger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.accentLight,
    ...Shadow.glowAccent,
  },
  shutterRingOuter: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: Colors.accentLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  shutterRingInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterIcon: { fontSize: 20 },
  cameraTriggerTextCol: { flex: 1 },
  cameraTriggerHeading: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  cameraTriggerSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  secondaryRow: {
    flexDirection: "row",
    marginTop: Spacing.md,
    width: "100%",
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.bgMuted,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryBtnIcon: { marginRight: 6, fontSize: 14 },
  secondaryBtnText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },

  // Reel Content
  reelContent: { paddingVertical: 4 },
  reelItem: { marginRight: Spacing.md, position: "relative" },
  reelImage: {
    width: 84,
    height: 110,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  reelBadge: {
    position: "absolute",
    bottom: 4,
    left: 4,
    backgroundColor: "rgba(15,23,42,0.85)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.xs,
  },
  reelBadgeText: {
    color: Colors.textPrimary,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },
  removeBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.nonCompliant,
    alignItems: "center",
    justifyContent: "center",
  },
  removeBadgeText: { color: "#FFF", fontSize: 10, fontWeight: Typography.bold },

  // Execution Button
  executeButton: {
    backgroundColor: Colors.compliant,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: "center",
    marginTop: Spacing.xl,
    ...Shadow.card,
  },
  executeButtonDisabled: {
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  executeButtonText: {
    color: "#FFF",
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },

  disclaimerBox: { marginTop: Spacing.lg, paddingHorizontal: Spacing.sm },
  disclaimerText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    textAlign: "center",
    lineHeight: 16,
  },

  // Fullscreen Camera Modal Styles
  cameraModalRoot: { flex: 1, backgroundColor: "#000" },
  viewfinderOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  cameraTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  cameraIconBtn: {
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  cameraIconBtnActive: { backgroundColor: Colors.accent },
  cameraIconBtnText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  cameraActiveSurfacePill: {
    backgroundColor: "rgba(37, 99, 235, 0.9)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  cameraActiveSurfaceText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  // Reticle
  centerTargetWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  reticleBox: {
    width: FINDER_WIDTH,
    height: FINDER_HEIGHT,
    position: "relative",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: Spacing.lg,
  },
  cornerBracket: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: Colors.accentLight,
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  reticlePrompt: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.xs,
  },
  reticleSub: {
    color: Colors.accentLight,
    fontSize: Typography.xxs,
    marginTop: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.xs,
  },

  // Bottom Shutter Controls
  cameraBottomBar: {
    backgroundColor: "rgba(10, 15, 26, 0.92)",
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.md,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  bottomSurfaceRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  bottomSurfaceChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 4,
  },
  bottomSurfaceChipActive: {
    backgroundColor: Colors.accent,
  },
  bottomSurfaceChipText: {
    color: "#CBD5E1",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  bottomSurfaceChipTextActive: { color: "#FFF" },

  shutterContainer: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 4,
    borderColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.shutter,
  },
  mainShutterButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  mainShutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.accent,
  },
});
