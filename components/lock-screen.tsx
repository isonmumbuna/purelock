import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from './screen-container';
import { authService } from '@/lib/services/auth';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';

export interface LockScreenProps {
  onUnlock: () => void;
  title?: string;
  subtitle?: string;
  allowBiometric?: boolean;
}

export function LockScreen({
  onUnlock,
  title = 'Enter Password',
  subtitle = 'Protection requires authentication',
  allowBiometric = true,
}: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  const [remainingAttempts, setRemainingAttempts] = useState(5);

  useEffect(() => {
    checkBiometric();
    checkLockStatus();
  }, []);

  const checkBiometric = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (compatible) {
        const available = await LocalAuthentication.isEnrolledAsync();
        if (available) {
          const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
          const isFaceID = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
          const isFingerprint = types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
          
          setBiometricAvailable(true);
          if (isFaceID) setBiometricType('Face ID');
          else if (isFingerprint) setBiometricType('Fingerprint');
        }
      }
    } catch (error) {
      console.error('Error checking biometric:', error);
    }
  };

  const checkLockStatus = async () => {
    try {
      const authState = await authService.getAuthState();
      if (authState.isLocked && authState.lockTimeout) {
        const remainingSeconds = Math.ceil((authState.lockTimeout - Date.now()) / 1000);
        setError(`Account locked. Try again in ${remainingSeconds} seconds.`);
      }
    } catch (error) {
      console.error('Error checking lock status:', error);
    }
  };

  const handleBiometric = async () => {
    try {
      setLoading(true);
      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false,
      });

      if (result.success) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onUnlock();
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError('Biometric authentication failed');
      }
    } catch (error) {
      console.error('Biometric error:', error);
      setError('Biometric authentication error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const isValid = await authService.verifyPasswordWithAttempts(password);
      if (isValid) {
        setPassword('');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onUnlock();
      }
    } catch (err: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err.message || 'Authentication failed');
      setPassword('');

      // Get lock attempts count
      const authState = await authService.getAuthState();
      if (authState.lockAttempts > 0) {
        setRemainingAttempts(5 - authState.lockAttempts);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPassword('');
    setError(null);
  };

  const [authState, setAuthState] = useState<any>(null);

  useEffect(() => {
    const loadAuthState = async () => {
      const state = await authService.getAuthState();
      setAuthState(state);
    };
    loadAuthState();
  }, []);

  const isLocked = authState?.isLocked || remainingAttempts <= 0;

  return (
    <ScreenContainer className="p-4 justify-center">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View className="gap-8 items-center">
          {/* Icon/Logo */}
          <View className="w-20 h-20 rounded-full bg-primary/10 items-center justify-center">
            <Text className="text-4xl">🔒</Text>
          </View>

          {/* Title */}
          <View className="gap-2 items-center">
            <Text className="text-3xl font-bold text-foreground">{title}</Text>
            <Text className="text-base text-muted text-center">{subtitle}</Text>
          </View>

          {/* Error Message */}
          {error && (
            <View className="w-full bg-error/10 border border-error rounded-lg p-3 gap-1">
              <Text className="text-sm font-semibold text-error">Authentication Error</Text>
              <Text className="text-xs text-error/70">{error}</Text>
            </View>
          )}

          {/* Biometric Button */}
          {biometricAvailable && allowBiometric && !isLocked && (
            <TouchableOpacity
              onPress={handleBiometric}
              disabled={loading}
              className="w-full bg-primary rounded-lg p-4"
            >
              <Text className="text-base font-semibold text-background text-center">
                {loading ? 'Authenticating...' : `Unlock with ${biometricType}`}
              </Text>
            </TouchableOpacity>
          )}

          {/* Divider */}
          {biometricAvailable && allowBiometric && !isLocked && (
            <View className="w-full flex-row items-center gap-3">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-xs text-muted">OR</Text>
              <View className="flex-1 h-px bg-border" />
            </View>
          )}

          {/* Password Input */}
          {!isLocked ? (
            <View className="w-full gap-3">
              <TextInput
                placeholder="Enter your password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!loading}
                className="w-full bg-surface border border-border rounded-lg p-3 text-foreground text-base"
              />

              <TouchableOpacity
                onPress={handlePasswordSubmit}
                disabled={loading || !password.trim()}
                className={`w-full rounded-lg p-4 ${
                  loading || !password.trim() ? 'bg-muted/50' : 'bg-primary'
                }`}
              >
                <Text
                  className={`text-base font-semibold text-center ${
                    loading || !password.trim() ? 'text-muted' : 'text-background'
                  }`}
                >
                  {loading ? 'Verifying...' : 'Unlock'}
                </Text>
              </TouchableOpacity>

              {password && (
                <TouchableOpacity onPress={handleClear} className="items-center py-2">
                  <Text className="text-sm text-muted font-semibold">Clear</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View className="w-full bg-error/10 border border-error rounded-lg p-4 gap-2 items-center">
              <Text className="text-sm font-semibold text-error">Account Locked</Text>
              <Text className="text-xs text-error/70 text-center">
                Too many failed attempts. Please try again in 5 minutes.
              </Text>
            </View>
          )}

          {/* Attempts Counter */}
          {!isLocked && remainingAttempts < 5 && (
            <Text className="text-xs text-warning">
              {remainingAttempts} attempt{remainingAttempts !== 1 ? 's' : ''} remaining
            </Text>
          )}

          {/* Info */}
          <View className="w-full bg-surface rounded-lg p-3 border border-border gap-1">
            <Text className="text-xs font-semibold text-foreground">Security Note</Text>
            <Text className="text-xs text-muted leading-relaxed">
              This password protects your protection settings. Keep it secure and don't share it
              with anyone.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
