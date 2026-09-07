/**
 * NirikshanAI — Enforcement Officer Profile & Registry Credentials Screen
 *
 * Professional GovTech Design:
 * - Officer credentials & role validation badge with gradient avatar
 * - Statutory Act and legal authority references
 * - Navigation shortcuts to Dashboard, Rules, Products, Violations
 * - Secure sign out with cache clearing
 */
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Icon } from "../components/Icon";
import { RootStackParamList } from "../App";
import { clearMobileCache } from "../lib/api";
import { Colors, Typography, Radius, Spacing, Shadow } from "../lib/theme";

type RootNav = NativeStackNavigationProp<RootStackParamList>;

interface StoredUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

const ROLE_LABEL: Record<string, string> = {
  inspector: "Legal Metrology Officer",
  admin: "Supervisory Administrator",
  consumer: "Public Consumer Mode",
};

const ROLE_COLOR: Record<string, string> = {
  inspector: Colors.accentLight,
  admin: Colors.partialCompliant,
  consumer: Colors.inconclusive,
};

export default function ProfileScreen() {
  const navigation = useNavigation<RootNav>();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync("lm_user").then((raw) => {
      if (raw) setUser(JSON.parse(raw));
    });
  }, []);

  async function handleLogout() {
    Alert.alert("Sign Out", "Sign out of your NirikshanAI inspection session?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await SecureStore.deleteItemAsync("lm_token");
          await SecureStore.deleteItemAsync("lm_user");
          clearMobileCache();
          navigation.replace("Login");
        },
      },
    ]);
  }

  const initials =
    user?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "LM";

  const roleColor = ROLE_COLOR[user?.role ?? "inspector"] ?? Colors.accentLight;

  const quickLinks = [
    { label: "Dashboard Overview", icon: "grid" as const, nav: "Dashboard" },
    { label: "Violations Monitor", icon: "warning" as const, nav: "Violations" },
    { label: "Products Registry", icon: "cube" as const, nav: "Products" },
    { label: "Statutory Rules", icon: "book" as const, nav: "Rules" },
  ];

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bg} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Officer Avatar & Identity ─────────────────────── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={[styles.avatarCircle, { borderColor: roleColor }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.name}>{user?.full_name ?? "Enforcement Officer"}</Text>
          <Text style={styles.email}>{user?.email ?? "officer@nirikshan.ai"}</Text>
          <View style={[styles.roleBadge, { backgroundColor: roleColor + "18", borderColor: roleColor + "55" }]}>
            <Icon name="shield-checkmark" size={12} color={roleColor} />
            <Text style={[styles.roleBadgeText, { color: roleColor }]}>
              {ROLE_LABEL[user?.role ?? "inspector"] ?? "Authorized Officer"}
            </Text>
          </View>
        </View>

        {/* ── Quick Nav Links ────────────────────────────────── */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>QUICK NAVIGATION</Text>
          {quickLinks.map((link, idx) => (
            <React.Fragment key={link.nav}>
              <TouchableOpacity
                style={styles.navRow}
                onPress={() => (navigation as any).navigate(link.nav)}
                activeOpacity={0.7}
              >
                <View style={styles.navIconBox}>
                  <Icon name={link.icon} size={16} color={Colors.accent} />
                </View>
                <Text style={styles.navLabel}>{link.label}</Text>
                <Icon name="chevron-forward" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
              {idx < quickLinks.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* ── Credential Details ─────────────────────────────── */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>OFFICER CREDENTIALS</Text>
          <InfoRow label="Officer Dossier ID" value={user?.id ? user.id.slice(0, 16) + "…" : "—"} mono />
          <Divider />
          <InfoRow label="Assigned Role" value={ROLE_LABEL[user?.role ?? ""] ?? "Inspector"} />
          <Divider />
          <InfoRow
            label="Registry Status"
            value={user?.is_active !== false ? "Active (Verified)" : "Inactive"}
            highlight
          />
        </View>

        {/* ── Legal Framework ────────────────────────────────── */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>STATUTORY AUTHORITY</Text>
          <InfoRow label="Governing Act" value="The Legal Metrology Act, 2009" />
          <Divider />
          <InfoRow label="Primary Rules" value="LM (Packaged Commodities) Rules, 2011" />
          <Divider />
          <InfoRow label="Enforcing Ministry" value="Department of Consumer Affairs, GoI" />
          <Divider />
          <InfoRow label="Active Rule Catalog" value="88 Statutory Rules" highlight />
        </View>

        {/* ── Sign Out ───────────────────────────────────────── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Icon name="log-out-outline" size={18} color={Colors.nonCompliant} />
          <Text style={styles.logoutBtnText}>Sign Out from Platform</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>NirikshanAI v1.0 · SIH 2026</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value, mono, highlight }: { label: string; value: string; mono?: boolean; highlight?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, mono && styles.infoValueMono, highlight && styles.infoValueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  avatarSection: { alignItems: "center", paddingVertical: Spacing.xl },
  avatarRing: {
    padding: 3,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Colors.accent,
    marginBottom: Spacing.sm,
    ...Shadow.glowAccent,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  avatarText: { color: "#FFF", fontSize: Typography.xxl, fontWeight: Typography.extrabold },
  name: { color: Colors.textPrimary, fontSize: Typography.xl, fontWeight: Typography.bold },
  email: { color: Colors.textSecondary, fontSize: Typography.sm, marginTop: 2 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    marginTop: Spacing.md,
  },
  roleBadgeText: { fontSize: Typography.xs, fontWeight: Typography.bold },

  infoCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardSectionTitle: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    fontWeight: Typography.bold,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },

  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: Spacing.md,
  },
  navIconBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: { flex: 1, color: Colors.textPrimary, fontSize: Typography.sm, fontWeight: Typography.semibold },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  infoLabel: { color: Colors.textSecondary, fontSize: Typography.sm },
  infoValue: { color: Colors.textPrimary, fontSize: Typography.sm, fontWeight: Typography.semibold },
  infoValueMono: { fontFamily: "monospace", color: Colors.textMuted, fontSize: Typography.xs },
  infoValueHighlight: { color: Colors.compliant, fontWeight: Typography.bold },

  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 4 },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.bgMuted,
    borderWidth: 1,
    borderColor: Colors.nonCompliantBorder,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
  },
  logoutBtnText: { color: Colors.nonCompliant, fontSize: Typography.sm, fontWeight: Typography.bold },

  versionText: {
    color: Colors.textMuted,
    fontSize: Typography.xxs,
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
