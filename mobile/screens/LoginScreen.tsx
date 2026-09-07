/**
 * NirikshanAI — Official Enforcement Portal & Officer Authentication
 *
 * Dynamic Motion GovTech Design (Light Theme):
 * - Status bar safe padding for all Android & iOS devices
 * - Continuous ambient floating orbs & animated mesh background
 * - Rhythmic pulsating radar aura behind the government emblem shield
 * - Gentle floating micro-motion on the emblem logo
 * - Smooth spring entrance & responsive role switcher
 * - Dynamic glowing sapphire button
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
  Dimensions,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import { Icon } from "../components/Icon";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { loginRequest, registerRequest } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const ANDROID_STATUSBAR = Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

const ROLES = [
  {
    key: "inspector",
    label: "Field Officer",
    icon: "shield-checkmark" as const,
    email: "inspector@nirikshan.ai",
    pass: "inspector123",
  },
  {
    key: "admin",
    label: "Supervisor",
    icon: "settings" as const,
    email: "admin@nirikshan.ai",
    pass: "admin123",
  },
  {
    key: "consumer",
    label: "Public",
    icon: "person" as const,
    email: "consumer@nirikshan.ai",
    pass: "consumer123",
  },
];

export default function LoginScreen({ navigation }: Props) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [activeRoleKey, setActiveRoleKey] = useState("inspector");
  const [email, setEmail] = useState("inspector@nirikshan.ai");
  const [password, setPassword] = useState("inspector123");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // ── Entrance Animations ──────────────────────────────────────────────────
  const heroFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(45)).current;
  const cardFade = useRef(new Animated.Value(0)).current;

  // ── Continuous Dynamic Motion Animations ───────────────────────────────────
  // 1. Floating shield logo (gentle vertical bobbing)
  const logoFloat = useRef(new Animated.Value(0)).current;

  // 2. Pulsing aura radar rings around the shield
  const auraPulse1 = useRef(new Animated.Value(0)).current;
  const auraPulse2 = useRef(new Animated.Value(0)).current;

  // 3. Floating ambient background orb 1 (top-left blue aura)
  const orb1TranslateX = useRef(new Animated.Value(0)).current;
  const orb1TranslateY = useRef(new Animated.Value(0)).current;

  // 4. Floating ambient background orb 2 (top-right emerald aura)
  const orb2TranslateX = useRef(new Animated.Value(0)).current;
  const orb2TranslateY = useRef(new Animated.Value(0)).current;

  // 5. Subtle button glow breathing
  const btnPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // A. Staggered Entrance
    Animated.sequence([
      Animated.timing(heroFade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(cardSlide, {
          toValue: 0,
          tension: 55,
          friction: 8.5,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // B. Continuous Vertical Float on Shield Logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: -7,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(logoFloat, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // C. Pulsing Aura Waves behind Logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(auraPulse1, {
          toValue: 1,
          duration: 2400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(auraPulse1, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Staggered second aura wave
    const timer = setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(auraPulse2, {
            toValue: 1,
            duration: 2400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(auraPulse2, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, 1200);

    // D. Ambient Floating Orb 1 (X & Y drifting)
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(orb1TranslateX, {
            toValue: 18,
            duration: 3500,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb1TranslateY, {
            toValue: 14,
            duration: 4200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(orb1TranslateX, {
            toValue: 0,
            duration: 3500,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb1TranslateY, {
            toValue: 0,
            duration: 4200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // E. Ambient Floating Orb 2 (Opposite direction drifting)
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(orb2TranslateX, {
            toValue: -20,
            duration: 4000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb2TranslateY, {
            toValue: 16,
            duration: 3600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(orb2TranslateX, {
            toValue: 0,
            duration: 4000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb2TranslateY, {
            toValue: 0,
            duration: 3600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // F. Button breathing pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(btnPulse, {
          toValue: 1.02,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(btnPulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => clearTimeout(timer);
  }, []);

  function handleRoleSelect(role: (typeof ROLES)[0]) {
    setActiveRoleKey(role.key);
    if (!isSignUp) {
      setEmail(role.email);
      setPassword(role.pass);
    }
  }

  async function handleAuth() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Credentials", "Please enter your email and password.");
      return;
    }
    if (isSignUp && !fullName.trim()) {
      Alert.alert("Missing Name", "Please enter your full name.");
      return;
    }
    setLoading(true);
    try {
      if (isSignUp) {
        await registerRequest({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: activeRoleKey,
        });
      }
      const data = await loginRequest(email.trim().toLowerCase(), password);
      await SecureStore.setItemAsync("lm_token", data.access_token);
      await SecureStore.setItemAsync("lm_user", JSON.stringify(data.user));
      navigation.replace("Main", { role: data.user.role });
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        (err?.code === "ECONNREFUSED" || err?.code === "ERR_NETWORK"
          ? `Cannot reach backend. Make sure the server is running and the API URL is correct.\n\nTip: If on a physical device, verify EXPO_PUBLIC_API_URL in mobile/.env matches your machine LAN IP.`
          : isSignUp
          ? "Registration failed. Email may already be in use."
          : "Authentication failed. Please verify your credentials.");
      Alert.alert(isSignUp ? "Sign Up Failed" : "Login Failed", msg);
    } finally {
      setLoading(false);
    }
  }

  // Aura Wave 1 scale & opacity interpolation
  const auraScale1 = auraPulse1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.65],
  });
  const auraOpacity1 = auraPulse1.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0.65, 0.45, 0],
  });

  // Aura Wave 2 scale & opacity interpolation
  const auraScale2 = auraPulse2.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.65],
  });
  const auraOpacity2 = auraPulse2.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0.65, 0.45, 0],
  });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#EFF6FF" translucent={false} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Dynamic Ambient Background Canvas ─────────────────── */}
          <View style={styles.ambientContainer} pointerEvents="none">
            {/* Drifting Ambient Orb 1 (Sapphire Blue) */}
            <Animated.View
              style={[
                styles.ambientOrb,
                styles.ambientOrb1,
                {
                  transform: [
                    { translateX: orb1TranslateX },
                    { translateY: orb1TranslateY },
                  ],
                },
              ]}
            />
            {/* Drifting Ambient Orb 2 (Emerald Tint) */}
            <Animated.View
              style={[
                styles.ambientOrb,
                styles.ambientOrb2,
                {
                  transform: [
                    { translateX: orb2TranslateX },
                    { translateY: orb2TranslateY },
                  ],
                },
              ]}
            />
          </View>

          {/* ── Hero Section (with proper Android Status Bar padding) ─── */}
          <Animated.View style={[styles.hero, { opacity: heroFade }]}>
            <LinearGradient
              colors={["#EFF6FF", "#DBEAFE", "#F8FAFC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.heroBg}
            >
              {/* Official Government Regulatory Badge */}
              <View style={styles.govBadge}>
                <Icon name="flag" size={12} color={Colors.accent} />
                <Text style={styles.govBadgeText}>
                  GOVERNMENT OF INDIA  ·  LEGAL METROLOGY
                </Text>
              </View>

              {/* Dynamic Floating Logo with Concentric Pulsing Aura */}
              <View style={styles.logoAuraCenter}>
                {/* Expanding Aura Wave 1 */}
                <Animated.View
                  style={[
                    styles.auraRing,
                    {
                      transform: [{ scale: auraScale1 }],
                      opacity: auraOpacity1,
                    },
                  ]}
                />
                {/* Expanding Aura Wave 2 */}
                <Animated.View
                  style={[
                    styles.auraRing,
                    {
                      transform: [{ scale: auraScale2 }],
                      opacity: auraOpacity2,
                    },
                  ]}
                />

                {/* Floating Bobbing Shield Emblem */}
                <Animated.View
                  style={[
                    styles.logoFloatWrapper,
                    { transform: [{ translateY: logoFloat }] },
                  ]}
                >
                  <View style={styles.logoRing}>
                    <LinearGradient
                      colors={[Colors.brandGradient1, Colors.brandGradient2]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.logoGradient}
                    >
                      <Icon name="shield-checkmark" size={34} color="#FFF" />
                    </LinearGradient>
                  </View>
                </Animated.View>
              </View>

              {/* App Brand & Identity */}
              <Text style={styles.appName}>
                Nirikshan<Text style={styles.appNameAccent}>AI</Text>
              </Text>
              <Text style={styles.tagline}>
                Legal Metrology Packaging Enforcement Suite
              </Text>

              {/* Dynamic Highlights Pills */}
              <View style={styles.statPills}>
                {[
                  { icon: "document-text", val: "Rule 6", label: "PCR 2011" },
                  { icon: "shield-half", val: "AI+OCR", label: "Extraction" },
                  { icon: "checkmark-circle", val: "Sec 65B", label: "Certified" },
                ].map((s) => (
                  <View key={s.label} style={styles.statPill}>
                    <Icon name={s.icon} size={12} color={Colors.accent} />
                    <Text style={styles.statPillVal}>{s.val}</Text>
                    <Text style={styles.statPillLabel}>{s.label}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>
          </Animated.View>

          {/* ── Slide-up Interactive Login Card ───────────────────── */}
          <Animated.View
            style={[
              styles.card,
              {
                opacity: cardFade,
                transform: [{ translateY: cardSlide }],
              },
            ]}
          >
            {/* Auth Mode Toggle: Sign In vs Create Account */}
            <View style={styles.authModeToggle}>
              <TouchableOpacity
                style={[styles.authModeTab, !isSignUp && styles.authModeTabActive]}
                onPress={() => {
                  setIsSignUp(false);
                  setEmail(ROLES[0].email);
                  setPassword(ROLES[0].pass);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.authModeText, !isSignUp && styles.authModeTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.authModeTab, isSignUp && styles.authModeTabActive]}
                onPress={() => {
                  setIsSignUp(true);
                  setEmail("");
                  setPassword("");
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.authModeText, isSignUp && styles.authModeTextActive]}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* Role Selector Header */}
            <Text style={styles.roleSelectorLabel}>
              {isSignUp ? "SELECT YOUR REGISTRATION ROLE" : "INSTANT ROLE QUICK ACCESS"}
            </Text>

            {/* Dynamic Role Selector Row */}
            <View style={styles.roleRow}>
              {ROLES.map((r) => {
                const active = activeRoleKey === r.key;
                return (
                  <TouchableOpacity
                    key={r.key}
                    style={[styles.roleChip, active && styles.roleChipActive]}
                    onPress={() => handleRoleSelect(r)}
                    activeOpacity={0.82}
                  >
                    <Icon
                      name={r.icon}
                      size={15}
                      color={active ? "#FFF" : Colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.roleChipText,
                        active && styles.roleChipTextActive,
                      ]}
                    >
                      {r.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.divider} />

            <Text style={styles.cardTitle}>
              {isSignUp ? "Create New User Account" : "User Authentication"}
            </Text>
            <Text style={styles.cardSubtitle}>
              {isSignUp
                ? "Register a distinct account to access live inspection and compliance tools"
                : "Sign in to access statutory registry & live inspection tools"}
            </Text>

            {/* Full Name Field (Only on Sign Up) */}
            {isSignUp && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>FULL NAME</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "fullName" && styles.inputWrapFocused,
                  ]}
                >
                  <Icon
                    name="person"
                    size={16}
                    color={focusedField === "fullName" ? Colors.accent : Colors.textMuted}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Ramesh Kumar"
                    placeholderTextColor={Colors.textMuted}
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => setFocusedField("fullName")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>
            )}

            {/* Email Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {isSignUp ? "EMAIL ADDRESS" : "OFFICIAL EMAIL"}
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  focusedField === "email" && styles.inputWrapFocused,
                ]}
              >
                <Icon
                  name="mail"
                  size={16}
                  color={focusedField === "email" ? Colors.accent : Colors.textMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder={isSignUp ? "user@domain.com" : "officer@nirikshan.ai"}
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

            {/* Password Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <View
                style={[
                  styles.inputWrap,
                  focusedField === "password" && styles.inputWrapFocused,
                ]}
              >
                <Icon
                  name="lock-closed"
                  size={16}
                  color={focusedField === "password" ? Colors.accent : Colors.textMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
                <TouchableOpacity
                  onPress={() => setShowPass(!showPass)}
                  style={styles.eyeBtn}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.eyeBtnText}>{showPass ? "HIDE" : "SHOW"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Animated Pulsing Auth Button */}
            <Animated.View style={{ transform: [{ scale: btnPulse }] }}>
              <TouchableOpacity
                style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                onPress={handleAuth}
                disabled={loading}
                activeOpacity={0.88}
              >
                <LinearGradient
                  colors={
                    loading
                      ? [Colors.borderStrong, Colors.borderStrong]
                      : [Colors.brandGradient1, Colors.brandGradient2]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitGradient}
                >
                  {loading ? (
                    <Text style={styles.submitText}>
                      {isSignUp ? "Creating Account…" : "Authenticating…"}
                    </Text>
                  ) : (
                    <>
                      <Icon name={isSignUp ? "person" : "log-in"} size={18} color="#FFF" />
                      <Text style={styles.submitText}>
                        {isSignUp ? "Register & Enter Registry" : "Sign In to Registry"}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Mode Switch Toggle Button */}
            <TouchableOpacity
              style={styles.toggleAuthBtn}
              onPress={() => setIsSignUp(!isSignUp)}
              activeOpacity={0.75}
            >
              <Text style={styles.toggleAuthText}>
                {isSignUp
                  ? "Already have an account? Sign In →"
                  : "Need a new citizen or officer account? Sign Up →"}
              </Text>
            </TouchableOpacity>

            {/* Statutory Footer */}
            <Text style={styles.legalText}>
              Statutory enforcement under The Legal Metrology Act, 2009 &
              Packaged Commodities Rules, 2011.
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scroll: {
    flexGrow: 1,
  },

  // ── Ambient Floating Background Orbs ──────────────
  ambientContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  ambientOrb: {
    position: "absolute",
    borderRadius: 999,
  },
  ambientOrb1: {
    width: 220,
    height: 220,
    top: -50,
    left: -40,
    backgroundColor: "rgba(59, 130, 246, 0.14)",
  },
  ambientOrb2: {
    width: 200,
    height: 200,
    top: 60,
    right: -50,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
  },

  // ── Hero Section (with Safe Status Bar spacing) ───
  hero: {
    width: "100%",
  },
  heroBg: {
    alignItems: "center",
    paddingTop: ANDROID_STATUSBAR + 16, // Fix: Prevents badge clipping behind Android camera notch
    paddingBottom: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#DBEAFE",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    marginBottom: Spacing.lg,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  govBadgeText: {
    color: "#1E40AF",
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 0.6,
  },

  // ── Logo with Pulsing Aura Waves ──────────────────
  logoAuraCenter: {
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
    position: "relative",
  },
  auraRing: {
    position: "absolute",
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: Colors.accentLight,
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },
  logoFloatWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoRing: {
    padding: 3,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 2.5,
    borderColor: "#93C5FD",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  logoGradient: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Typography ────────────────────────────────────
  appName: {
    color: Colors.textPrimary,
    fontSize: Typography.xxxl,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  appNameAccent: { color: Colors.accent },
  tagline: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 17,
    maxWidth: 280,
  },

  // ── Stat Pills ────────────────────────────────────
  statPills: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statPillVal: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  statPillLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xxs,
  },

  // ── Login Card ────────────────────────────────────
  card: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -20,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    flex: 1,
    borderTopWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 6,
  },

  // Auth mode toggle
  authModeToggle: {
    flexDirection: "row",
    backgroundColor: Colors.bgMuted,
    borderRadius: Radius.lg,
    padding: 3,
    marginBottom: Spacing.lg,
  },
  authModeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  authModeTabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  authModeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: Colors.textSecondary,
  },
  authModeTextActive: {
    color: Colors.accent,
  },

  toggleAuthBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    marginTop: Spacing.xs,
  },
  toggleAuthText: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },

  // Role selector
  roleSelectorLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.8,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: Spacing.lg,
  },
  roleChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roleChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.brandGradient1,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  roleChipText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  roleChipTextActive: {
    color: "#FFF",
    fontWeight: Typography.bold,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.lg,
  },

  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: 3,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: Spacing.lg,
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
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 50,
    paddingHorizontal: Spacing.md,
  },
  inputWrapFocused: {
    borderColor: Colors.accent,
    backgroundColor: "#FFFFFF",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    height: 50,
    ...Platform.select({ android: { textAlignVertical: "center" } }),
  },
  eyeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  eyeBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.accent,
    letterSpacing: 0.6,
  },

  // Submit Button
  submitBtn: {
    borderRadius: Radius.xl,
    overflow: "hidden",
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitGradient: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  submitText: {
    color: "#FFF",
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },

  legalText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    textAlign: "center",
    lineHeight: 16,
    paddingHorizontal: Spacing.md,
  },
});
