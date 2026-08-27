/**
 * NirikshanAI — Official Enforcement Portal & Officer Authentication
 *
 * Symmetrical, Executive GovTech Design:
 * - Perfectly aligned header crest and typography
 * - Clean 3-Segment Role Switcher (Field Officer / Administrator / Public)
 * - Standardized 50px input fields with left-aligned icons & labels
 * - High-authority Sapphire CTA with instant sign-in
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
  SafeAreaView,
  StatusBar,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { loginRequest } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const ROLES = [
  {
    key: "inspector",
    label: "Inspector",
    sub: "Field Officer",
    email: "inspector@nirikshan.ai",
    pass: "inspector123",
  },
  {
    key: "admin",
    label: "Admin",
    sub: "Supervisor",
    email: "admin@nirikshan.ai",
    pass: "admin123",
  },
  {
    key: "consumer",
    label: "Consumer",
    sub: "Public Mode",
    email: "consumer@nirikshan.ai",
    pass: "consumer123",
  },
];

export default function LoginScreen({ navigation }: Props) {
  const [activeRoleKey, setActiveRoleKey] = useState("inspector");
  const [email, setEmail] = useState("inspector@nirikshan.ai");
  const [password, setPassword] = useState("inspector123");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(cardTranslateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }),
    ]).start();
  }, []);

  function handleRoleSelect(role: typeof ROLES[0]) {
    setActiveRoleKey(role.key);
    setEmail(role.email);
    setPassword(role.pass);
  }

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Credentials Required", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const data = await loginRequest(email.trim().toLowerCase(), password);
      await SecureStore.setItemAsync("lm_token", data.access_token);
      await SecureStore.setItemAsync("lm_user", JSON.stringify(data.user));
      navigation.replace("Main");
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        "Authentication failed. Please verify your credentials and ensure the backend is active.";
      Alert.alert("Authentication Failure", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header Brand Section */}
          <View style={styles.headerSection}>
            <View style={styles.govBadge}>
              <Text style={styles.govBadgeText}>
                GOVERNMENT OF INDIA • LEGAL METROLOGY
              </Text>
            </View>

            <View style={styles.logoBadge}>
              <Text style={styles.logoBadgeText}>NAI</Text>
            </View>

            <Text style={styles.appName}>NirikshanAI</Text>
            <Text style={styles.tagline}>
              Packaged Commodities Compliance & Inspection Platform
            </Text>
          </View>

          {/* Symmetrical Role Segment Switcher */}
          <View style={styles.roleSwitcherContainer}>
            <Text style={styles.roleSwitcherLabel}>SELECT ACCESS ROLE</Text>
            <View style={styles.roleSegment}>
              {ROLES.map((r) => {
                const isSelected = activeRoleKey === r.key;
                return (
                  <TouchableOpacity
                    key={r.key}
                    style={[
                      styles.roleTab,
                      isSelected && styles.roleTabActive,
                    ]}
                    onPress={() => handleRoleSelect(r)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.roleTabText,
                        isSelected && styles.roleTabTextActive,
                      ]}
                    >
                      {r.label}
                    </Text>
                    <Text
                      style={[
                        styles.roleTabSub,
                        isSelected && styles.roleTabSubActive,
                      ]}
                    >
                      {r.sub}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Main Login Form Card */}
          <Animated.View
            style={[
              styles.card,
              {
                opacity: cardOpacity,
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Officer Authentication</Text>
              <Text style={styles.cardSubtitle}>
                Sign in to verify and enforce Legal Metrology standards
              </Text>
            </View>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>OFFICIAL EMAIL ADDRESS</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "email" && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>✉️</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="officer@nirikshan.ai"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>SECURITY PASSWORD</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "password" && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Submit CTA */}
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.88}
            >
              <Text style={styles.submitButtonText}>
                {loading ? "Authenticating Officer..." : "Sign In to Registry  →"}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Statutory Footer Notice */}
          <View style={styles.footerSection}>
            <Text style={styles.footerLegal}>
              Statutory Enforcement under The Legal Metrology Act, 2009 & Packaged Commodities Rules, 2011.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    alignItems: "stretch",
  },

  // Header Brand
  headerSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  govBadge: {
    backgroundColor: Colors.accentSubtle,
    borderWidth: 1,
    borderColor: Colors.accentGlow,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
  },
  govBadgeText: {
    color: Colors.accentLight,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
    textAlign: "center",
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.accentLight,
    ...Shadow.glowAccent,
  },
  logoBadgeText: {
    color: "#FFF",
    fontSize: Typography.xxl,
    fontWeight: Typography.extrabold,
    letterSpacing: 1.5,
  },
  appName: {
    color: Colors.textPrimary,
    fontSize: Typography.xxxl,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: "center",
    marginTop: 4,
    maxWidth: 300,
    lineHeight: 18,
  },

  // Role Switcher
  roleSwitcherContainer: {
    marginBottom: Spacing.lg,
  },
  roleSwitcherLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  roleSegment: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roleTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: Radius.sm,
  },
  roleTabActive: {
    backgroundColor: Colors.accent,
  },
  roleTabText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  roleTabTextActive: {
    color: "#FFF",
  },
  roleTabSub: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    marginTop: 1,
  },
  roleTabSubActive: {
    color: "#E0E7FF",
  },

  // Login Card
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardHeader: {
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 17,
  },

  // Inputs
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 50,
    paddingHorizontal: Spacing.md,
  },
  inputWrapperFocused: {
    borderColor: Colors.accentLight,
    backgroundColor: Colors.bgElevated,
  },
  inputIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    height: 50,
    ...Platform.select({
      android: {
        textAlignVertical: "center",
      },
    }),
  },

  // CTA
  submitButton: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    ...Shadow.glowAccent,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },

  // Footer
  footerSection: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.md,
    alignItems: "center",
  },
  footerLegal: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    textAlign: "center",
    lineHeight: 16,
  },
});
