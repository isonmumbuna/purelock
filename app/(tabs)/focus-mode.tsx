import { ScrollView, Text, View, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function FocusModeScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Focus Mode</Text>
            <Text className="text-base text-muted">Block distracting apps temporarily</Text>
          </View>

          {/* Info Card */}
          <View className="bg-primary/10 border border-primary rounded-lg p-4 gap-2">
            <Text className="font-semibold text-foreground">Coming Soon</Text>
            <Text className="text-sm text-muted">
              Focus Mode allows you to temporarily block selected apps for a set duration to help you stay productive.
            </Text>
          </View>

          {/* Feature List */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Features</Text>
            <View className="gap-2">
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <Text className="text-lg">⏱️</Text>
                <Text className="flex-1 text-foreground">Customizable durations</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <Text className="text-lg">📱</Text>
                <Text className="flex-1 text-foreground">Select apps to block</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <Text className="text-lg">🔒</Text>
                <Text className="flex-1 text-foreground">Cannot be disabled early</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
