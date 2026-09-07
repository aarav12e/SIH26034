/**
 * NirikshanAI — Root Navigation & Role-Based Workspaces
 *
 * Scoped Experiences:
 *   1. Supervisor (admin):
 *      Dashboard (Overview & Analytics) | All Cases | Scan & Check (FAB) | Public Grievances | Profile
 *   2. Field Officer (inspector):
 *      My Cases | Violations Monitor | Scan & Check (FAB) | Statutory Rules | Profile
 *   3. Public / Citizen (consumer):
 *      Scan & Check (AI Food & Compliance) | My Complaints | Nutri-Score Guide | Profile
 */
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import * as SecureStore from "expo-secure-store";

import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import DashboardScreen from "./screens/DashboardScreen";
import ScanCheckScreen from "./screens/ScanCheckScreen";
import NewInspectionScreen from "./screens/NewInspectionScreen";
import CaptureScreen from "./screens/CaptureScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ProfileScreen from "./screens/ProfileScreen";
import ViolationsScreen from "./screens/ViolationsScreen";
import ProductsScreen from "./screens/ProductsScreen";
import RulesScreen from "./screens/RulesScreen";
import ComplaintsScreen from "./screens/ComplaintsScreen";
import HealthGuideScreen from "./screens/HealthGuideScreen";
import { Colors, Typography, Radius, Spacing } from "./lib/theme";
import { Icon } from "./components/Icon";

// ── Type definitions ─────────────────────────────────────────────────────────

export type RootStackParamList = {
  Login: undefined;
  Main: { role?: string } | undefined;
  ScanCheck: undefined;
  Capture: { inspectionId: string };
  Review: { inspectionId: string };
  Products: undefined;
  Rules: undefined;
  Violations: undefined;
  Dashboard: undefined;
  Complaints: undefined;
  HealthGuide: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Dashboard: undefined;
  NewInspection: { role?: string } | undefined;
  ViolationsTab: undefined;
  ProfileTab: undefined;
  ComplaintsTab: undefined;
  HealthGuideTab: undefined;
  RulesTab: undefined;
};

// ── Navigators ────────────────────────────────────────────────────────────────

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ── Tab icon (zero font-loader dependency) ────────────────────────────────────

// ── Tab icon (Zero-dependency vector Icon component) ──────────────────────────

type TabIconProps = {
  label: string;
  iconName: string;
  focused: boolean;
  isFab?: boolean;
};

function TabIcon({ label, iconName, focused, isFab }: TabIconProps) {
  if (isFab) {
    return (
      <View style={[fabStyles.fab, focused && fabStyles.fabActive]}>
        <Icon name="camera" size={22} color="#FFFFFF" />
      </View>
    );
  }
  return (
    <View style={[tabIconStyles.wrap, focused && tabIconStyles.wrapActive]}>
      <Icon
        name={iconName}
        size={18}
        color={focused ? Colors.navActive : Colors.navInactive}
      />
      <Text style={[tabIconStyles.label, focused && tabIconStyles.labelActive]}>{label}</Text>
    </View>
  );
}

const fabStyles = StyleSheet.create({
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.accent,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  fabActive: {
    backgroundColor: Colors.brandGradient1,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
});

const tabIconStyles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.lg,
    gap: 3,
  },
  wrapActive: { backgroundColor: "rgba(37,99,235,0.08)" },
  label: {
    fontSize: 9,
    color: Colors.navInactive,
    fontWeight: Typography.semibold,
    letterSpacing: 0.2,
  },
  labelActive: { color: Colors.navActive, fontWeight: Typography.bold },
});

// ── Shared Header Title ───────────────────────────────────────────────────────

function HeaderTitle({ role }: { role: string }) {
  const subtitle =
    role === "consumer"
      ? "Consumer Protection & FSSAI INR"
      : role === "admin"
      ? "Supervisor Command & Redressal"
      : "Legal Metrology Field Inspection";

  return (
    <View style={headerStyles.row}>
      <View style={headerStyles.logoBox}>
        <Icon name="shield-checkmark" size={16} color="#FFFFFF" />
      </View>
      <View>
        <Text style={headerStyles.title}>NirikshanAI</Text>
        <Text style={headerStyles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: Colors.textPrimary, fontSize: Typography.md, fontWeight: Typography.bold },
  subtitle: { color: Colors.textSecondary, fontSize: 10 },
});

// ── Role-Based Main Tabs ───────────────────────────────────────────────────────

