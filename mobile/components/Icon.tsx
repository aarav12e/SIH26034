/**
 * Icon — High-precision, zero-dependency vector icon component.
 * Renders sharp geometric shapes & monochrome typography symbols
 * that dynamically respect the `color` prop without cartoon emojis.
 */
import React from "react";
import { View, Text, TextStyle, ViewStyle, StyleSheet } from "react-native";

// Non-emoji monochrome text glyphs that render crisply and respect font color
const MONO_GLYPHS: Record<string, string> = {
  // Navigation & UI
  "chevron-forward": "›",
  "chevron-down": "⌄",
  "chevron-up": "⌃",
  "chevron-back": "‹",
  "close": "✕",
  "close-circle": "✕",
  "add": "+",
  "add-circle": "+",
  "search": "⌕",
  "menu": "≡",
  "remove": "—",
  "settings": "⚙",
  "arrow-back": "←",
  "arrow-forward": "→",

  // Status & Compliance
  "checkmark": "✓",
  "checkmark-circle": "✓",
  "checkmark-done": "✓✓",
  "alert-circle": "!",
  "help-circle": "?",
  "warning": "▲",
  "warning-outline": "△",

  // Data & Symbols
  "cube": "◈",
  "cube-outline": "◇",
  "barcode-outline": "|||",
  "grid": "⊞",
  "grid-outline": "⊟",
  "scan": "⌖",
  "flag": "⚑",
  "scales": "⚖",

  // AI & Highlights (Gemini/AI crisp 4-point star)
  "sparkles": "✦",
  "star": "★",
  "star-outline": "☆",
  "refresh": "↻",
  "time": "⏱",
  "trending-up": "↑",
  "trending-down": "↓",
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: any;
}

export function Icon({ name, size = 16, color = "#0F172A", style }: IconProps) {
  // ── 1. Geometric Vector Implementations for Core Icons ──

  if (name === "camera") {
    const w = size * 1.15;
    const h = size * 0.85;
    const lensSize = size * 0.42;
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        {/* Top flash / prism bump */}
        <View
          style={{
            width: w * 0.36,
            height: h * 0.22,
            backgroundColor: color,
            borderTopLeftRadius: 2,
            borderTopRightRadius: 2,
            marginBottom: -1,
          }}
        />
        {/* Main camera body */}
        <View
          style={{
            width: w,
            height: h,
            borderRadius: 3,
            borderWidth: Math.max(1.5, size * 0.08),
            borderColor: color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Lens */}
          <View
            style={{
              width: lensSize,
              height: lensSize,
              borderRadius: lensSize / 2,
              borderWidth: Math.max(1.5, size * 0.08),
              borderColor: color,
            }}
          />
        </View>
      </View>
    );
  }

  if (name === "image") {
    const boxSize = size * 0.95;
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <View
          style={{
            width: boxSize,
            height: boxSize * 0.85,
            borderRadius: 3,
            borderWidth: Math.max(1.5, size * 0.08),
            borderColor: color,
            padding: 2,
            justifyContent: "space-between",
          }}
        >
          {/* Sun / Aperture dot */}
          <View
            style={{
              width: size * 0.2,
              height: size * 0.2,
              borderRadius: size * 0.1,
              backgroundColor: color,
              alignSelf: "flex-end",
              marginRight: 1,
              marginTop: 1,
            }}
          />
          {/* Mountain silhouette bar */}
          <View
            style={{
              width: "100%",
              height: Math.max(2, size * 0.18),
              backgroundColor: color,
              borderRadius: 1,
            }}
          />
        </View>
      </View>
    );
  }

  if (name === "flash") {
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <Text
          style={{
            fontSize: size * 1.1,
            color,
            fontWeight: "900",
            lineHeight: size * 1.2,
          }}
          allowFontScaling={false}
        >
          ϟ
        </Text>
      </View>
    );
  }

  if (name === "person" || name === "person-circle") {
    const headSize = size * 0.38;
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        {/* Head */}
        <View
          style={{
            width: headSize,
            height: headSize,
            borderRadius: headSize / 2,
            backgroundColor: color,
            marginBottom: 1.5,
          }}
        />
        {/* Shoulders */}
        <View
          style={{
            width: size * 0.72,
            height: size * 0.34,
            borderTopLeftRadius: size * 0.3,
            borderTopRightRadius: size * 0.3,
            backgroundColor: color,
          }}
        />
      </View>
    );
  }

  if (name === "clipboard" || name === "document-text") {
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <View
          style={{
            width: size * 0.75,
            height: size * 0.95,
            borderRadius: 2.5,
            borderWidth: Math.max(1.5, size * 0.08),
            borderColor: color,
            paddingHorizontal: 2.5,
            paddingVertical: 3,
            justifyContent: "space-around",
          }}
        >
          <View style={{ height: 1.5, backgroundColor: color, width: "70%" }} />
          <View style={{ height: 1.5, backgroundColor: color, width: "85%" }} />
          <View style={{ height: 1.5, backgroundColor: color, width: "50%" }} />
        </View>
      </View>
    );
  }

  if (name === "shield-checkmark" || name === "shield") {
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <View
          style={{
            width: size * 0.82,
            height: size * 0.92,
            borderWidth: Math.max(1.5, size * 0.08),
            borderColor: color,
            borderTopLeftRadius: 3,
            borderTopRightRadius: 3,
            borderBottomLeftRadius: size * 0.45,
            borderBottomRightRadius: size * 0.45,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: size * 0.48,
              color,
              fontWeight: "900",
              marginTop: -1,
            }}
            allowFontScaling={false}
          >
            ✓
          </Text>
        </View>
      </View>
    );
  }

  if (name === "trash") {
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <View
          style={{
            width: size * 0.7,
            height: 2,
            backgroundColor: color,
            marginBottom: 1,
            borderRadius: 1,
          }}
        />
        <View
          style={{
            width: size * 0.58,
            height: size * 0.65,
            borderWidth: Math.max(1.5, size * 0.08),
            borderColor: color,
            borderBottomLeftRadius: 2,
            borderBottomRightRadius: 2,
          }}
        />
      </View>
    );
  }

  // ── 2. Crisp Monochrome Glyph Fallback ──
  const char = MONO_GLYPHS[name] ?? "•";
  return (
    <Text
      style={[
        {
          fontSize: size,
          color,
          lineHeight: size * 1.2,
          includeFontPadding: false,
          textAlignVertical: "center",
          fontWeight: "700",
        },
        style,
      ]}
      allowFontScaling={false}
    >
      {char}
    </Text>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});

