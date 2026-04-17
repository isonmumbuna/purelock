import { ScrollView, Text, View, Pressable, Platform } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const colors = useColors();

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-4xl font-bold text-foreground">PureLock</Text>
            <Text className="text-base text-muted">Offline Protection Active</Text>
          </View>

          {/* Protection Status Card */}
          <View
            className="rounded-2xl p-6 gap-3 bg-success/10 border border-success"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-foreground">
                Protection Status
              </Text>
              <View className="w-3 h-3 rounded-full bg-success" />
            </View>
            <Text className="text-2xl font-bold text-success">
              ACTIVE
            </Text>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Today's Stats</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Blocked Sites</Text>
                <Text className="text-2xl font-bold text-foreground">0</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Blocked Searches</Text>
                <Text className="text-2xl font-bold text-foreground">0</Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Blocked Images</Text>
                <Text className="text-2xl font-bold text-foreground">0</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Blocked Apps</Text>
                <Text className="text-2xl font-bold text-foreground">0</Text>
              </View>
            </View>
          </View>

          {/* Protection Layers */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Protection Layers</Text>
            <View className="gap-2">
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <View className="w-2 h-2 rounded-full bg-success" />
                <Text className="flex-1 text-foreground">DNS Website Blocking</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <View className="w-2 h-2 rounded-full bg-success" />
                <Text className="flex-1 text-foreground">Keyword Search Filtering</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <View className="w-2 h-2 rounded-full bg-success" />
                <Text className="flex-1 text-foreground">AI Image Detection</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <View className="w-2 h-2 rounded-full bg-success" />
                <Text className="flex-1 text-foreground">App Installation Blocking</Text>
              </View>
              <View className="flex-row items-center gap-3 bg-surface rounded-lg p-3">
                <View className="w-2 h-2 rounded-full bg-success" />
                <Text className="flex-1 text-foreground">Safe Browser</Text>
              </View>
            </View>
          </View>

          {/* Action Button */}
          <Pressable
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary rounded-lg p-4 items-center">
              <Text className="text-background font-semibold text-lg">
                View Dashboard
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
