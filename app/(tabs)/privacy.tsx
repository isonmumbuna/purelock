import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function PrivacyScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Privacy</Text>
            <Text className="text-base text-muted">Your data protection</Text>
          </View>
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Data Protection</Text>
            <View className="bg-surface rounded-lg p-4 gap-2">
              <Text className="text-sm text-foreground">✓ All filtering is local</Text>
              <Text className="text-sm text-foreground">✓ No data is shared</Text>
              <Text className="text-sm text-foreground">✓ No cloud storage</Text>
              <Text className="text-sm text-foreground">✓ No tracking</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
