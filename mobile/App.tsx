/**
 * NirikshanAI — Root Navigation
 *
 * Structure:
 *   Login (full-screen, no tab bar)
 *     └── Main (bottom tab navigator)
 *           ├── Home (inspection list)
 *           ├── NewInspection
 *           ├── Profile
 *           └── [Modal stack — no tab bar]
 *                 ├── Capture
 *                 └── Review
 *
 * Bottom Tab Bar design:
 * - Deep navy background (#0D1527)
 * - Electric blue active indicator
 * - Unicode icons (no external icon pack dependency)
 * - Safe area aware
 */
import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";

import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import NewInspectionScreen from "./screens/NewInspectionScreen";
import CaptureScreen from "./screens/CaptureScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ProfileScreen from "./screens/ProfileScreen";
import { Colors, Typography, Radius } from "./lib/theme";

// ── Type definitions ────────────────────────────────────────────────────────

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Capture: { inspectionId: string };
  Review: { inspectionId: string };
};

export type MainTabParamList = {
  Home: undefined;
  NewInspection: undefined;
  ProfileTab: undefined; // Must match Tab.Screen name below
};

// ── Navigators ───────────────────────────────────────────────────────────────

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ── Tab Icons ─────────────────────────────────────────────────────────────────

function TabIcon({ icon, label, focused }: { icon: string; label: string; focused: boolean }) {
  return (
    <View style={[tabStyles.iconWrap, focused && tabStyles.iconWrapActive]}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>{icon}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
    gap: 3,
  },
  iconWrapActive: {
    backgroundColor: Colors.accentGlow,
  },
  icon: {
    fontSize: 22,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    color: Colors.navInactive,
    fontWeight: Typography.medium,
    letterSpacing: 0.3,
  },
  labelActive: {
    color: Colors.navActive,
    fontWeight: Typography.semibold,
  },
});

// ── Main Tab Navigator ────────────────────────────────────────────────────────

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.bgCard,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
          elevation: 0,
          shadowOpacity: 0,
        } as any,
        headerTitleStyle: {
          color: Colors.textPrimary,
          fontSize: Typography.lg,
          fontWeight: Typography.bold,
        },
        headerTintColor: Colors.accent,
        tabBarStyle: {
          backgroundColor: Colors.navBg,
          borderTopWidth: 1,
          borderTopColor: Colors.navBorder,
          height: Platform.OS === "ios" ? 82 : 62,
          paddingBottom: Platform.OS === "ios" ? 20 : 8,
          paddingTop: 8,
          elevation: 20,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
        },
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: "My Inspections",
          headerTitle: () => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={headerStyles.logoMark}>
                <Text style={headerStyles.logoText}>NAI</Text>
              </View>
              <View>
                <Text style={headerStyles.title}>NirikshanAI</Text>
                <Text style={headerStyles.subtitle}>Legal Metrology Inspection</Text>
              </View>
            </View>
          ),
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📋" label="Inspections" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="NewInspection"
        component={NewInspectionScreen}
        options={{
          title: "New Inspection",
          tabBarIcon: ({ focused }) => (
            <View style={[newTabStyles.fab, focused && newTabStyles.fabActive]}>
              <Text style={newTabStyles.fabIcon}>＋</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="👤" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const headerStyles = StyleSheet.create({
  logoMark: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#fff", fontWeight: Typography.bold, fontSize: 13, letterSpacing: 0.5 },
  title: { color: Colors.textPrimary, fontSize: Typography.md, fontWeight: Typography.bold },
  subtitle: { color: Colors.textMuted, fontSize: 10 },
});

const newTabStyles = StyleSheet.create({
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.bgElevated,
    borderWidth: 2,
    borderColor: Colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  fabActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
  fabIcon: {
    color: Colors.textPrimary,
    fontSize: 26,
    lineHeight: 30,
    marginTop: 2,
  },
});

// ── Root Stack ────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: Colors.bgCard },
          headerTitleStyle: { color: Colors.textPrimary, fontSize: Typography.lg, fontWeight: Typography.bold },
          headerTintColor: Colors.accent,
          contentStyle: { backgroundColor: Colors.bg },
          headerShadowVisible: false,
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Capture"
          component={CaptureScreen}
          options={{
            title: "Capture Evidence",
            headerStyle: { backgroundColor: Colors.bgCard } as any,
          }}
        />
        <Stack.Screen
          name="Review"
          component={ReviewScreen}
          options={{
            title: "Review Findings",
            headerStyle: { backgroundColor: Colors.bgCard } as any,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