function MainTabs({ route }: any) {
  const [userRole, setUserRole] = useState<string>(route?.params?.role || "inspector");

  useEffect(() => {
    SecureStore.getItemAsync("lm_user").then((str) => {
      if (str) {
        try {
          const u = JSON.parse(str);
          if (u?.role) setUserRole(u.role);
        } catch {}
      }
    });
  }, [route?.params?.role]);

  const isConsumer = userRole === "consumer";
  const isSupervisor = userRole === "admin";

  return (
    <Tab.Navigator
      key={userRole} // Forces tab layout recalculation when role switches
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.bgCard,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
          elevation: 1,
          shadowColor: "#64748B",
          shadowOpacity: 0.05,
          shadowRadius: 4,
        } as any,
        headerTitleStyle: { color: Colors.textPrimary },
        headerTintColor: Colors.accent,
        tabBarStyle: {
          backgroundColor: Colors.navBg,
          borderTopWidth: 1,
          borderTopColor: Colors.navBorder,
          height: Platform.OS === "ios" ? 84 : 66,
          paddingBottom: Platform.OS === "ios" ? 22 : 8,
          paddingTop: 4,
          elevation: 8,
          shadowColor: "#64748B",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: Colors.navActive,
        tabBarInactiveTintColor: Colors.navInactive,
        headerTitle: () => <HeaderTitle role={userRole} />,
      }}
    >
      {isConsumer ? (
        <>
          <Tab.Screen
            name="NewInspection"
            component={ScanCheckScreen}
            initialParams={{ role: "consumer" }}
            options={{
              title: "Scan & Check",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="camera" label="Scan" focused={focused} isFab />
              ),
            }}
          />
          <Tab.Screen
            name="ComplaintsTab"
            component={ComplaintsScreen}
            options={{
              title: "My Complaints",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="clipboard" label="Complaints" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="HealthGuideTab"
            component={HealthGuideScreen}
            options={{
              title: "FSSAI Food Rating",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="shield-checkmark" label="FSSAI INR" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="ProfileTab"
            component={ProfileScreen}
            options={{
              title: "Profile",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="person" label="Profile" focused={focused} />
              ),
            }}
          />
        </>
      ) : isSupervisor ? (
        // ── Supervisor Tabs ──
        <>
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              title: "Dashboard",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="grid" label="Dashboard" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: "All Cases",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="clipboard" label="All Cases" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="NewInspection"
            component={ScanCheckScreen}
            initialParams={{ role: "admin" }}
            options={{
              title: "Scan & Check",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="camera" label="Scan" focused={focused} isFab />
              ),
            }}
          />
          <Tab.Screen
            name="ComplaintsTab"
            component={ComplaintsScreen}
            options={{
              title: "Public Grievances",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="scales" label="Grievances" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="ProfileTab"
            component={ProfileScreen}
            options={{
              title: "Profile",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="person" label="Profile" focused={focused} />
              ),
            }}
          />
        </>
      ) : (
        // ── Field Officer Tabs ──
        <>
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: "My Cases",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="clipboard" label="My Cases" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="ViolationsTab"
            component={ViolationsScreen}
            options={{
              title: "Violations",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="warning" label="Violations" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="NewInspection"
            component={ScanCheckScreen}
            initialParams={{ role: "inspector" }}
            options={{
              title: "Scan & Check",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="camera" label="Scan" focused={focused} isFab />
              ),
            }}
          />
          <Tab.Screen
            name="RulesTab"
            component={RulesScreen}
            options={{
              title: "Statutory Rules",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="book" label="Rules" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="ProfileTab"
            component={ProfileScreen}
            options={{
              title: "Profile",
              tabBarIcon: ({ focused }) => (
                <TabIcon iconName="person" label="Profile" focused={focused} />
              ),
            }}
          />
        </>
      )}
    </Tab.Navigator>
  );
}

// ── Root Stack ────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: Colors.bgCard },
          headerTitleStyle: {
            color: Colors.textPrimary,
            fontSize: Typography.lg,
            fontWeight: Typography.bold,
          },
          headerTintColor: Colors.accent,
          contentStyle: { backgroundColor: Colors.bg },
          headerShadowVisible: false,
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="ScanCheck"
          component={ScanCheckScreen}
          options={{ title: "Scan & Check" }}
        />
        <Stack.Screen
          name="Capture"
          component={CaptureScreen}
          options={{ title: "Capture Evidence" }}
        />
        <Stack.Screen
          name="Review"
          component={ReviewScreen}
          options={{ title: "Review Findings" }}
        />
        <Stack.Screen
          name="Products"
          component={ProductsScreen}
          options={{ title: "Products Registry" }}
        />
        <Stack.Screen
          name="Rules"
          component={RulesScreen}
          options={{ title: "Statutory Rules" }}
        />
        <Stack.Screen
          name="Violations"
          component={ViolationsScreen}
          options={{ title: "Violations Monitor" }}
        />
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: "Dashboard" }}
        />
        <Stack.Screen
          name="Complaints"
          component={ComplaintsScreen}
          options={{ title: "Public Grievances" }}
        />
        <Stack.Screen
          name="HealthGuide"
          component={HealthGuideScreen}
          options={{ title: "FSSAI Indian Nutrition Rating (INR)" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
