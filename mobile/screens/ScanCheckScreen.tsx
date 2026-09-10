/**
 * NirikshanAI — Scan & Check (AI Instant Packaging Compliance Scanner)
 *
 * Direct Mobile counterpart to the Web "Scan & Check" engine:
 * - Live Camera Viewfinder with statutory reticle brackets & shutter capture
 * - Gallery / Photo Upload
 * - Instant Demo Commodity Samples (Crispy Chips, Defective Wafers, Mustard Oil)
 * - Real-time AI analysis against Legal Metrology (Packaged Commodities) Rules, 2011
 * - Instant Compliance Verdict: COMPLIANT vs NON-COMPLIANT
 * - Extracted Rule 6 Declarations Breakdown (MRP, Net Qty, USP, Dates, Mfr, Consumer Care)
 * - 1-tap "Save as Official Inspection Dossier" into the database
 */
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
  ActivityIndicator,
  Modal,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { CompositeScreenProps, useFocusEffect } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, MainTabParamList } from "../App";
import {
  quickScanCommodity,
  saveQuickScan,
  QuickScanResult,
  QuickScanField,
  NutriScoreResult,
  getStoredUser,
  UserOut,
} from "../lib/api";
import { Icon } from "../components/Icon";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const RETICLE_W = Math.min(Math.round(SCREEN_W * 0.74), 290);
const RETICLE_H = Math.round(RETICLE_W * 0.86);

type Props = {
  navigation: any;
  route?: any;
};

type ModeTab = "camera" | "gallery" | "sample";

interface DemoSample {
  id: string;
  name: string;
  category: string;
  status: "COMPLIANT" | "NON_COMPLIANT";
  summary: string;
  fields: QuickScanField[];
  nutri_score?: NutriScoreResult;
}

const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "sample_violation_defective_label",
    name: "Defective Label (sample_violation_defective_label.jpg)",
    category: "Sweet Bites Confectionery",
    status: "NON_COMPLIANT",
    summary:
      "Statutory Violations Detected: Missing mandatory Unit Sale Price (Rule 6(1)(e)), Missing postal PIN code on packer address (Rule 6(1)(a)), Missing manufacturing date (Rule 6(1)(c)), and Incomplete customer care contact (Rule 6(1)(f)).",
    nutri_score: {
      grade: "E",
      score: 22,
      category: "UNHEALTHY",
      verdict: "High Sugar & Saturated Fat — Ultra-Processed",
      nutrition_per_100g: {
        energy_kcal: 495,
        sugars_g: 48.5,
        saturated_fat_g: 17.2,
        sodium_mg: 380,
        fiber_g: 0.5,
        proteins_g: 3.2,
      },
      positives: [],
      negatives: [
        "High Added Sugar (48.5g / 100g)",
        "Elevated Saturated Fat (17.2g / 100g)",
        "Ultra-Processed Confectionery",
      ],
      recommendation:
        "Excessive refined sugars and saturated fats. Limit consumption to avoid metabolic health issues.",
    },
    fields: [
      {
        label: "Packer Name & Address",
        value: "Sweet Bites Confectionery (MISSING PIN CODE & ADDRESS)",
        rule: "Rule 6(1)(a) - Complete address & PIN required",
        valid: false,
        explanation: "Packer address lacks mandatory postal PIN code and complete facility address.",
      },
      {
        label: "Net Quantity",
        value: "100 g",
        rule: "Rule 6(1)(b) - Second Schedule SI Units",
        valid: true,
      },
      {
        label: "Month & Year of Mfg",
        value: "NOT DECLARED / MISSING (Only 'Exp: 12/2024' present)",
        rule: "Rule 6(1)(c) - Month & Year of Mfg required",
        valid: false,
        explanation: "Only expiry date is printed. Manufacturing date is mandatory under Rule 6(1)(c).",
      },
      {
        label: "Maximum Retail Price (MRP)",
        value: "₹ 50.00 (Incl. of all taxes)",
        rule: "Rule 6(1)(d) - Inclusive of all taxes",
        valid: true,
      },
      {
        label: "Unit Sale Price (USP)",
        value: "NOT DECLARED / MISSING",
        rule: "Rule 6(1)(e) - Mandatory Unit Sale Price missing",
        valid: false,
        explanation: "Mandatory Unit Sale Price (USP) not declared. Statutory expected rate: ₹ 0.50 per g.",
      },
      {
        label: "Consumer Care Details",
        value: "info@sweetbites.com (MISSING PHONE & ADDRESS)",
        rule: "Rule 6(1)(f) - Complete consumer care details required",
        valid: false,
        explanation: "Telephone number and physical grievance redressal address are missing.",
      },
    ],
  },
  {
    id: "sample_pass_compliant_label",
    name: "Compliant Pouch (sample_pass_compliant_label.jpg)",
    category: "ABC Foods Statutory Pouch",
    status: "COMPLIANT",
    summary:
      "All 6 mandatory statutory declarations under Rule 6 of LM (PC) Rules, 2011 are verified and fully compliant.",
    nutri_score: {
      grade: "A",
      score: -3,
      category: "HEALTHY",
      verdict: "Wholesome & High Dietary Fiber",
      nutrition_per_100g: {
        energy_kcal: 375,
        sugars_g: 1.2,
        saturated_fat_g: 1.1,
        sodium_mg: 15,
        fiber_g: 10.5,
        proteins_g: 13.8,
      },
      positives: [
        "Rich in Dietary Beta-Glucan Fiber (10.5g)",
        "Zero Added Sugars (1.2g natural)",
        "Excellent Plant Protein (13.8g)",
      ],
      negatives: [],
      recommendation:
        "Highly nutritious everyday staple recommended for cardiovascular and metabolic wellness.",
    },
    fields: [
      { label: "Net Quantity", value: "50 g", rule: "Rule 6(1)(b) - Standard SI Units", valid: true },
      { label: "Maximum Retail Price (MRP)", value: "₹ 20.00 (Incl. of all taxes)", rule: "Rule 6(1)(d) - Inclusive of taxes", valid: true },
      { label: "Unit Sale Price (USP)", value: "₹ 0.40 per g", rule: "Rule 6(1)(e) - Mandatory USP declared", valid: true },
      { label: "Mfg & Expiry Dates", value: "Mfg: 01/05/2024 | Exp: 30/10/2024", rule: "Rule 6(1)(c) - Month & Year specified", valid: true },
      { label: "Manufacturer Details", value: "ABC Foods Pvt. Ltd., Okhla Phase III, New Delhi - 110020", rule: "Rule 6(1)(a) - Full name & address with PIN", valid: true },
      { label: "Consumer Care", value: "care@abcfoods.in | 1800-200-1122", rule: "Rule 6(1)(f) - Email & helpline declared", valid: true },
      { label: "Country of Origin", value: "India", rule: "Rule 6(1)(g) - Declared", valid: true },
    ],
  },
  {
    id: "oil-1l",
    name: "Cold-Pressed Mustard Oil (1 Litre)",
    category: "Edible Oils",
    status: "COMPLIANT",
    summary:
      "Full compliance verified. Specific gravity and net volume/mass units strictly comply with Schedule II of Legal Metrology Rules.",
    nutri_score: {
      grade: "D",
      score: 13,
      category: "MODERATE",
      verdict: "Healthy Unsaturated Fats — High Caloric Density",
      nutrition_per_100g: {
        energy_kcal: 900,
        sugars_g: 0,
        saturated_fat_g: 9.0,
        sodium_mg: 0,
        fiber_g: 0,
        proteins_g: 0,
      },
      positives: [
        "Rich in Omega-3 & MUFA Fatty Acids",
        "Zero Added Sugars or Sodium",
        "Cold-pressed unrefined oil",
      ],
      negatives: ["100% Fat / High Caloric Density (900 kcal/100ml)"],
      recommendation:
        "Favorable lipid profile for cooking. Consume in moderation within dietary oil limits (20-30g/day).",
    },
    fields: [
      { label: "Net Quantity", value: "1 L (910 g equivalent)", rule: "Rule 6(1)(b) & Second Schedule", valid: true },
      { label: "Maximum Retail Price (MRP)", value: "₹ 185.00 (Incl. of all taxes)", rule: "Rule 6(1)(d) - Inclusive of taxes", valid: true },
      { label: "Unit Sale Price (USP)", value: "₹ 185.00 per L", rule: "Rule 6(1)(e) - Unit Sale Price compliant", valid: true },
      { label: "Mfg & Expiry Dates", value: "Packed: 10/2024 | Best Before 9 Months", rule: "Rule 6(1)(c) - Valid declaration", valid: true },
      { label: "Manufacturer Details", value: "Kisan Agro Products, Jaipur, Rajasthan - 302013", rule: "Rule 6(1)(a) - Complete address", valid: true },
      { label: "Consumer Care", value: "help@kisanagro.in | 0141-2334455", rule: "Rule 6(1)(f) - Verified", valid: true },
      { label: "Country of Origin", value: "India", rule: "Rule 6(1)(g) - Declared", valid: true },
    ],
  },
];

