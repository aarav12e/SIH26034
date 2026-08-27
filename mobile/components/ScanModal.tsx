/**
 * ScanModal — Live barcode scanner using expo-camera CameraView.
 * Renders a full-screen camera preview with a targeting overlay
 * (viewfinder corners + scan line animation). On successful decode,
 * calls onScanned(code) and closes.
 *
 * Uses expo-camera's built-in `onBarcodeScanned` — no deprecated
 * expo-barcode-scanner package needed.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
  Dimensions,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Colors, Typography, Radius, Spacing } from "../lib/theme";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const FINDER_SIZE = SCREEN_W * 0.65;

interface ScanModalProps {
  visible: boolean;
  onClose: () => void;
  onScanned: (code: string) => void;
}

export function ScanModal({ visible, onClose, onScanned }: ScanModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const scanLine = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setScanned(false);
      setLastCode(null);
      if (!permission?.granted) {
        requestPermission();
      }
      // Animate scan line top → bottom, looping
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLine, { toValue: 1, duration: 1800, useNativeDriver: true }),
          Animated.timing(scanLine, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ])
      ).start();
    }
    return () => {
      scanLine.stopAnimation();
    };
  }, [visible]);

  function handleBarcode({ data }: { data: string }) {
    if (scanned) return;
    setScanned(true);
    setLastCode(data);
    onScanned(data);
    setTimeout(() => onClose(), 300);
  }

  const translateY = scanLine.interpolate({
    inputRange: [0, 1],
    outputRange: [0, FINDER_SIZE - 4],
  });

  if (!visible) return null;

  return (
    <Modal animationType="slide" presentationStyle="fullScreen" visible={visible}>
      <View style={styles.container}>
        {permission?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: [
                "ean13", "ean8", "upc_e", "upc_a", "code128",
                "code39", "code93", "qr", "datamatrix", "pdf417",
              ],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarcode}
          />
        ) : (
          <View style={styles.noPermission}>
            <Text style={styles.noPermText}>Camera permission required</Text>
            <TouchableOpacity style={styles.grantBtn} onPress={requestPermission}>
              <Text style={styles.grantBtnText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Darkened overlay */}
        <View style={styles.overlay}>
          {/* Top dark band */}
          <View style={[styles.darkBand, { height: (SCREEN_H - FINDER_SIZE) / 2 - 60 }]} />

          {/* Finder row */}
          <View style={styles.finderRow}>
            <View style={styles.darkSide} />
            <View style={styles.finder}>
              {/* Corner brackets */}
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />

              {/* Animated scan line */}
              {!scanned && (
                <Animated.View
                  style={[styles.scanLine, { transform: [{ translateY }] }]}
                />
              )}
              {scanned && (
                <View style={styles.scannedOverlay}>
                  <Text style={styles.scannedIcon}>✓</Text>
                </View>
              )}
            </View>
            <View style={styles.darkSide} />
          </View>

          {/* Bottom dark band */}
          <View style={styles.darkBandFlex}>
            <Text style={styles.hint}>
              {scanned ? `Scanned: ${lastCode}` : "Point camera at barcode or QR code"}
            </Text>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕  Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const CORNER_SIZE = 24;
const CORNER_THICKNESS = 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
  },
  darkBand: {
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  darkBandFlex: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    paddingTop: 24,
    gap: 16,
  },
  finderRow: {
    flexDirection: "row",
    height: FINDER_SIZE,
  },
  darkSide: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  finder: {
    width: FINDER_SIZE,
    height: FINDER_SIZE,
    overflow: "hidden",
  },

  // Corner brackets
  corner: {
    position: "absolute",
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: Colors.accent,
  },
  tl: {
    top: 0, left: 0,
    borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderTopLeftRadius: 4,
  },
  tr: {
    top: 0, right: 0,
    borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderTopRightRadius: 4,
  },
  bl: {
    bottom: 0, left: 0,
    borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderBottomLeftRadius: 4,
  },
  br: {
    bottom: 0, right: 0,
    borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderBottomRightRadius: 4,
  },

  scanLine: {
    position: "absolute",
    left: CORNER_SIZE,
    right: CORNER_SIZE,
    height: 2,
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 6,
  },

  scannedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.compliantBg,
    alignItems: "center",
    justifyContent: "center",
  },
  scannedIcon: {
    fontSize: 56,
    color: Colors.compliant,
  },

  hint: {
    color: "rgba(255,255,255,0.8)",
    fontSize: Typography.sm,
    textAlign: "center",
    paddingHorizontal: Spacing.xxl,
    lineHeight: 20,
  },

  closeBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    backgroundColor: "rgba(255,255,255,0.08)",
    marginTop: 8,
  },
  closeBtnText: {
    color: "#fff",
    fontSize: Typography.md,
    fontWeight: Typography.medium,
  },

  noPermission: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  noPermText: {
    color: Colors.textSecondary,
    fontSize: Typography.md,
    textAlign: "center",
  },
  grantBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.lg,
  },
  grantBtnText: {
    color: "#fff",
    fontWeight: Typography.semibold,
  },
});
