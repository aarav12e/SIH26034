/**
 * SkeletonLoader — DaisyUI `skeleton` equivalent for React Native.
 *
 * Renders an animated pulsing placeholder block identical in appearance
 * to DaisyUI's skeleton class. Uses `Animated.loop` with opacity fade
 * between 0.3 and 0.7 to simulate the skeleton shimmer.
 */
import React, { useEffect, useRef } from "react";
import { Animated, View, StyleSheet, ViewStyle } from "react-native";
import { Colors, Radius } from "../lib/theme";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonBlock({ width = "100%", height = 16, borderRadius = Radius.md, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.65, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: Colors.bgElevated,
          opacity,
        },
        style,
      ]}
    />
  );
}

/** Pre-built skeleton for inspection list cards */
export function InspectionCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <SkeletonBlock width="55%" height={14} borderRadius={Radius.sm} />
        <View style={{ height: 6 }} />
        <SkeletonBlock width="35%" height={11} borderRadius={Radius.sm} />
      </View>
      <SkeletonBlock width={70} height={24} borderRadius={Radius.full} />
    </View>
  );
}

/** Pre-built skeleton for declaration field rows */
export function DeclarationSkeleton() {
  return (
    <View style={styles.declCard}>
      <View style={{ flex: 1 }}>
        <SkeletonBlock width="40%" height={11} borderRadius={Radius.sm} />
        <View style={{ height: 5 }} />
        <SkeletonBlock width="65%" height={16} borderRadius={Radius.sm} />
        <View style={{ height: 5 }} />
        <SkeletonBlock width="30%" height={10} borderRadius={Radius.sm} />
      </View>
      <SkeletonBlock width={48} height={30} borderRadius={Radius.md} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
    gap: 10,
  },
  cardLeft: {
    flex: 1,
  },
  declCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
    gap: 10,
  },
});