type SurfaceId = "front" | "back" | "side_left" | "side_right";

interface SurfaceSlot {
  id: SurfaceId;
  label: string;
  tag: string;
  subtitle: string;
  mandatory?: boolean;
}

const PACKAGE_SURFACES: SurfaceSlot[] = [
  { id: "front", label: "Front (PDP)", tag: "PDP", subtitle: "Net Qty, Brand, MRP", mandatory: true },
  { id: "back", label: "Back Panel", tag: "Back", subtitle: "Mfg/Exp, Nutrition, USP" },
  { id: "side_left", label: "Side 1", tag: "Side 1", subtitle: "Packer, PIN, Helpline" },
  { id: "side_right", label: "Side 2", tag: "Side 2", subtitle: "Barcode, Ingredients" },
];

export default function ScanCheckScreen({ navigation, route }: Props) {
  const [currentUser, setCurrentUser] = useState<UserOut | null>(null);
  const [activeTab, setActiveTab] = useState<ModeTab>("camera");
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [savingDossier, setSavingDossier] = useState(false);

  // Determine active role synchronously from route params or cached user
  const routeRole = route?.params?.role;
  const effectiveRole = routeRole || currentUser?.role;
  const isConsumer = effectiveRole === "consumer";

  // Multi-surface packaging state
  const [activeSurface, setActiveSurface] = useState<SurfaceId>("front");
  const [capturedSurfaces, setCapturedSurfaces] = useState<Partial<Record<SurfaceId, string>>>({});
  const capturedCount = Object.keys(capturedSurfaces).filter(
    (k) => !!capturedSurfaces[k as SurfaceId]
  ).length;

  const [scanResult, setScanResult] = useState<QuickScanResult | null>(null);
  const [savedDossierModal, setSavedDossierModal] = useState<{
    inspection_number: string;
    outcome: string;
    commodity_name: string;
    summary: string;
    isConsumer: boolean;
  } | null>(null);

  const handleModalScanAnother = () => {
    setSavedDossierModal(null);
    handleResetScan();
  };

  const handleModalViewCases = () => {
    const isCons = savedDossierModal?.isConsumer;
    setSavedDossierModal(null);
    handleResetScan();
    if (isCons) {
      navigation.navigate("ComplaintsTab" as any);
    } else {
      navigation.navigate("Home" as any);
    }
  };

  const handleModalDismiss = () => {
    setSavedDossierModal(null);
  };

  const cameraRef = useRef<any>(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Refresh current user whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      getStoredUser().then((u) => {
        if (u) setCurrentUser(u);
      });
    }, [])
  );

  useEffect(() => {
    if (activeTab === "camera" && !scanResult) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(scanLineAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scanLineAnim.stopAnimation();
    }
  }, [activeTab, scanResult]);

  async function handleShutterCapture() {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: false,
      });
      if (photo?.uri) {
        const nextSurfaces = { ...capturedSurfaces, [activeSurface]: photo.uri };
        setCapturedSurfaces(nextSurfaces);

        // Auto-advance active surface to next empty slot
        const order: SurfaceId[] = ["front", "back", "side_left", "side_right"];
        const nextEmpty = order.find((s) => s !== activeSurface && !nextSurfaces[s]);
        if (nextEmpty) {
          setActiveSurface(nextEmpty);
        }
      }
    } catch (err: any) {
      Alert.alert("Capture Error", "Failed to snap picture. Please try again.");
    }
  }

  async function handlePickFromGallery() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: false,
        allowsMultipleSelection: true,
        selectionLimit: 4,
      });
      if (!result.canceled && result.assets.length > 0) {
        if (result.assets.length === 1) {
          setCapturedSurfaces((prev) => ({ ...prev, [activeSurface]: result.assets[0].uri }));
        } else {
          const order: SurfaceId[] = ["front", "back", "side_left", "side_right"];
          const newSurfaces: Partial<Record<SurfaceId, string>> = { ...capturedSurfaces };
          result.assets.slice(0, 4).forEach((asset, idx) => {
            newSurfaces[order[idx]] = asset.uri;
          });
          setCapturedSurfaces(newSurfaces);
        }
      }
    } catch (err: any) {
      Alert.alert("Gallery Error", "Could not load image from photo library.");
    }
  }

  async function handleAnalyzeAll() {
    const uris = (["front", "back", "side_left", "side_right"] as SurfaceId[])
      .map((s) => capturedSurfaces[s])
      .filter(Boolean) as string[];

    if (uris.length === 0) {
      Alert.alert(
        "Capture Package Surfaces",
        "Please snap or select at least one package surface (Front PDP, Back Panel, or Side Panels)."
      );
      return;
    }
    await executeAnalysis(uris);
  }

  async function executeAnalysis(imageUris: string | string[]) {
    setAnalyzing(true);
    try {
      const result = await quickScanCommodity(imageUris);
      // Statutory rule: If ANY field is invalid, status MUST be NON_COMPLIANT
      if (result.fields && result.fields.some((f) => !f.valid)) {
        result.status = "NON_COMPLIANT";
      }
      setScanResult(result);
    } catch (err: any) {
      console.warn("Scan analysis error:", err);
      const msg =
        err?.message ||
        err?.response?.data?.detail ||
        "Could not analyze image. Make sure the backend server is reachable and try again.";
      Alert.alert(
        "Analysis Notice",
        `${msg}\n\nTap Retry to re-run the compliance check or verify your internet connection.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Retry", onPress: () => executeAnalysis(imageUris) },
        ]
      );
      setScanResult(null);
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSelectSample(sample: DemoSample) {
    setCapturedSurfaces({});
    setScanResult({
      is_packaged_commodity: true,
      detected_subject: sample.name,
      status: sample.status,
      summary: sample.summary,
      commodity_name: sample.name,
      fields: sample.fields,
      nutri_score: sample.nutri_score,
    });
  }

  async function handleSaveDossier() {
    if (!scanResult) return;
    setSavingDossier(true);
    try {
      const res = await saveQuickScan({
        commodity_name: scanResult.commodity_name || "Scanned Commodity",
        status: scanResult.status,
        summary: scanResult.summary,
        location_note: isConsumer ? "Citizen Grievance Submission" : "Mobile Live Scan",
        source_type: isConsumer ? "consumer_complaint" : "official_enforcement",
        fields: scanResult.fields.map((f) => ({
          rule: f.rule,
          label: f.label,
          value: f.value,
          valid: f.valid,
          explanation: f.explanation,
        })),
      });

      // Present high-impact GovTech filing confirmation modal
      setSavedDossierModal({
        inspection_number: res.inspection_number,
        outcome: (res.outcome || scanResult.status || "COMPLIANT").toUpperCase(),
        commodity_name: scanResult.commodity_name || "Scanned Commodity",
        summary: scanResult.summary || "All statutory declarations evaluated and verified under Rule 6.",
        isConsumer,
      });
    } catch (err: any) {
      Alert.alert("Submission Error", err?.response?.data?.detail || "Could not save inspection dossier.");
    } finally {
      setSavingDossier(false);
    }
  }

  function handleResetScan() {
    setScanResult(null);
    setCapturedSurfaces({});
    setActiveSurface("front");
    setAnalyzing(false);
  }

  // Helper to render European Nutri-Score / Food Quality card
  const renderNutriScoreCard = () => {
    if (!scanResult?.nutri_score || scanResult.nutri_score.grade === "N/A") return null;
    return (
      <View style={styles.nutriCard}>
        <View style={styles.nutriCardHeader}>
          <View style={styles.nutriBadgeRow}>
            <View style={styles.nutriFlagBadge}>
              <Text style={styles.nutriFlagIcon}>🇮🇳</Text>
              <Text style={styles.nutriFlagText}>
                {isConsumer ? "FSSAI INDIAN NUTRITION RATING (INR)" : "FSSAI STATUTORY NUTRITION AUDIT"}
              </Text>
            </View>
            <View
              style={[
                styles.nutriGradePill,
                {
                  backgroundColor:
                    scanResult.nutri_score.grade === "A"
                      ? "#15803D"
                      : scanResult.nutri_score.grade === "B"
                      ? "#65A30D"
                      : scanResult.nutri_score.grade === "C"
                      ? "#CA8A04"
                      : scanResult.nutri_score.grade === "D"
                      ? "#EA580C"
                      : "#DC2626",
                },
              ]}
            >
              <Text style={styles.nutriGradePillText}>
                INR GRADE {scanResult.nutri_score.grade}
              </Text>
            </View>
          </View>
          <Text style={styles.nutriTitle}>Nutritional Quality & Health Audit</Text>
          <Text style={styles.nutriStandardSub}>
            Evaluated under FSSAI (Labelling & Display) Regulations · Govt. of India
          </Text>
          <Text style={styles.nutriVerdict}>{scanResult.nutri_score.verdict}</Text>
        </View>

        {/* FSSAI INR 5-Tier Scale Ribbon with Star Equivalents */}
        <View style={styles.nutriRibbon}>
          {(["A", "B", "C", "D", "E"] as const).map((grade) => {
            const isSelected = scanResult.nutri_score?.grade === grade;
            const color =
              grade === "A"
                ? "#15803D"
                : grade === "B"
                ? "#65A30D"
                : grade === "C"
                ? "#CA8A04"
                : grade === "D"
                ? "#EA580C"
                : "#DC2626";
            const stars =
              grade === "A"
                ? "5★"
                : grade === "B"
                ? "4★"
                : grade === "C"
                ? "3★"
                : grade === "D"
                ? "2★"
                : "1★";
            return (
              <View
                key={grade}
                style={[
                  styles.nutriLetterBox,
                  { backgroundColor: color },
                  isSelected && styles.nutriLetterBoxSelected,
                ]}
              >
                <Text
                  style={[
                    styles.nutriLetterText,
                    isSelected && styles.nutriLetterTextSelected,
                  ]}
                >
                  {grade}
                </Text>
                <Text
                  style={[
                    styles.nutriStarText,
                    isSelected && styles.nutriStarTextSelected,
                  ]}
                >
                  {stars}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Nutrition Breakdown Chips */}
        {scanResult.nutri_score.nutrition_per_100g && (
          <View style={styles.nutritionGrid}>
            <View style={styles.nutritionChip}>
              <Text style={styles.nutritionChipLabel}>ENERGY</Text>
              <Text style={styles.nutritionChipVal}>
                {scanResult.nutri_score.nutrition_per_100g.energy_kcal ?? "--"} kcal
              </Text>
            </View>
            <View style={styles.nutritionChip}>
              <Text style={styles.nutritionChipLabel}>SUGARS</Text>
              <Text
                style={[
                  styles.nutritionChipVal,
                  (scanResult.nutri_score.nutrition_per_100g.sugars_g ?? 0) > 15 && {
                    color: "#DC2626",
                  },
                ]}
              >
                {scanResult.nutri_score.nutrition_per_100g.sugars_g ?? "--"} g
              </Text>
            </View>
            <View style={styles.nutritionChip}>
              <Text style={styles.nutritionChipLabel}>SAT. FAT</Text>
              <Text
                style={[
                  styles.nutritionChipVal,
                  (scanResult.nutri_score.nutrition_per_100g.saturated_fat_g ?? 0) > 5 && {
                    color: "#DC2626",
                  },
                ]}
              >
                {scanResult.nutri_score.nutrition_per_100g.saturated_fat_g ?? "--"} g
              </Text>
            </View>
            <View style={styles.nutritionChip}>
              <Text style={styles.nutritionChipLabel}>SODIUM</Text>
              <Text
                style={[
                  styles.nutritionChipVal,
                  (scanResult.nutri_score.nutrition_per_100g.sodium_mg ?? 0) > 400 && {
                    color: "#DC2626",
                  },
                ]}
              >
                {scanResult.nutri_score.nutrition_per_100g.sodium_mg ?? "--"} mg
              </Text>
            </View>
          </View>
        )}

        {/* Positives & Negatives Badges */}
        <View style={styles.nutriHighlights}>
          {scanResult.nutri_score.positives && scanResult.nutri_score.positives.length > 0 && (
            <View style={styles.nutriBulletRow}>
              {scanResult.nutri_score.positives.map((pos, pIdx) => (
                <View key={pIdx} style={styles.positiveBadge}>
                  <Icon name="checkmark-circle" size={11} color="#15803D" />
                  <Text style={styles.positiveBadgeText}>{pos}</Text>
                </View>
              ))}
            </View>
          )}
          {scanResult.nutri_score.negatives && scanResult.nutri_score.negatives.length > 0 && (
            <View style={styles.nutriBulletRow}>
              {scanResult.nutri_score.negatives.map((neg, nIdx) => (
                <View key={nIdx} style={styles.negativeBadge}>
                  <Icon name="alert-circle" size={11} color="#DC2626" />
                  <Text style={styles.negativeBadgeText}>{neg}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Health Recommendation */}
        {scanResult.nutri_score.recommendation ? (
          <View style={styles.recommendationBox}>
            <Icon name="shield-checkmark" size={13} color={Colors.accent} />
            <Text style={styles.recommendationText}>
              {scanResult.nutri_score.recommendation}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  // Helper to render Rule 6 Statutory Declarations and Violations Audit card
  const renderDeclarationsBreakdown = () => {
    if (!scanResult?.fields) return null;
    return (
      <View style={styles.breakdownCard}>
        <View style={styles.breakdownHeader}>
          <Icon name="document-text" size={16} color={Colors.accent} />
          <Text style={styles.breakdownTitle}>Mandatory Rule 6 Declarations</Text>
        </View>
        <Text style={styles.breakdownSub}>
          Evaluated under The Legal Metrology Act, 2009 & PC Rules, 2011
        </Text>

        <View style={styles.fieldsList}>
          {scanResult.fields.map((field, idx) => (
            <View
              key={idx}
              style={[
                styles.fieldRow,
                field.valid ? styles.fieldRowValid : styles.fieldRowInvalid,
              ]}
            >
              <View style={styles.fieldLeft}>
                <View
                  style={[
                    styles.fieldStatusDot,
                    { backgroundColor: field.valid ? Colors.compliant : Colors.nonCompliant },
                  ]}
                >
                  <Icon
                    name={field.valid ? "checkmark-circle" : "close-circle"}
                    size={12}
                    color="#FFF"
                  />
                </View>
                <View style={styles.fieldInfo}>
                  <Text style={styles.fieldLabel}>{field.label}</Text>
                  <Text style={styles.fieldValue}>{field.value}</Text>
                  <Text style={styles.fieldRule}>{field.rule}</Text>
                  {field.explanation && !field.valid ? (
                    <Text style={styles.fieldExplanation}>⚠ {field.explanation}</Text>
                  ) : null}
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const laserTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, RETICLE_H - 8],
  });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bgCard} />

      {/* ── Top Header: Executive Legal Metrology Command ── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.govBadge}>
            <Icon name="scales" size={12} color="#1E40AF" />
            <Text style={styles.govBadgeText}>LEGAL METROLOGY ACT, 2009</Text>
          </View>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>AI VISION ACTIVE</Text>
          </View>
        </View>
        <Text style={styles.title}>Statutory Packaging Scanner</Text>
        <Text style={styles.subtitle}>
          Rule 6 mandatory declaration verification & consumer protection audit
        </Text>

        {/* High-Precision Segmented Mode Selector */}
        {!scanResult && (
          <View style={styles.tabsRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "camera" && styles.tabBtnActive]}
              onPress={() => setActiveTab("camera")}
              activeOpacity={0.8}
            >
              <Icon
                name="scan"
                size={13}
                color={activeTab === "camera" ? "#FFF" : Colors.textSecondary}
              />
              <Text style={[styles.tabBtnText, activeTab === "camera" && styles.tabBtnTextActive]}>
                Live Scanner
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "gallery" && styles.tabBtnActive]}
              onPress={() => {
                setActiveTab("gallery");
                handlePickFromGallery();
              }}
              activeOpacity={0.8}
            >
              <Icon
                name="image"
                size={13}
                color={activeTab === "gallery" ? "#FFF" : Colors.textSecondary}
              />
              <Text style={[styles.tabBtnText, activeTab === "gallery" && styles.tabBtnTextActive]}>
                Photo Audit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "sample" && styles.tabBtnActive]}
              onPress={() => setActiveTab("sample")}
              activeOpacity={0.8}
            >
              <Icon
                name="cube"
                size={13}
                color={activeTab === "sample" ? "#FFF" : Colors.textSecondary}
              />
              <Text style={[styles.tabBtnText, activeTab === "sample" && styles.tabBtnTextActive]}>
                Benchmark Samples
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* ── Main Workspace ───────────────────────────────────── */}
      {analyzing ? (
        // Analyzing Loading Screen
        <View style={styles.analyzingContainer}>
          <View style={styles.analyzingCard}>
            <ActivityIndicator size="large" color={Colors.accent} />
            <Text style={styles.analyzingTitle}>Verifying Declarations…</Text>
            <Text style={styles.analyzingSubtitle}>
              Auditing packaging against Rule 6 of the Legal Metrology (Packaged Commodities) Rules, 2011.
            </Text>
            <View style={styles.analyzingStepPill}>
              <Icon name="shield-checkmark" size={13} color={Colors.accent} />
              <Text style={styles.analyzingStepText}>OCR & Mandatory Field Extraction Active</Text>
            </View>
          </View>
        </View>
      ) : scanResult ? (
        // ── Scan Result Verification Report ────────────────────
        <ScrollView contentContainerStyle={styles.resultScroll} showsVerticalScrollIndicator={false}>
          {/* Verdict Banner */}
          <View
            style={[
              styles.verdictBanner,
              scanResult.status === "COMPLIANT" ? styles.verdictCompliant : styles.verdictNonCompliant,
            ]}
          >
            <View style={styles.verdictIconBox}>
              <Icon
                name={scanResult.status === "COMPLIANT" ? "checkmark-circle" : "close-circle"}
                size={32}
                color={scanResult.status === "COMPLIANT" ? Colors.compliant : Colors.nonCompliant}
              />
            </View>
            <View style={styles.verdictTextCol}>
              <Text
                style={[
                  styles.verdictStatus,
                  { color: scanResult.status === "COMPLIANT" ? Colors.compliant : Colors.nonCompliant },
                ]}
              >
                {scanResult.status === "COMPLIANT" ? "STATUTORY COMPLIANT" : "VIOLATIONS DETECTED"}
              </Text>
              <Text style={styles.verdictCommodity}>
                {scanResult.commodity_name || "Packaged Commodity"}
              </Text>
              <Text style={styles.verdictSummary}>{scanResult.summary}</Text>
            </View>
          </View>

          {/* Multi-Surface Inspection Thumbnail Proofs */}
          {capturedCount > 0 && (
            <View style={styles.surfacesReviewCard}>
              <View style={styles.surfacesReviewHeader}>
                <Icon name="shield-checkmark" size={14} color={Colors.accent} />
                <Text style={styles.surfacesReviewTitle}>
                  AUDITED PACKAGE SURFACES ({capturedCount} FACE{capturedCount > 1 ? "S" : ""})
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.surfacesReviewList}
              >
                {PACKAGE_SURFACES.map((slot) => {
                  const uri = capturedSurfaces[slot.id];
                  if (!uri) return null;
                  return (
                    <View key={slot.id} style={styles.surfaceReviewItem}>
                      <Image source={{ uri }} style={styles.surfaceReviewThumb} resizeMode="cover" />
                      <View style={styles.surfaceReviewTag}>
                        <Text style={styles.surfaceReviewTagText}>{slot.label}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* ── Role-Based Results Presentation ───────────────────────────
              - Supervisors (admin) & Field Officers (inspector):
                1. Mandatory Rule 6 Declarations (FIRST)
                2. Nutritional Quality & Health Audit (BELOW / LAST)

              - Public Citizens (consumer):
                1. Nutritional Quality & Health Audit (TOP)
                2. Mandatory Rule 6 Declarations (BELOW)
          ───────────────────────────────────────────────────────────────── */}
          {isConsumer ? (
            <>
              {renderNutriScoreCard()}
              {renderDeclarationsBreakdown()}
            </>
          ) : (
            <>
              {renderDeclarationsBreakdown()}
              {renderNutriScoreCard()}
            </>
          )}

          {/* Action CTAs */}
          <View style={styles.actionButtonsCol}>
            {isConsumer ? (
              <TouchableOpacity
                style={[
                  styles.saveDossierBtn,
                  {
                    backgroundColor:
                      scanResult.status === "NON_COMPLIANT" ? "#DC2626" : Colors.accent,
                  },
                  savingDossier && { opacity: 0.7 },
                ]}
                onPress={handleSaveDossier}
                disabled={savingDossier}
                activeOpacity={0.88}
              >
                <Icon name="alert-circle" size={18} color="#FFF" />
                <Text style={styles.saveDossierBtnText}>
                  {savingDossier
                    ? "Filing Citizen Grievance…"
                    : "File Official Citizen Grievance"}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.saveDossierBtn, savingDossier && { opacity: 0.7 }]}
                onPress={handleSaveDossier}
                disabled={savingDossier}
                activeOpacity={0.88}
              >
                <Icon name="clipboard" size={18} color="#FFF" />
                <Text style={styles.saveDossierBtnText}>
                  {savingDossier ? "Recording Dossier…" : "Save Official Inspection Dossier"}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.retakeBtn}
              onPress={handleResetScan}
              activeOpacity={0.8}
            >
              <Icon name="refresh" size={16} color={Colors.textSecondary} />
              <Text style={styles.retakeBtnText}>Scan Another Commodity</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : activeTab === "sample" ? (
        // ── Demo Samples Selection ─────────────────────────────
        <ScrollView contentContainerStyle={styles.sampleScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.sampleHeading}>STATUTORY BENCHMARK COMMODITIES</Text>
          <Text style={styles.sampleSub}>
            Audited reference specimens under Legal Metrology (Packaged Commodities) Rules, 2011:
          </Text>

          {DEMO_SAMPLES.map((sample) => (
            <TouchableOpacity
              key={sample.id}
              style={styles.sampleCard}
              onPress={() => handleSelectSample(sample)}
              activeOpacity={0.85}
            >
              <View style={styles.sampleCardTop}>
                <View style={styles.sampleIconBox}>
                  <Icon name="cube" size={18} color={Colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sampleName}>{sample.name}</Text>
                  <Text style={styles.sampleCategory}>{sample.category}</Text>
                </View>
                <View
                  style={[
                    styles.sampleBadge,
                    sample.status === "COMPLIANT"
                      ? { backgroundColor: Colors.compliantBg, borderColor: Colors.compliantBorder }
                      : { backgroundColor: Colors.nonCompliantBg, borderColor: Colors.nonCompliantBorder },
                  ]}
                >
                  <Text
                    style={[
                      styles.sampleBadgeText,
                      { color: sample.status === "COMPLIANT" ? Colors.compliant : Colors.nonCompliant },
                    ]}
                  >
                    {sample.status === "COMPLIANT" ? "RULE 6 VERIFIED" : "VIOLATION DETECTED"}
                  </Text>
                </View>
              </View>
              <Text style={styles.sampleSummaryText} numberOfLines={2}>
                {sample.summary}
              </Text>
              <View style={styles.sampleCardFooter}>
                <Text style={styles.sampleTestBtn}>Execute Statutory Audit Dossier →</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : activeTab === "gallery" ? (
        // ── Gallery Launcher (Multi-Surface Enabled) ────────────
        <View style={styles.galleryPlaceholder}>
          <View style={styles.galleryCard}>
            <View style={styles.galleryIconBox}>
              <Icon name="image" size={32} color={Colors.accent} />
            </View>
            <Text style={styles.galleryTitle}>Multi-Surface Photo Audit</Text>
            <Text style={styles.galleryText}>
              Select photos showing the Front PDP, Back Panel, and Side Panels for a complete 360° AI statutory audit.
            </Text>

            {/* If surfaces already picked */}
            {capturedCount > 0 && (
              <View style={styles.gallerySurfacesBox}>
                <Text style={styles.gallerySurfacesTitle}>
                  Loaded Surfaces ({capturedCount}/4):
                </Text>
                <View style={styles.galleryThumbsGrid}>
                  {PACKAGE_SURFACES.map((slot) => {
                    const uri = capturedSurfaces[slot.id];
                    return (
                      <View key={slot.id} style={[styles.galleryThumbSlot, Boolean(uri) && styles.galleryThumbSlotFilled]}>
                        {uri ? (
                          <Image source={{ uri }} style={styles.galleryThumbImg} resizeMode="cover" />
                        ) : (
                          <Icon name="scan" size={16} color={Colors.textMuted} />
                        )}
                        <Text style={styles.galleryThumbSlotText} numberOfLines={1}>
                          {slot.tag}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={styles.galleryAnalyzeBtn}
                  onPress={handleAnalyzeAll}
                  activeOpacity={0.85}
                >
                  <Icon name="sparkles" size={16} color="#FFF" />
                  <Text style={styles.galleryAnalyzeBtnText}>
                    Analyze Package ({capturedCount} Surfaces) →
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.galleryBtnRow}>
              <TouchableOpacity
                style={styles.galleryPickBtn}
                onPress={handlePickFromGallery}
                activeOpacity={0.85}
              >
                <Icon name="add" size={18} color="#FFF" />
                <Text style={styles.galleryPickBtnText}>
                  {capturedCount > 0 ? "Select Additional Photos" : "Choose Photos from Device"}
                </Text>
              </TouchableOpacity>
              {capturedCount > 0 && (
                <TouchableOpacity
                  style={styles.galleryClearMiniBtn}
                  onPress={() => setCapturedSurfaces({})}
                  activeOpacity={0.7}
                >
                  <Icon name="trash" size={16} color={Colors.nonCompliant} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      ) : (
        // ── Live Camera Viewfinder (360° Multi-Surface) ────────
        <View style={styles.cameraWrapper}>
          {permission?.granted ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              enableTorch={torchOn}
              ref={cameraRef}
            />
          ) : (
            <View style={styles.permWrap}>
              <Icon name="camera" size={38} color={Colors.accent} />
              <Text style={styles.permTitle}>Optical Sensor Authorization</Text>
              <Text style={styles.permText}>
                NirikshanAI requires camera sensor permissions to audit statutory declarations on consumer packaging.
              </Text>
              <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
                <Text style={styles.permBtnText}>Grant Sensor Permission</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Structured Optical Viewport HUD */}
          <View style={styles.cameraViewport} pointerEvents="box-none">
            {/* Top Multi-Surface Capture Selector Strip */}
            <View style={styles.surfaceStripContainer}>
              <View style={styles.surfaceStripHeader}>
                <View style={styles.surfaceStripTitleRow}>
                  <Icon name="scan" size={11} color="#38BDF8" />
                  <Text style={styles.surfaceStripTitle}>360° STATUTORY PACKAGE SURFACES</Text>
                </View>
                <View style={styles.surfaceStripCounterBadge}>
                  <View style={[styles.surfaceCounterDot, capturedCount > 0 && styles.surfaceCounterDotActive]} />
                  <Text style={styles.surfaceStripCounter}>
                    {capturedCount}/4 SURFACES
                  </Text>
                </View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.surfaceStripScroll}
              >
                {PACKAGE_SURFACES.map((slot, index) => {
                  const isSelected = activeSurface === slot.id;
                  const uri = capturedSurfaces[slot.id];
                  return (
                    <TouchableOpacity
                      key={slot.id}
                      style={[
                        styles.surfaceSlotChip,
                        isSelected && styles.surfaceSlotChipSelected,
                        Boolean(uri) && styles.surfaceSlotChipFilled,
                      ]}
                      onPress={() => setActiveSurface(slot.id)}
                      activeOpacity={0.8}
                    >
                      {uri ? (
                        <Image source={{ uri }} style={styles.surfaceSlotMiniThumb} />
                      ) : (
                        <View style={[styles.surfaceSlotIndexBox, isSelected && styles.surfaceSlotIndexBoxSelected]}>
                          <Text style={[styles.surfaceSlotIndexText, isSelected && styles.surfaceSlotIndexTextSelected]}>
                            0{index + 1}
                          </Text>
                        </View>
                      )}
                      <View style={styles.surfaceSlotInfo}>
                        <View style={styles.surfaceSlotLabelRow}>
                          <Text
                            style={[
                              styles.surfaceSlotChipLabel,
                              isSelected && styles.surfaceSlotChipLabelSelected,
                            ]}
                            numberOfLines={1}
                          >
                            {slot.label}
                          </Text>
                          {uri && (
                            <View style={styles.slotCheckCircle}>
                              <Icon name="checkmark" size={8} color="#FFF" />
                            </View>
                          )}
                        </View>
                        <Text style={styles.surfaceSlotChipSub} numberOfLines={1}>
                          {uri ? "Captured ✓" : slot.subtitle}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Middle Section: Viewfinder Reticle (Flex: 1 centered in the available space between top strip & bottom controls) */}
            <View style={styles.finderCenterArea} pointerEvents="box-none">
              <View style={styles.finderBox}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />

                {/* Center Crosshairs */}
                <View style={styles.crosshairCenterH} />
                <View style={styles.crosshairCenterV} />

                {/* Laser Scan Line */}
                <Animated.View
                  style={[
                    styles.laserScanLine,
                    { transform: [{ translateY: laserTranslateY }] },
                  ]}
                />

                {/* Reticle Status Stamp */}
                <View style={styles.reticleHeaderStamp}>
                  <Text style={styles.reticleStampText}>RULE 6 • LEGAL METROLOGY RETICLE</Text>
                </View>
              </View>

              {/* Surface Alignment Instruction Tag */}
              <View style={styles.finderTagBox}>
                <View style={styles.finderTargetPill}>
                  <View style={styles.finderTargetDot} />
                  <Text style={styles.finderCurrentTarget}>
                    TARGET: {PACKAGE_SURFACES.find((s) => s.id === activeSurface)?.label.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.finderInstructions}>
                  Align {PACKAGE_SURFACES.find((s) => s.id === activeSurface)?.subtitle} within reticle
                </Text>
              </View>
            </View>

            {/* Multi-Surface Floating Analysis Bar (When >= 1 surface is snapped) */}
            {capturedCount > 0 && (
              <View style={styles.multiAnalyzeFloatingBar}>
                <TouchableOpacity
                  style={styles.multiAnalyzeBtn}
                  onPress={handleAnalyzeAll}
                  activeOpacity={0.88}
                >
                  <Icon name="sparkles" size={15} color="#FFF" />
                  <Text style={styles.multiAnalyzeBtnText}>
                    Run AI Statutory Audit ({capturedCount} Face{capturedCount > 1 ? "s" : ""}) →
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.clearSurfacesBtn}
                  onPress={() => setCapturedSurfaces({})}
                  activeOpacity={0.75}
                >
                  <Icon name="trash" size={15} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Bottom Controls Bar */}
            <View style={styles.cameraControlsBar}>
              {/* Torch Toggle */}
              <TouchableOpacity
                style={[styles.controlMiniBtn, torchOn && styles.controlMiniBtnActive]}
                onPress={() => setTorchOn(!torchOn)}
                activeOpacity={0.7}
              >
                <Icon name="flash" size={18} color={torchOn ? "#F59E0B" : "#FFF"} />
                <Text style={[styles.controlMiniLabel, torchOn && styles.controlMiniLabelActive]}>
                  {torchOn ? "Torch On" : "Torch"}
                </Text>
              </TouchableOpacity>

              {/* Tactile Camera Shutter Button */}
              <TouchableOpacity
                style={styles.shutterOuter}
                onPress={handleShutterCapture}
                activeOpacity={0.85}
              >
                <View style={styles.shutterRing}>
                  <View style={styles.shutterInner} />
                </View>
              </TouchableOpacity>

              {/* Gallery Import shortcut */}
              <TouchableOpacity
                style={styles.controlMiniBtn}
                onPress={handlePickFromGallery}
                activeOpacity={0.7}
              >
                <Icon name="image" size={18} color="#FFF" />
                <Text style={styles.controlMiniLabel}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* ── Official Statutory Record Confirmation Modal (Scan Another / View All Cases) ── */}
      <Modal
        visible={Boolean(savedDossierModal)}
        transparent
        animationType="fade"
        onRequestClose={handleModalDismiss}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModalCard}>
            {/* National Tricolor Statutory Ribbon */}
            <View style={styles.tricolorStripe}>
              <View style={[styles.tricolorSegment, { backgroundColor: "#FF9933" }]} />
              <View style={[styles.tricolorSegment, { backgroundColor: "#FFFFFF" }]} />
              <View style={[styles.tricolorSegment, { backgroundColor: "#138808" }]} />
            </View>

            {/* Top Close Cross */}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={handleModalDismiss}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icon name="close" size={14} color="#64748B" />
            </TouchableOpacity>

            <View style={styles.modalCardContent}>
              {/* Glowing Shield Icon */}
              <View style={styles.successIconOuterRing}>
                <View style={styles.successIconInnerRing}>
                  <Icon name="shield-checkmark" size={28} color="#15803D" />
                </View>
              </View>

              {/* Statutory Gov Authority Badge */}
              <View style={styles.modalGovBadge}>
                <Text style={styles.modalGovBadgeIcon}>🇮🇳</Text>
                <Text style={styles.modalGovBadgeText}>
                  {savedDossierModal?.isConsumer
                    ? "CENTRAL CONSUMER REDRESSAL REGISTRY"
                    : "LEGAL METROLOGY DIGITAL ENFORCEMENT REGISTRY"}
                </Text>
              </View>

              {/* Title & Subtitle */}
              <Text style={styles.modalSuccessTitle}>
                {savedDossierModal?.isConsumer
                  ? "Citizen Grievance Registered"
                  : "Inspection Dossier Recorded"}
              </Text>
              <Text style={styles.modalSuccessSubtitle}>
                {savedDossierModal?.isConsumer
                  ? "Your statutory grievance has been formally filed for officer inspection & consumer cell verification."
                  : "Dossier permanently recorded with Section 65B Indian Evidence Act compliant tamper-proof audit trail."}
              </Text>

              {/* Dossier Summary Box */}
              <View style={styles.dossierSummaryBox}>
                <View style={styles.dossierSummaryTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dossierSummaryLabel}>STATUTORY REGISTRATION ID</Text>
                    <Text style={styles.dossierNumberText}>
                      #{savedDossierModal?.inspection_number || "INSP-RECORDED"}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.modalStatusPill,
                      {
                        backgroundColor:
                          savedDossierModal?.outcome === "COMPLIANT"
                            ? "#DCFCE7"
                            : "#FEE2E2",
                        borderColor:
                          savedDossierModal?.outcome === "COMPLIANT"
                            ? "#86EFAC"
                            : "#FCA5A5",
                      },
                    ]}
                  >
                    <Icon
                      name={
                        savedDossierModal?.outcome === "COMPLIANT"
                          ? "checkmark-circle"
                          : "alert-circle"
                      }
                      size={11}
                      color={
                        savedDossierModal?.outcome === "COMPLIANT"
                          ? "#15803D"
                          : "#DC2626"
                      }
                    />
                    <Text
                      style={[
                        styles.modalStatusPillText,
                        {
                          color:
                            savedDossierModal?.outcome === "COMPLIANT"
                              ? "#15803D"
                              : "#DC2626",
                        },
                      ]}
                    >
                      {savedDossierModal?.outcome === "COMPLIANT"
                        ? "COMPLIANT"
                        : "NON-COMPLIANT"}
                    </Text>
                  </View>
                </View>

                <View style={styles.dossierDivider} />

                <View style={styles.dossierMetaRow}>
                  <Text style={styles.dossierMetaLabel}>Commodity</Text>
                  <Text style={styles.dossierMetaValue} numberOfLines={1}>
                    {savedDossierModal?.commodity_name}
                  </Text>
                </View>
                <View style={styles.dossierMetaRow}>
                  <Text style={styles.dossierMetaLabel}>Registry Vault</Text>
                  <Text style={styles.dossierMetaValue}>
                    Just now · Central Digital Repository
                  </Text>
                </View>
              </View>

              {/* High-Impact Action Buttons */}
              <View style={styles.modalActionButtonsCol}>
                <TouchableOpacity
                  style={styles.modalPrimaryBtn}
                  onPress={handleModalViewCases}
                  activeOpacity={0.88}
                >
                  <View style={styles.modalBtnIconBox}>
                    <Icon name="clipboard" size={16} color="#FFF" />
                  </View>
                  <Text style={styles.modalPrimaryBtnText}>
                    {savedDossierModal?.isConsumer
                      ? "View My Complaints"
                      : "View All Cases"}
                  </Text>
                  <Icon name="arrow-forward" size={15} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSecondaryBtn}
                  onPress={handleModalScanAnother}
                  activeOpacity={0.85}
                >
                  <Icon name="camera" size={17} color={Colors.accent} />
                  <Text style={styles.modalSecondaryBtnText}>
                    Scan Another Commodity
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalDismissLink}
                  onPress={handleModalDismiss}
                  activeOpacity={0.7}
                >
                  <Text style={styles.modalDismissLinkText}>
                    Stay on Current Inspection Report
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  // ── Header ──────────────────────────────────────────
  header: {
    backgroundColor: Colors.bgCard,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#DBEAFE",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  govBadgeText: {
    color: "#1E40AF",
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.6,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.compliant,
  },
  liveText: {
    color: Colors.compliant,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.extrabold,
    letterSpacing: -0.2,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 1,
    marginBottom: Spacing.md,
  },

  // Tabs
  tabsRow: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.lg,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  tabBtnActive: {
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  tabBtnText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  tabBtnTextActive: {
    color: "#FFF",
    fontWeight: Typography.bold,
  },

  // ── Camera Viewfinder ───────────────────────────────
  cameraWrapper: {
    flex: 1,
    backgroundColor: "#020617",
    position: "relative",
  },
  permWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    backgroundColor: Colors.bgCard,
  },
  permTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginTop: Spacing.md,
  },
  permText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    marginTop: 6,
    marginBottom: Spacing.lg,
    maxWidth: 280,
  },
  permBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
  },
  permBtnText: { color: "#FFF", fontWeight: Typography.bold, fontSize: Typography.sm },

  cameraViewport: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  finderCenterArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xs,
  },
  finderBox: {
    width: RETICLE_W,
    height: RETICLE_H,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    position: "absolute",
    width: 22,
    height: 22,
    borderColor: "#38BDF8", // Cyan/Sapphire precision reticle
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 2.5, borderLeftWidth: 2.5, borderTopLeftRadius: 4 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 2.5, borderRightWidth: 2.5, borderTopRightRadius: 4 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 2.5, borderLeftWidth: 2.5, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 2.5, borderRightWidth: 2.5, borderBottomRightRadius: 4 },

  crosshairCenterH: {
    position: "absolute",
    width: 18,
    height: 1.5,
    backgroundColor: "rgba(56, 189, 248, 0.45)",
  },
  crosshairCenterV: {
    position: "absolute",
    height: 18,
    width: 1.5,
    backgroundColor: "rgba(56, 189, 248, 0.45)",
  },

  laserScanLine: {
    position: "absolute",
    left: 6,
    right: 6,
    height: 2,
    backgroundColor: "#38BDF8",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 4,
  },
  reticleHeaderStamp: {
    position: "absolute",
    top: 6,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.3)",
  },
  reticleStampText: {
    color: "#38BDF8",
    fontSize: 8,
    fontWeight: Typography.bold,
    letterSpacing: 0.7,
  },

  finderTagBox: {
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  finderTargetPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "#38BDF8",
  },
  finderTargetDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38BDF8",
  },
  finderCurrentTarget: {
    color: "#F0F9FF",
    fontSize: 10,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  finderInstructions: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: Typography.xxs,
    fontWeight: Typography.medium,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },

  cameraControlsBar: {
    height: 96,
    backgroundColor: "rgba(2, 6, 23, 0.88)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Platform.OS === "ios" ? 18 : 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  shutterRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.accent,
  },
  controlMiniBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlMiniBtnActive: {
    backgroundColor: "rgba(245, 158, 11, 0.3)",
    borderColor: "#F59E0B",
  },
  controlMiniLabel: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: 8,
    fontWeight: Typography.bold,
    marginTop: 1,
    letterSpacing: 0.3,
  },
  controlMiniLabelActive: {
    color: "#FBBF24",
  },

  // ── Analyzing State ─────────────────────────────────
  analyzingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  analyzingCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xxl,
    padding: Spacing.xxl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    width: "100%",
    maxWidth: 340,
    ...Shadow.card,
  },
  analyzingTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginTop: Spacing.lg,
    marginBottom: 4,
  },
  analyzingSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.lg,
  },
  analyzingStepPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  analyzingStepText: {
    color: Colors.accent,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
  },

  // ── Results View ────────────────────────────────────
  resultScroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  verdictBanner: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  verdictCompliant: {
    backgroundColor: Colors.compliantBg,
    borderColor: Colors.compliantBorder,
  },
  verdictNonCompliant: {
    backgroundColor: Colors.nonCompliantBg,
    borderColor: Colors.nonCompliantBorder,
  },
  verdictIconBox: { marginTop: 2 },
  verdictTextCol: { flex: 1 },
  verdictStatus: {
    fontSize: Typography.base,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.5,
  },
  verdictCommodity: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginTop: 2,
  },
  verdictSummary: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 17,
    marginTop: 4,
  },

  imageThumbnailCard: {
    position: "relative",
    borderRadius: Radius.md,
    overflow: "hidden",
    height: 140,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageThumbnail: { width: "100%", height: "100%" },
  imageTag: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  imageTagText: { color: "#FFF", fontSize: Typography.xxs, fontWeight: Typography.bold },

  // ── European Nutri-Score Health Rating Styles ──
  nutriCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  nutriCardHeader: {
    marginBottom: Spacing.xs,
  },
  nutriBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  nutriFlagBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  nutriFlagIcon: {
    fontSize: 12,
  },
  nutriFlagText: {
    color: Colors.accent,
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  nutriGradePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  nutriGradePillText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  nutriTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  nutriStandardSub: {
    color: "#0369A1",
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    marginTop: 2,
    letterSpacing: 0.3,
  },
  nutriVerdict: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  nutriRibbon: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: Radius.lg,
    padding: 6,
    marginVertical: Spacing.md,
    gap: 4,
  },
  nutriLetterBox: {
    flex: 1,
    height: 44,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.35,
  },
  nutriLetterBoxSelected: {
    opacity: 1,
    height: 52,
    transform: [{ scale: 1.08 }],
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  nutriLetterText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  nutriLetterTextSelected: {
    fontSize: Typography.base,
    fontWeight: Typography.extrabold,
  },
  nutriStarText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 9,
    fontWeight: Typography.bold,
    marginTop: 1,
  },
  nutriStarTextSelected: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: Typography.extrabold,
  },
  nutritionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: Spacing.sm,
  },
  nutritionChip: {
    flex: 1,
    minWidth: "22%",
    backgroundColor: "#F8FAFC",
    borderRadius: Radius.md,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  nutritionChipLabel: {
    fontSize: 8,
    fontWeight: Typography.bold,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  nutritionChipVal: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  nutriHighlights: {
    marginVertical: Spacing.xs,
    gap: 6,
  },
  nutriBulletRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  positiveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  positiveBadgeText: {
    color: "#15803D",
    fontSize: 10,
    fontWeight: Typography.semibold,
  },
  negativeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  negativeBadgeText: {
    color: "#DC2626",
    fontSize: 10,
    fontWeight: Typography.semibold,
  },
  recommendationBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EFF6FF",
    padding: Spacing.sm,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  recommendationText: {
    color: Colors.textPrimary,
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },

  breakdownCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  breakdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  breakdownTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  breakdownSub: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginBottom: Spacing.md,
  },
  fieldsList: { gap: Spacing.sm },
  fieldRow: {
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  fieldRowValid: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },
  fieldRowInvalid: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  fieldLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  fieldStatusDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  fieldInfo: { flex: 1 },
  fieldLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  fieldValue: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    marginTop: 1,
  },
  fieldRule: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginTop: 2,
  },
  fieldExplanation: {
    color: Colors.nonCompliant,
    fontSize: Typography.xxs,
    fontWeight: Typography.semibold,
    marginTop: 3,
  },

  actionButtonsCol: { gap: Spacing.sm },
  saveDossierBtn: {
    backgroundColor: Colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.xl,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveDossierBtnText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  retakeBtn: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.xl,
  },
  retakeBtnText: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },

  // ── Samples Tab ─────────────────────────────────────
  sampleScroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  sampleHeading: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  sampleSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: Spacing.md,
  },
  sampleCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  sampleCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: 6,
  },
  sampleIconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  sampleName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  sampleCategory: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
  },
  sampleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  sampleBadgeText: { fontSize: Typography.xxs, fontWeight: Typography.bold },
  sampleSummaryText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 17,
  },
  sampleCardFooter: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sampleTestBtn: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  // ── Gallery Tab ─────────────────────────────────────
  galleryPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  galleryCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xxl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    width: "100%",
    ...Shadow.card,
  },
  galleryIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  galleryTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: 6,
  },
  galleryText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.xl,
    maxWidth: 260,
  },
  galleryBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    width: "100%",
    justifyContent: "center",
  },
  galleryPickBtn: {
    backgroundColor: Colors.accent,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  galleryPickBtnText: {
    color: "#FFF",
    fontWeight: Typography.bold,
    fontSize: Typography.sm,
  },
  galleryClearMiniBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.nonCompliantBg,
    borderWidth: 1,
    borderColor: Colors.nonCompliantBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  gallerySurfacesBox: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  gallerySurfacesTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    marginBottom: Spacing.sm,
  },
  galleryThumbsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: Spacing.md,
  },
  galleryThumbSlot: {
    flex: 1,
    height: 64,
    borderRadius: Radius.md,
    backgroundColor: "#E2E8F0",
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  galleryThumbSlotFilled: {
    borderColor: Colors.accent,
  },
  galleryThumbImg: {
    width: "100%",
    height: "100%",
  },
  galleryThumbSlotText: {
    position: "absolute",
    bottom: 2,
    fontSize: 8,
    fontWeight: Typography.bold,
    color: "#FFF",
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 3,
    borderRadius: 2,
  },
  galleryAnalyzeBtn: {
    backgroundColor: Colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  galleryAnalyzeBtnText: {
    color: "#FFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  // ── Multi-Surface Viewfinder Overlay ──────────────────
  surfaceStripContainer: {
    paddingTop: Platform.OS === "ios" ? 10 : 8,
    paddingBottom: 8,
    paddingHorizontal: Spacing.md,
    backgroundColor: "rgba(2, 6, 23, 0.82)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  surfaceStripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  surfaceStripTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  surfaceStripTitle: {
    color: "#94A3B8",
    fontSize: 9,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.8,
  },
  surfaceStripCounterBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  surfaceCounterDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#64748B",
  },
  surfaceCounterDotActive: {
    backgroundColor: "#10B981",
  },
  surfaceStripCounter: {
    color: "#E2E8F0",
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.4,
  },
  surfaceStripScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  surfaceSlotChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: Radius.md,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 7,
    minWidth: 120,
  },
  surfaceSlotChipSelected: {
    borderColor: "#38BDF8",
    backgroundColor: "rgba(14, 116, 144, 0.35)",
  },
  surfaceSlotChipFilled: {
    borderColor: "#10B981",
    backgroundColor: "rgba(6, 78, 59, 0.35)",
  },
  surfaceSlotMiniThumb: {
    width: 24,
    height: 24,
    borderRadius: 3,
  },
  surfaceSlotIndexBox: {
    width: 22,
    height: 22,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  surfaceSlotIndexBoxSelected: {
    backgroundColor: Colors.accent,
  },
  surfaceSlotIndexText: {
    color: "#94A3B8",
    fontSize: 9,
    fontWeight: Typography.bold,
  },
  surfaceSlotIndexTextSelected: {
    color: "#FFFFFF",
  },
  surfaceSlotInfo: {
    flex: 1,
  },
  surfaceSlotLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  surfaceSlotChipLabel: {
    color: "#F8FAFC",
    fontSize: 10,
    fontWeight: Typography.bold,
  },
  surfaceSlotChipLabelSelected: {
    color: "#38BDF8",
  },
  slotCheckCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
  },
  surfaceSlotChipSub: {
    color: "#94A3B8",
    fontSize: 8,
    marginTop: 1,
  },

  multiAnalyzeFloatingBar: {
    position: "absolute",
    bottom: 104,
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  multiAnalyzeBtn: {
    flex: 1,
    backgroundColor: Colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.full,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  multiAnalyzeBtnText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },
  clearSurfacesBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(220, 38, 38, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Results Review Strip ──────────────────────────────
  surfacesReviewCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  surfacesReviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.sm,
  },
  surfacesReviewTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.5,
  },
  surfacesReviewList: {
    gap: 10,
  },
  surfaceReviewItem: {
    position: "relative",
    width: 100,
    height: 100,
    borderRadius: Radius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  surfaceReviewThumb: {
    width: "100%",
    height: "100%",
  },
  surfaceReviewTag: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingVertical: 2,
    paddingHorizontal: 4,
    alignItems: "center",
  },
  surfaceReviewTagText: {
    color: "#FFF",
    fontSize: 9,
    fontWeight: Typography.bold,
  },

  // ── Custom Statutory Filing Confirmation Modal Styles ──
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  successModalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 20,
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.3)",
  },
  tricolorStripe: {
    flexDirection: "row",
    height: 5,
    width: "100%",
  },
  tricolorSegment: {
    flex: 1,
    height: "100%",
  },
  modalCloseBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  modalCardContent: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  successIconOuterRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#BBF7D0",
    marginBottom: Spacing.md,
  },
  successIconInnerRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#15803D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  modalGovBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    marginBottom: Spacing.xs,
  },
  modalGovBadgeIcon: {
    fontSize: 11,
  },
  modalGovBadgeText: {
    color: "#1D4ED8",
    fontSize: 8.5,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  modalSuccessTitle: {
    color: "#0F172A",
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  modalSuccessSubtitle: {
    color: "#64748B",
    fontSize: Typography.xs,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 17,
    paddingHorizontal: Spacing.xs,
  },
  dossierSummaryBox: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  dossierSummaryTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dossierSummaryLabel: {
    color: "#64748B",
    fontSize: 8.5,
    fontWeight: Typography.bold,
    letterSpacing: 0.6,
  },
  dossierNumberText: {
    color: "#0F172A",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
    marginTop: 2,
  },
  modalStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  modalStatusPillText: {
    fontSize: 9,
    fontWeight: Typography.bold,
    letterSpacing: 0.4,
  },
  dossierDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  dossierMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  dossierMetaLabel: {
    color: "#64748B",
    fontSize: 11,
  },
  dossierMetaValue: {
    color: "#1E293B",
    fontSize: 11,
    fontWeight: Typography.semibold,
    maxWidth: "68%",
  },
  modalActionButtonsCol: {
    width: "100%",
    gap: 9,
  },
  modalPrimaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0F172A",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  modalBtnIconBox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryBtnText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginLeft: 10,
  },
  modalSecondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#F1F5F9",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
  },
  modalSecondaryBtnText: {
    color: Colors.accent,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  modalDismissLink: {
    alignItems: "center",
    paddingVertical: 4,
    marginTop: 2,
  },
  modalDismissLinkText: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: Typography.medium,
    textDecorationLine: "underline",
  },
});
