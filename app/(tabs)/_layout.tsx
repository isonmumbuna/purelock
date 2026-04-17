import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          href: null,
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: "Statistics",
          href: null,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          href: null,
        }}
      />
      <Tabs.Screen
        name="focus-mode"
        options={{
          title: "Focus",
          href: null,
        }}
      />
      <Tabs.Screen
        name="accountability"
        options={{
          title: "Accountability",
          href: null,
        }}
      />
      <Tabs.Screen
        name="safe-browser"
        options={{
          title: "Browser",
          href: null,
        }}
      />
      <Tabs.Screen
        name="privacy"
        options={{
          title: "Privacy",
          href: null,
        }}
      />
    </Tabs>
  );
}
