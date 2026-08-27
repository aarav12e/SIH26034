/**
 * LoginScreen — Premium, government-tech splash + login form.
 *
 * Design: full-screen deep-navy gradient, animated glassmorphism card,
 * glowing LM logo mark, professional typography.
 */
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { loginRequest } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("inspector@lminspect.app");
  const [password, setPassword] = useState("inspector123");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Entrance animations
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(30)).current;
  const glowPulse = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(cardTranslateY, { toValue: 0, useNativeDriver: true, tension: 50, friction: 8 }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowPulse, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Required", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const data = await loginRequest(email.trim().toLowerCase(), password);
      await SecureStore.setItemAsync("lm_token", data.access_token);
      await SecureStore.setItemAsync("lm_user", JSON.stringify(data.user));
      navigation.replace("Main");
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Check your credentials and ensure the backend is reachable.";
      Alert.alert("Sign-in failed", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Background Circles (decorative) */}
        <View style={styles.bgCircle1} />
        <View style={styles.bgCircle2} />

        {/* Logo area */}
        <Animated.View style={[styles.logoWrap, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          <Animated.View style={[styles.glowRing, { opacity: glowPulse }]} />
          <View style={styles.logo}>
            <Text style={styles.logoLM}>NAI</Text>
          </View>
          <Text style={styles.appName}>NirikshanAI</Text>
          <Text style={styles.tagline}>Legal Metrology Inspection & Compliance Platform</Text>

          <View style={styles.govBadge}>
            <Text style={styles.govBadgeText}>🇮🇳 Department of Consumer Affairs</Text>
          </View>
        </Animated.View>

        {/* Login Card */}
        <Animated.View
          style={[styles.card, { opacity: cardOpacity, transform: [{ translateY: cardTranslateY }] }]}
        >
          <Text style={styles.cardTitle}>Field Inspector Sign-in</Text>
          <Text style={styles.cardSubtitle}>Access is restricted to authorized Legal Metrology Officers</Text>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              style={[styles.input, focusedField === "email" && styles.inputFocused]}
              placeholder="officer@department.gov.in"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField("email")}
              onBlur={() => setFocusedField(null)}
            />
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={[styles.input, focusedField === "password" && styles.inputFocused]}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField("password")}
              onBlur={() => setFocusedField(null)}
            />
          </View>

          {/* Sign-in Button */}
          <TouchableOpacity
            style={[styles.signInBtn, loading && styles.signInBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <View style={styles.spinner} />
                <Text style={styles.signInBtnText}>Authenticating…</Text>
              </View>
            ) : (
              <Text style={styles.signInBtnText}>Sign In  →</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.demoNote}>
            Demo: inspector@lminspect.app / inspector123
          </Text>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            NirikshanAI v1.0  ·  AI-assisted compliance, not a final legal determination
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: 32,
  },

  // Decorative background blobs
  bgCircle1: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(59,130,246,0.06)",
    top: -80,
    right: -100,
  },
  bgCircle2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(124,58,237,0.04)",
    bottom: 200,
    left: -80,
  },

  // Logo
  logoWrap: {
    alignItems: "center",
    marginBottom: 36,
    width: "100%",
  },
  glowRing: {
    position: "absolute",
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.accentGlow,
    top: -8,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    ...Shadow.accent,
  },
  logoLM: {
    color: "#fff",
    fontWeight: Typography.extrabold,
    fontSize: 26,
    letterSpacing: 1,
  },
  appName: {
    color: Colors.textPrimary,
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  govBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  govBadgeText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    letterSpacing: 0.5,
  },

  // Form Card
  card: {
    width: "100%",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    ...Shadow.card,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: 4,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 17,
    marginBottom: Spacing.xl,
  },
  fieldGroup: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    marginBottom: 6,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: Colors.bgMuted,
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
  signInBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: Spacing.md,
    ...Shadow.accent,
  },
  signInBtnDisabled: {
    opacity: 0.7,
  },
  signInBtnText: {
    color: "#fff",
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    letterSpacing: 0.3,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  spinner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
  },
  demoNote: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: "center",
    marginTop: Spacing.md,
    fontStyle: "italic",
  },

  // Footer
  footer: {
    marginTop: 28,
    paddingHorizontal: Spacing.md,
  },
  footerText: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: "center",
    lineHeight: 17,
  },
});
