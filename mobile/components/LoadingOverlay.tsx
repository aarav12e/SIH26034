/**
 * LoadingOverlay — DaisyUI `loading loading-spinner` equivalent.
 * Full-screen blurred overlay shown during blocking async operations
 * (image upload, AI analysis, report generation).
 */
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Modal } from "react-native";
import { Colors, Typography, Radius } from "../lib/theme";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  subMessage?: string;
}

export function LoadingOverlay({ visible, message = "Processing...", subMessage }: LoadingOverlayProps) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      Animated.loop(
        Animated.timing(spin, { toValue: 1, duration: 1000, useNativeDriver: true })
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.8, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [visible, spin, pulse]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* DaisyUI-style loading ring */}
          <View style={styles.spinnerContainer}>
            <Animated.View style={[styles.ring, { transform: [{ rotate }] }]} />
            <Animated.View style={[styles.innerDot, { transform: [{ scale: pulse }] }]} />
          </View>

          <Text style={styles.message}>{message}</Text>
          {subMessage ? <Text style={styles.subMessage}>{subMessage}</Text> : null}

          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, { transform: [{ scaleX: pulse }] }]} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Inline compact loading indicator — DaisyUI `loading loading-dots` */
export function InlineLoader({ label = "Loading..." }: { label?: string }) {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    dots.forEach((dot, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(300),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={styles.inlineRow}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            { opacity: dot, transform: [{ scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
          ]}
        />
      ))}
      <Text style={styles.inlineLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 220,
    maxWidth: 300,
  },
  spinnerContainer: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  ring: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: Colors.accent,
    borderTopColor: "transparent",
  },
  innerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.accent,
  },
  message: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    textAlign: "center",
  },
  subMessage: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  progressBar: {
    width: "100%",
    height: 3,
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.full,
    marginTop: 20,
    overflow: "hidden",
  },
  progressFill: {
    width: "70%",
    height: "100%",
    backgroundColor: Colors.accent,
    borderRadius: Radius.full,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  inlineLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    marginLeft: 4,
  },
});
