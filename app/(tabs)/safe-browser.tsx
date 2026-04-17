import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function SafeBrowserScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Safe Browser</Text>
            <Text className="text-base text-muted">Browse safely with protection</Text>
          </View>
          <View className="bg-primary/10 border border-primary rounded-lg p-4 gap-2">
            <Text className="font-semibold text-foreground">Built-in Protection</Text>
            <Text className="text-sm text-muted">
              The Safe Browser enforces safe search and blocks adult content in real-time.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
