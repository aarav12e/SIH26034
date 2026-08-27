/**
 * ProfileScreen — Inspector profile, role info, and logout.
 */
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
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
  inspector: "Field Inspector",
  admin: "Administrator",
  consumer: "Consumer",
};
const ROLE_COLOR: Record<string, string> = {
  inspector: Colors.accent,
  admin: Colors.partialCompliant,
  consumer: Colors.compliant,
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
    Alert.alert("Sign Out", "You will be signed out of NirikshanAI.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await SecureStore.deleteItemAsync("lm_token");
          await SecureStore.deleteItemAsync("lm_user");
          navigation.replace("Login");
        },
      },
    ]);
  }

  const initials = user?.full_name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) ?? "?";
  const roleColor = ROLE_COLOR[user?.role ?? "inspector"];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { borderColor: roleColor }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.full_name ?? "—"}</Text>
        <Text style={styles.email}>{user?.email ?? "—"}</Text>

        <View style={[styles.roleBadge, { borderColor: roleColor + "40", backgroundColor: roleColor + "10" }]}>
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>
            {ROLE_LABEL[user?.role ?? "inspector"] ?? user?.role}
          </Text>
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.infoCard}>
        <InfoRow icon="🪪" label="User ID" value={user?.id ?? "—"} mono />
        <Divider />
        <InfoRow icon="📋" label="Role" value={ROLE_LABEL[user?.role ?? ""] ?? (user?.role ?? "—")} />
        <Divider />
        <InfoRow icon="✅" label="Account Status" value={user?.is_active ? "Active" : "Suspended"} />
      </View>

      {/* App Info */}
      <View style={styles.infoCard}>
        <InfoRow icon="🏛" label="Platform" value="NirikshanAI" />
        <Divider />
        <InfoRow icon="⚖" label="Governing Act" value="Legal Metrology Act, 2009" />
        <Divider />
        <InfoRow icon="📖" label="Rules Reference" value="LM (Packaged Commodities) Rules, 2011" />
        <Divider />
        <InfoRow icon="🔖" label="Version" value="1.0.0" />
      </View>

      {/* Legal Notice */}
      <View style={styles.legalCard}>
        <Text style={styles.legalTitle}>Legal Notice</Text>
        <Text style={styles.legalText}>
          AI-generated findings are decision support tools only. All enforcement actions and compliance determinations must be taken by authorized Legal Metrology Officers under the Legal Metrology Act, 2009 and applicable rules. This platform does not constitute a legal determination.
        </Text>
        <Text style={styles.legalSource}>
          Source: consumeraffairs.gov.in/pages/legal-metrology-act
        </Text>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={styles.logoutBtnText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 48 }} />
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, mono = false }: { icon: string; label: string; value: string; mono?: boolean }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.icon}>{icon}</Text>
      <View style={rowStyles.texts}>
        <Text style={rowStyles.label}>{label}</Text>
        <Text style={[rowStyles.value, mono && rowStyles.mono]} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}
const rowStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  icon: { fontSize: 18, width: 24, textAlign: "center" },
  texts: { flex: 1 },
  label: { color: Colors.textMuted, fontSize: Typography.xs, textTransform: "uppercase", letterSpacing: 0.4 },
  value: { color: Colors.textPrimary, fontSize: Typography.sm, fontWeight: Typography.medium, marginTop: 1 },
  mono: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: Typography.xs },
});

function Divider() {
  return <View style={{ height: 1, backgroundColor: Colors.border }} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },

  avatarSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.bgCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    marginBottom: 12,
    ...Shadow.accent,
  },
  avatarText: { color: Colors.textPrimary, fontSize: Typography.xxl, fontWeight: Typography.bold },
  name: { color: Colors.textPrimary, fontSize: Typography.xl, fontWeight: Typography.bold },
  email: { color: Colors.textSecondary, fontSize: Typography.sm, marginTop: 2 },
  roleBadge: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  roleBadgeText: { fontSize: Typography.sm, fontWeight: Typography.semibold },

  infoCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },

  legalCard: {
    backgroundColor: "rgba(245,158,11,0.05)",
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  legalTitle: {
    color: Colors.partialCompliant,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginBottom: 6,
  },
  legalText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    lineHeight: 18,
  },
  legalSource: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    marginTop: 8,
    textDecorationLine: "underline",
  },

  logoutBtn: {
    backgroundColor: Colors.bgCard,
    borderWidth: 2,
    borderColor: Colors.nonCompliant + "50",
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: "center",
  },
  logoutBtnText: {
    color: Colors.nonCompliant,
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
  },
});
