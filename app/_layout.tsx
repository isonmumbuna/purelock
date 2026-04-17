import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Platform } from "react-native";

import { ThemeProvider } from "@/lib/theme-provider";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const content = (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="oauth/callback" />
      </Stack>
      <StatusBar style="auto" />
    </GestureHandlerRootView>
  );

  return (
    <NavigationContainer>
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          {content}
        </SafeAreaProvider>
      </ThemeProvider>
    </NavigationContainer>
  );
}
