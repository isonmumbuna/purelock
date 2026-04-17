import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function AccountabilityScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Accountability</Text>
            <Text className="text-base text-muted">Share your progress</Text>
          </View>

          <View className="bg-primary/10 border border-primary rounded-lg p-4 gap-2">
            <Text className="font-semibold text-foreground">Coming Soon</Text>
            <Text className="text-sm text-muted">
              Accountability features will help you stay accountable to a trusted partner.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
