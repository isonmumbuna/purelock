import { View, Text, TouchableOpacity, Modal, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { stopProtectionService } from '@/lib/services/stop-protection';
import * as Haptics from 'expo-haptics';

export interface StopProtectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function StopProtectionModal({
  visible,
  onClose,
  onConfirm,
}: StopProtectionModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>('');

  const reasons = [
    { id: 'maintenance', label: 'Device maintenance', icon: '🔧' },
    { id: 'troubleshooting', label: 'Troubleshooting issues', icon: '🔍' },
    { id: 'testing', label: 'Testing purposes', icon: '✅' },
    { id: 'other', label: 'Other reason', icon: '📝' },
  ];

  const handleConfirm = async () => {
    if (!selectedReason) {
      Alert.alert('Error', 'Please select a reason');
      return;
    }

    try {
      setLoading(true);
      const reason = reasons.find(r => r.id === selectedReason)?.label || 'User requested';
      
      await stopProtectionService.stopProtection(reason);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      
      Alert.alert(
        'Protection Stopped',
        'PureLock protection will restart in 24 hours. You can manually restart it anytime from Settings.',
        [
          {
            text: 'OK',
            onPress: () => {
              onConfirm();
              onClose();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error stopping protection:', error);
      Alert.alert('Error', 'Failed to stop protection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-background rounded-t-3xl p-6 gap-4">
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="gap-2 mb-4">
              <Text className="text-2xl font-bold text-foreground">Stop Protection?</Text>
              <Text className="text-sm text-muted">
                Protection will restart automatically in 24 hours. You can also restart it manually from Settings.
              </Text>
            </View>

            {/* Warning */}
            <View className="bg-warning/10 border border-warning rounded-lg p-3 gap-2 mb-4">
              <Text className="text-sm font-semibold text-warning">⚠️ Warning</Text>
              <Text className="text-xs text-warning/70">
                While protection is stopped, you will have unrestricted access to all content. Be careful!
              </Text>
            </View>

            {/* Reason Selection */}
            <View className="gap-3 mb-4">
              <Text className="text-sm font-semibold text-foreground">Why are you stopping protection?</Text>
              
              {reasons.map(reason => (
                <TouchableOpacity
                  key={reason.id}
                  onPress={() => setSelectedReason(reason.id)}
                  className={`flex-row items-center gap-3 p-3 rounded-lg border ${
                    selectedReason === reason.id
                      ? 'bg-primary/10 border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text className="text-xl">{reason.icon}</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">{reason.label}</Text>
                  </View>
                  <View
                    className={`w-5 h-5 rounded-full border-2 ${
                      selectedReason === reason.id
                        ? 'bg-primary border-primary'
                        : 'border-border'
                    }`}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Info */}
            <View className="bg-surface rounded-lg p-3 border border-border gap-2 mb-4">
              <Text className="text-xs font-semibold text-foreground">What happens next?</Text>
              <Text className="text-xs text-muted leading-relaxed">
                • Protection will be disabled for 24 hours{'\n'}
                • All blocking features will be inactive{'\n'}
                • Statistics will continue to be logged{'\n'}
                • You can restart protection anytime
              </Text>
            </View>
          </ScrollView>

          {/* Actions */}
          <View className="flex-row gap-3 mt-4">
            <TouchableOpacity
              onPress={onClose}
              disabled={loading}
              className="flex-1 bg-surface border border-border rounded-lg p-4"
            >
              <Text className="text-base font-semibold text-foreground text-center">Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleConfirm}
              disabled={loading || !selectedReason}
              className={`flex-1 rounded-lg p-4 ${
                loading || !selectedReason ? 'bg-error/50' : 'bg-error'
              }`}
            >
              <Text
                className={`text-base font-semibold text-center ${
                  loading || !selectedReason ? 'text-error/50' : 'text-background'
                }`}
              >
                {loading ? 'Stopping...' : 'Stop Protection'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
