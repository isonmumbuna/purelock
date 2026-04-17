import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function StatisticsScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Statistics</Text>
            <Text className="text-base text-muted">Your protection history</Text>
          </View>

          {/* Weekly Summary */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">This Week</Text>
            <View className="bg-surface rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-foreground">Total Blocks</Text>
                <Text className="text-2xl font-bold text-primary">0</Text>
              </View>
              <View className="h-1 bg-border rounded-full" />
              <View className="flex-row justify-between items-center">
                <Text className="text-muted text-sm">Sites Blocked</Text>
                <Text className="text-foreground font-semibold">0</Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-muted text-sm">Searches Blocked</Text>
                <Text className="text-foreground font-semibold">0</Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-muted text-sm">Images Blocked</Text>
                <Text className="text-foreground font-semibold">0</Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-muted text-sm">Apps Blocked</Text>
                <Text className="text-foreground font-semibold">0</Text>
              </View>
            </View>
          </View>

          {/* Recent Activity */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Recent Activity</Text>
            <View className="bg-surface rounded-lg p-4">
              <Text className="text-muted text-center">No activity yet</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
