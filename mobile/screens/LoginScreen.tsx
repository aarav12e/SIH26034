/**
 * NirikshanAI — Official Mobile Enforcement & Citizen Authentication
 *
 * Dynamic Motion-Active GovTech UI (Single-Viewport, Zero Scrolling):
 * - Drifting ambient floating background gradient orbs (Sapphire & Emerald)
 * - Gentle vertical bobbing floating shield emblem
 * - Pulsating concentric radar waves behind the government shield
 * - Breathing pulsing sapphire/emerald action button
 * - Staggered spring entrance on load
 * - Interactive 1-tap quick role access & strict public citizen registration
 * - 100% Single-Viewport Fit: Everything visible without scrolling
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
  SafeAreaView,
  StatusBar,
  Easing,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import { Icon } from "../components/Icon";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { loginRequest, registerRequest, API_BASE_URL, setApiBaseUrl } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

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

  // ── Dynamic Backend Server Connection ──────────────────────────────────────
  const [currentServerUrl, setCurrentServerUrl] = useState(API_BASE_URL);
  const [showServerModal, setShowServerModal] = useState(false);
  const [serverInputText, setServerInputText] = useState(API_BASE_URL);

  // ── Entrance Animations ───────────────────────────────────────────────────
  const heroFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(35)).current;
  const cardFade = useRef(new Animated.Value(0)).current;

  // ── Continuous Motion Animations ──────────────────────────────────────────
  // 1. Vertical float on Shield logo
  const logoFloat = useRef(new Animated.Value(0)).current;

  // 2. Pulsing aura radar rings
  const auraPulse1 = useRef(new Animated.Value(0)).current;
  const auraPulse2 = useRef(new Animated.Value(0)).current;

  // 3. Floating ambient background orb 1 (Sapphire)
  const orb1TranslateX = useRef(new Animated.Value(0)).current;
  const orb1TranslateY = useRef(new Animated.Value(0)).current;

  // 4. Floating ambient background orb 2 (Emerald)
  const orb2TranslateX = useRef(new Animated.Value(0)).current;
  const orb2TranslateY = useRef(new Animated.Value(0)).current;

  // 5. Breathing submit button pulse
  const btnPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // A. Staggered Entrance
    Animated.sequence([
      Animated.timing(heroFade, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.spring(cardSlide, {
          toValue: 0,
          tension: 65,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // B. Continuous Vertical Float on Shield Logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: -5,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(logoFloat, {
          toValue: 0,
          duration: 1800,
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
          duration: 2200,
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

    const timer = setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(auraPulse2, {
            toValue: 1,
            duration: 2200,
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
    }, 1100);

    // D. Ambient Floating Orb 1
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(orb1TranslateX, {
            toValue: 16,
            duration: 3600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb1TranslateY, {
            toValue: -12,
            duration: 3200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(orb1TranslateX, {
            toValue: 0,
            duration: 3600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb1TranslateY, {
            toValue: 0,
            duration: 3200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // E. Ambient Floating Orb 2
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(orb2TranslateX, {
            toValue: -16,
            duration: 3400,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb2TranslateY, {
            toValue: 14,
            duration: 3000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(orb2TranslateX, {
            toValue: 0,
            duration: 3400,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(orb2TranslateY, {
            toValue: 0,
            duration: 3000,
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
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(btnPulse, {
          toValue: 1,
          duration: 1500,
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

  async function handleSaveServerUrl() {
    if (!serverInputText.trim()) return;
    try {
      const updated = await setApiBaseUrl(serverInputText.trim());
      setCurrentServerUrl(updated);
      setShowServerModal(false);
      Alert.alert("Server Configured", `Updated server address to:\n${updated}`);
    } catch {
      Alert.alert("Error", "Could not save server address.");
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
          role: "consumer", // Strictly Public Citizen account
        });
      }
      const data = await loginRequest(email.trim().toLowerCase(), password);
      await SecureStore.setItemAsync("lm_token", data.access_token);
      await SecureStore.setItemAsync("lm_user", JSON.stringify(data.user));
      navigation.replace("Main", { role: data.user.role });
    } catch (err: any) {
      const isNetErr =
        err?.code === "ECONNREFUSED" ||
        err?.code === "ERR_NETWORK" ||
        err?.message?.toLowerCase().includes("network error") ||
        err?.message?.toLowerCase().includes("timeout");

      if (isNetErr) {
        Alert.alert(
          "Backend Connection Failed",
          `Unable to reach NirikshanAI server at:\n${currentServerUrl}\n\nMake sure your phone and Mac are connected to the same Wi-Fi network and the backend server is running.`,
          [
            { text: "Change Server IP", onPress: () => setShowServerModal(true) },
            { text: "OK", style: "cancel" },
          ]
        );
      } else {
        const msg =
          err?.response?.data?.detail ||
          (isSignUp
            ? "Registration failed. Email may already be in use."
            : "Authentication failed. Please verify your credentials.");
        Alert.alert(isSignUp ? "Sign Up Failed" : "Login Failed", msg);
      }
    } finally {
      setLoading(false);
    }
  }

  // Aura Wave interpolations
  const auraScale1 = auraPulse1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.55],
  });
  const auraOpacity1 = auraPulse1.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0.6, 0.35, 0],
  });
  const auraScale2 = auraPulse2.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.55],
  });
  const auraOpacity2 = auraPulse2.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0.6, 0.35, 0],
  });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#EFF6FF" translucent={false} />

      {/* ── Ambient Floating Glow Orbs in Background ── */}
      <View style={styles.ambientContainer} pointerEvents="none">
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

      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          {/* ── Dynamic Hero Header (Compact, Motion-Active) ── */}
          <Animated.View style={[styles.heroWrap, { opacity: heroFade }]}>
            {/* Government Tricolor Top Badge */}
            <View style={styles.govBadge}>
              <Text style={styles.govFlag}>🇮🇳</Text>
              <Text style={styles.govBadgeText}>GOVERNMENT OF INDIA · LEGAL METROLOGY</Text>
              <View style={styles.liveGridDot} />
            </View>

            {/* Floating Bobbing Shield with Pulsating Concentric Aura */}
            <View style={styles.emblemRow}>
              <View style={styles.emblemContainer}>
                {/* Aura Ring 1 */}
                <Animated.View
                  style={[
                    styles.auraRing,
                    {
                      transform: [{ scale: auraScale1 }],
                      opacity: auraOpacity1,
                    },
                  ]}
                />
                {/* Aura Ring 2 */}
                <Animated.View
                  style={[
                    styles.auraRing,
                    {
                      transform: [{ scale: auraScale2 }],
                      opacity: auraOpacity2,
                    },
                  ]}
                />
                {/* Bobbing Floating Shield */}
                <Animated.View
                  style={[
                    styles.shieldWrap,
                    { transform: [{ translateY: logoFloat }] },
                  ]}
                >
                  <LinearGradient
                    colors={[Colors.brandGradient1, Colors.brandGradient2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.shieldGradient}
                  >
                    <Icon name="shield-checkmark" size={26} color="#FFF" />
                  </LinearGradient>
                </Animated.View>
              </View>

              <View style={styles.brandCol}>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.brandTitle}>
                    Nirikshan<Text style={styles.brandAccent}>AI</Text>
                  </Text>
                  <View style={styles.officialPill}>
                    <Text style={styles.officialPillText}>PCR 2011</Text>
                  </View>
                </View>
                <Text style={styles.brandSubtitle}>
                  Legal Metrology Packaging Enforcement Suite
                </Text>
              </View>
            </View>

            {/* Dynamic Interactive Stat Badges */}
            <View style={styles.statPillsRow}>
              {[
                { icon: "document-text" as const, val: "Rule 6", label: "PCR 2011" },
                { icon: "shield-half" as const, val: "AI+OCR", label: "Scanner" },
                { icon: "checkmark-circle" as const, val: "Sec 65B", label: "Certified" },
              ].map((s) => (
                <View key={s.label} style={styles.statPill}>
                  <Icon name={s.icon} size={11} color={Colors.accent} />
                  <Text style={styles.statPillVal}>{s.val}</Text>
                  <Text style={styles.statPillLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* ── Reactive Slide-up Auth Card (Fits 100% Without Scrolling) ── */}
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
                  setActiveRoleKey(ROLES[0].key);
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
                  setActiveRoleKey("consumer");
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

            {/* Quick Access Roles (Sign In) OR Citizen Banner (Create Account) */}
            {!isSignUp ? (
              <View style={styles.roleSection}>
                <Text style={styles.roleLabel}>INSTANT 1-TAP ROLE ACCESS</Text>
                <View style={styles.roleRow}>
                  {ROLES.map((r) => {
                    const active = activeRoleKey === r.key;
                    return (
                      <TouchableOpacity
                        key={r.key}
                        style={[styles.roleChip, active && styles.roleChipActive]}
                        onPress={() => handleRoleSelect(r)}
                        activeOpacity={0.8}
                      >
                        <Icon
                          name={r.icon}
                          size={13}
                          color={active ? "#FFF" : Colors.textSecondary}
                        />
                        <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                          {r.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View style={styles.citizenBanner}>
                <Icon name="person" size={14} color="#0D9488" />
                <Text style={styles.citizenBannerText}>
                  Self-registration creates a <Text style={{ fontWeight: "700" }}>Public Citizen</Text> consumer account.
                </Text>
              </View>
            )}

            {/* Reactive Input Fields */}
            <View style={styles.formWrap}>
              {/* Full Name (Sign Up only) */}
              {isSignUp && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>FULL NAME</Text>
                  <View style={[styles.inputWrap, focusedField === "fullName" && styles.inputWrapFocused]}>
                    <Icon name="person" size={14} color={focusedField === "fullName" ? Colors.accent : "#94A3B8"} style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Ramesh Kumar"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onChangeText={setFullName}
                      onFocus={() => setFocusedField("fullName")}
                      onBlur={() => setFocusedField(null)}
                    />
                  </View>
                </View>
              )}

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{isSignUp ? "CITIZEN EMAIL" : "OFFICIAL EMAIL"}</Text>
                <View style={[styles.inputWrap, focusedField === "email" && styles.inputWrapFocused]}>
                  <Icon name="mail" size={14} color={focusedField === "email" ? Colors.accent : "#94A3B8"} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder={isSignUp ? "citizen@domain.com" : "officer@nirikshan.ai"}
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PASSWORD</Text>
                <View style={[styles.inputWrap, focusedField === "password" && styles.inputWrapFocused]}>
                  <Icon name="lock-closed" size={14} color={focusedField === "password" ? Colors.accent : "#94A3B8"} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPass}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPass(!showPass)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.eyeBtnText}>{showPass ? "HIDE" : "SHOW"}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Breathing Glowing Submit Button */}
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
                        ? ["#94A3B8", "#64748B"]
                        : isSignUp
                        ? ["#0D9488", "#059669"]
                        : [Colors.brandGradient1, Colors.brandGradient2]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitGrad}
                  >
                    <Icon name={isSignUp ? "person-add" : "arrow-forward"} size={16} color="#FFF" />
                    <Text style={styles.submitBtnText}>
                      {loading
                        ? (isSignUp ? "Creating Account…" : "Authenticating…")
                        : (isSignUp ? "Create Citizen Account" : "Sign In to Registry")}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Animated.View>

          {/* ── Bottom Legal Footnote & Server Status ── */}
          <View style={styles.bottomFootnote}>
            <TouchableOpacity
              style={styles.serverPill}
              onPress={() => {
                setServerInputText(currentServerUrl);
                setShowServerModal(true);
              }}
              activeOpacity={0.75}
            >
              <View style={styles.serverStatusDot} />
              <Text style={styles.serverPillText} numberOfLines={1}>
                Backend: {currentServerUrl}
              </Text>
              <Icon name="settings" size={10} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.footnoteLegal}>
              Statutory verification under The Legal Metrology Act, 2009 &amp; PCR 2011
            </Text>
            <Text style={styles.footnoteSec}>
              Sec 65B Indian Evidence Act Certified · SHA-256 Verified
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ── Server IP Configuration Modal ── */}
      <Modal
        visible={showServerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowServerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Icon name="settings" size={18} color={Colors.accent} />
              <Text style={styles.modalTitle}>Backend Server Address</Text>
            </View>
            <Text style={styles.modalSub}>
              Enter your Mac's LAN IP address running the NirikshanAI backend:
            </Text>
            <TextInput
              style={styles.modalInput}
              value={serverInputText}
              onChangeText={setServerInputText}
              placeholder="http://10.184.249.117:8000"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowServerModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveServerUrl}
              >
                <Text style={styles.modalSaveBtnText}>Save &amp; Reconnect</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  keyboardWrap: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: ANDROID_STATUSBAR + 6,
    paddingBottom: 8,
  },

  // ── Ambient Background Orbs ──
  ambientContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  ambientOrb: {
    position: "absolute",
    borderRadius: 999,
  },
  ambientOrb1: {
    width: 200,
    height: 200,
    top: -40,
    left: -30,
    backgroundColor: "rgba(59, 130, 246, 0.12)",
  },
  ambientOrb2: {
    width: 180,
    height: 180,
    top: 50,
    right: -40,
    backgroundColor: "rgba(16, 185, 129, 0.10)",
  },

  // ── Hero Section (Compact & Motion-Active) ──
  heroWrap: {
    gap: 8,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  govFlag: {
    fontSize: 11,
    lineHeight: 13,
  },
  govBadgeText: {
    color: "#1E40AF",
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  liveGridDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#059669",
  },

  // Emblem and Brand
  emblemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 4,
  },
  emblemContainer: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  auraRing: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.accentLight,
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },
  shieldWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  shieldGradient: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  brandCol: {
    flex: 1,
  },
  brandTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  brandAccent: {
    color: Colors.accent,
  },
  officialPill: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  officialPillText: {
    fontSize: 8.5,
    fontWeight: "800",
    color: "#475569",
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },

  // Stat Pills
  statPillsRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 2,
  },
  statPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: Radius.full,
    paddingVertical: 4,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statPillVal: {
    color: Colors.textPrimary,
    fontSize: 10,
    fontWeight: "800",
  },
  statPillLabel: {
    color: Colors.textSecondary,
    fontSize: 9,
  },

  // ── Auth Card ──
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 15,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  // Mode Switcher
  authModeToggle: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
  },
  authModeTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  authModeTabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  authModeText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#64748B",
  },
  authModeTextActive: {
    color: Colors.accent,
    fontWeight: "800",
  },

  // Roles on Sign In
  roleSection: {
    marginBottom: 9,
  },
  roleLabel: {
    fontSize: 8.5,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.6,
    textAlign: "center",
    marginBottom: 5,
  },
  roleRow: {
    flexDirection: "row",
    gap: 6,
  },
  roleChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6.5,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  roleChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  roleChipText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#475569",
  },
  roleChipTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  // Citizen Notice on Sign Up
  citizenBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0FDFA",
    borderWidth: 1,
    borderColor: "#CCFBF1",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5.5,
    marginBottom: 9,
  },
  citizenBannerText: {
    fontSize: 10.5,
    color: "#0F766E",
    flex: 1,
    lineHeight: 14,
  },

  // Form Fields
  formWrap: {
    gap: 8,
  },
  inputGroup: {
    gap: 2.5,
  },
  inputLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.4,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    paddingHorizontal: 10,
  },
  inputWrapFocused: {
    borderColor: Colors.accent,
    backgroundColor: "#FFFFFF",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 7,
  },
  textInput: {
    flex: 1,
    color: "#0F172A",
    fontSize: 12.5,
    height: 40,
  },
  eyeBtnText: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Colors.accent,
    paddingHorizontal: 3,
  },

  // Action Button
  submitBtn: {
    borderRadius: 11,
    overflow: "hidden",
    marginTop: 3,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    height: 43,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  // ── Bottom Footnote ──
  bottomFootnote: {
    alignItems: "center",
    gap: 2,
    paddingVertical: 1,
  },
  serverPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
    alignSelf: "center",
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  serverStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  serverPillText: {
    color: "#64748B",
    fontSize: 9,
    fontWeight: "600",
    maxWidth: 240,
  },
  footnoteLegal: {
    fontSize: 9,
    color: "#94A3B8",
    textAlign: "center",
  },
  footnoteSec: {
    fontSize: 8.5,
    color: "#CBD5E1",
    fontWeight: "600",
  },

  // ── Server Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: Radius.xl,
    padding: 20,
    width: "100%",
    maxWidth: 340,
    ...Shadow.card,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  modalSub: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 18,
    marginBottom: 14,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFC",
    marginBottom: 16,
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelBtnText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  modalSaveBtn: {
    flex: 1.5,
    backgroundColor: Colors.accent,
    paddingVertical: 10,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSaveBtnText: {
    color: "#FFFFFF",
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
});
