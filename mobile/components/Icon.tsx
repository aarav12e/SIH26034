/**
 * Icon — Zero-dependency icon component using Unicode symbols.
 * Drop-in replacement for Ionicons that doesn't rely on font loading,
 * so it works reliably in all Expo Go versions without version conflicts.
 */
import React from "react";
import { Text, TextStyle } from "react-native";

// Map of icon names → Unicode/emoji characters
const ICONS: Record<string, string> = {
  // Navigation & UI
  "chevron-forward": "›",
  "chevron-down": "⌄",
  "chevron-up": "⌃",
  "close": "✕",
  "close-circle": "✕",
  "add": "+",
  "add-circle": "+",
  "search": "⌕",
  "menu": "☰",
  "eye": "👁",
  "eye-off": "⊘",
  "ellipse-outline": "○",
  "remove": "—",
  "settings": "⚙",

  // Status & Compliance
  "checkmark-circle": "✓",
  "checkmark-done": "✓✓",
  "alert-circle": "⚠",
  "help-circle": "?",
  "warning": "⚠",
  "warning-outline": "⚠",
  "shield-checkmark": "🛡",
  "shield-half": "🛡",
  "shield": "🛡",

  // Documents & Data
  "clipboard": "📋",
  "clipboard-outline": "📋",
  "document-text": "📄",
  "document-text-outline": "📄",
  "document-outline": "📄",
  "book": "📖",
  "book-outline": "📖",
  "library": "📚",

  // Objects
  "cube": "◉",
  "cube-outline": "○",
  "barcode-outline": "⬛",
  "business-outline": "🏢",

  // People & Auth
  "person": "👤",
  "person-circle": "👤",
  "person-circle-outline": "👤",
  "log-in": "→",
  "log-out-outline": "←",

  // Time & Status
  "time": "⏱",
  "grid": "⊞",
  "grid-outline": "⊟",

  // Indicators
  "trending-up": "↑",
  "trending-down": "↓",

  // Connectivity & Network
  "flag": "⚑",
  "mail": "✉",
  "lock-closed": "🔒",

  // Misc
  "camera": "📷",
  "image": "🖼",
  "sparkles": "✨",
  "flash": "⚡",
  "arrow-back": "←",
  "star": "★",
  "star-outline": "☆",
  "heart": "♥",
  "information-circle": "ⓘ",
  "refresh": "↻",
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: TextStyle;
}

export function Icon({ name, size = 16, color = "#0F172A", style }: IconProps) {
  const char = ICONS[name] ?? "•";
  return (
    <Text
      style={[
        {
          fontSize: size,
          color,
          lineHeight: size * 1.2,
          includeFontPadding: false,
          textAlignVertical: "center",
        },
        style,
      ]}
      allowFontScaling={false}
    >
      {char}
    </Text>
  );
}
