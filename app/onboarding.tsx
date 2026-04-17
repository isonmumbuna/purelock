import { ScrollView, Text, View, TouchableOpacity, TextInput, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { storageService } from '@/lib/services/storage';
import { authService } from '@/lib/services/auth';
import * as Haptics from 'expo-haptics';

const PROTECTION_LAYERS = [
  {
    id: 'dns',
    title: 'DNS Blocking',
    description: 'Blocks access to 250+ known adult websites at the DNS level',
    icon: '🌐',
  },
  {
    id: 'keywords',
    title: 'Keyword Filtering',
    description: 'Prevents searches for explicit content with 500+ blocked keywords',
    icon: '🔍',
  },
  {
    id: 'images',
    title: 'Image Detection',
    description: 'Uses AI to detect and filter explicit images in real-time',
    icon: '📸',
  },
  {
    id: 'apps',
    title: 'App Blocking',
    description: 'Blocks installation and use of 55+ known adult apps',
    icon: '📱',
  },
  {
    id: 'browser',
    title: 'Safe Browser',
    description: 'Built-in browser with enforced safe search and filtering',
    icon: '🔒',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (step < PROTECTION_LAYERS.length) {
      setStep(step + 1);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePrevious = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const validatePassword = () => {
    setPasswordError(null);

    if (!password.trim()) {
      setPasswordError('Please enter a password');
      return false;
    }

    if (password.length < 4) {
      setPasswordError('Password must be at least 4 characters');
      return false;
    }

    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSetPassword = async () => {
    if (!validatePassword()) {
      return;
    }

    try {
      setLoading(true);
      await authService.setPassword(password);
      
      if (biometricEnabled) {
        await authService.enableBiometric();
      }

      await storageService.setOnboardingCompleted(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error setting password:', error);
      setPasswordError('Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    try {
      // Set default password if skipped
      await authService.setPassword('1234');
      await storageService.setOnboardingCompleted(true);
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error skipping onboarding:', error);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Progress Indicator */}
          <View className="gap-2">
            <View className="flex-row gap-1">
              {PROTECTION_LAYERS.map((_, index) => (
                <View
                  key={index}
                  className={`flex-1 h-1 rounded-full ${
                    index <= step ? 'bg-primary' : 'bg-border'
                  }`}
                />
              ))}
            </View>
            <Text className="text-xs text-muted">
              Step {step + 1} of {PROTECTION_LAYERS.length + 1}
            </Text>
          </View>

          {/* Welcome Screen */}
          {step === 0 && (
            <View className="gap-6 items-center py-8">
              <View className="w-24 h-24 rounded-full bg-primary/10 items-center justify-center">
                <Text className="text-6xl">🛡️</Text>
              </View>

              <View className="gap-2 items-center">
                <Text className="text-4xl font-bold text-foreground">Welcome to PureLock</Text>
                <Text className="text-base text-muted text-center">
                  Your offline protection against explicit content
                </Text>
              </View>

              <View className="w-full bg-surface rounded-xl p-4 border border-border gap-3">
                <Text className="text-sm font-semibold text-foreground">Five Protection Layers</Text>
                <Text className="text-xs text-muted leading-relaxed">
                  PureLock uses five independent filtering systems to protect you from adult
                  content. All filtering happens locally on your device—no data is sent anywhere.
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleNext}
                className="w-full bg-primary rounded-lg p-4 mt-4"
              >
                <Text className="text-base font-semibold text-background text-center">
                  Learn About Protection Layers
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Protection Layers Info */}
          {step > 0 && step <= PROTECTION_LAYERS.length && (
            <View className="gap-6 py-8">
              <View className="gap-4 items-center">
                <Text className="text-6xl">{PROTECTION_LAYERS[step - 1].icon}</Text>
                <View className="gap-2 items-center">
                  <Text className="text-2xl font-bold text-foreground">
                    {PROTECTION_LAYERS[step - 1].title}
                  </Text>
                  <Text className="text-base text-muted text-center">
                    {PROTECTION_LAYERS[step - 1].description}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-3">
                {step > 1 && (
                  <TouchableOpacity
                    onPress={handlePrevious}
                    className="flex-1 bg-surface border border-border rounded-lg p-3"
                  >
                    <Text className="text-base font-semibold text-foreground text-center">
                      ← Back
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={handleNext}
                  className={`flex-1 rounded-lg p-3 ${
                    step === PROTECTION_LAYERS.length ? 'bg-success' : 'bg-primary'
                  }`}
                >
                  <Text className="text-base font-semibold text-background text-center">
                    {step === PROTECTION_LAYERS.length ? 'Next: Set Password' : 'Next →'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Password Setup */}
          {step === PROTECTION_LAYERS.length + 1 && (
            <View className="gap-6 py-8">
              <View className="gap-2 items-center">
                <Text className="text-3xl font-bold text-foreground">Set Your Password</Text>
                <Text className="text-base text-muted text-center">
                  Protect your protection settings with a strong password
                </Text>
              </View>

              {passwordError && (
                <View className="bg-error/10 border border-error rounded-lg p-3 gap-1">
                  <Text className="text-sm font-semibold text-error">Error</Text>
                  <Text className="text-xs text-error/70">{passwordError}</Text>
                </View>
              )}

              <View className="gap-3">
                <TextInput
                  placeholder="Enter password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  editable={!loading}
                  className="w-full bg-surface border border-border rounded-lg p-3 text-foreground"
                />

                <TextInput
                  placeholder="Confirm password"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  editable={!loading}
                  className="w-full bg-surface border border-border rounded-lg p-3 text-foreground"
                />
              </View>

              <View className="bg-surface rounded-lg p-3 border border-border gap-2">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm font-semibold text-foreground">
                    Enable Biometric Authentication
                  </Text>
                  <Switch value={biometricEnabled} onValueChange={setBiometricEnabled} />
                </View>
                <Text className="text-xs text-muted">
                  Use Face ID or Fingerprint for faster access
                </Text>
              </View>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handlePrevious}
                  className="flex-1 bg-surface border border-border rounded-lg p-3"
                >
                  <Text className="text-base font-semibold text-foreground text-center">
                    ← Back
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSetPassword}
                  disabled={loading}
                  className={`flex-1 rounded-lg p-3 ${
                    loading ? 'bg-muted/50' : 'bg-success'
                  }`}
                >
                  <Text
                    className={`text-base font-semibold text-center ${
                      loading ? 'text-muted' : 'text-background'
                    }`}
                  >
                    {loading ? 'Setting up...' : 'Complete Setup'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={handleSkip} className="items-center py-2">
                <Text className="text-sm text-muted font-semibold">Skip for now</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
