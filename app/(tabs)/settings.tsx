import { ScrollView, Text, View, Pressable, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useState } from "react";

export default function SettingsScreen() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Settings</Text>
            <Text className="text-base text-muted">Customize your protection</Text>
          </View>

          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Appearance</Text>
            <View className="bg-surface rounded-lg p-4 flex-row items-center justify-between">
              <Text className="text-foreground">Dark Mode</Text>
              <Switch value={darkMode} onValueChange={setDarkMode} />
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">About</Text>
            <View className="bg-surface rounded-lg p-4 gap-3">
              <View className="flex-row justify-between">
                <Text className="text-muted">Version</Text>
                <Text className="text-foreground font-semibold">1.0.0</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
