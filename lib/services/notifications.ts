import * as Notifications from 'expo-notifications';
import { storageService } from './storage';

/**
 * Push Notifications Service
 * Handles accountability alerts, protection reports, and system notifications
 */

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationsService = {
  /**
   * Initialize notifications
   */
  async initialize(): Promise<void> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Notification permissions not granted');
      }
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
    }
  },

  /**
   * Send accountability alert to partner
   */
  async sendAccountabilityAlert(blockedContent: {
    type: 'domain' | 'keyword' | 'app';
    content: string;
    timestamp: number;
  }): Promise<void> {
    try {
      const accountabilityEnabled = await storageService.getAccountabilityEnabled();
      if (!accountabilityEnabled) return;

      const partner = await storageService.getAccountabilityPartner();
      if (!partner) return;

      const title = 'PureLock Alert';
      const body = `Blocked ${blockedContent.type}: ${blockedContent.content}`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'accountability_alert',
            blockedContent: JSON.stringify(blockedContent),
            partner,
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send accountability alert:', error);
    }
  },

  /**
   * Send daily protection summary
   */
  async sendDailyReport(): Promise<void> {
    try {
      const blockedSites = await storageService.getBlockedSitesCount();
      const blockedSearches = await storageService.getBlockedSearchesCount();
      const blockedApps = await storageService.getBlockedAppsCount();
      const total = blockedSites + blockedSearches + blockedApps;

      if (total === 0) return;

      const title = 'PureLock Daily Report';
      const body = `${total} items blocked today: ${blockedSites} sites, ${blockedSearches} searches, ${blockedApps} apps`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'daily_report',
            stats: JSON.stringify({
              blockedSites,
              blockedSearches,
              blockedApps,
              total,
            }),
          },
        },
        trigger: {
          hour: 20, // 8 PM
          minute: 0,
          repeats: true,
        },
      });
    } catch (error) {
      console.error('Failed to send daily report:', error);
    }
  },

  /**
   * Send weekly accountability report
   */
  async sendWeeklyReport(): Promise<void> {
    try {
      const accountabilityEnabled = await storageService.getAccountabilityEnabled();
      if (!accountabilityEnabled) return;

      const activityLog = await storageService.getActivityLog();
      
      // Filter logs from past 7 days
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const weeklyLogs = activityLog.filter(
        (log) => new Date(log.timestamp).getTime() > sevenDaysAgo
      );

      if (weeklyLogs.length === 0) return;

      const title = 'PureLock Weekly Report';
      const body = `${weeklyLogs.length} items blocked this week. Review your activity.`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'weekly_report',
            logCount: weeklyLogs.length,
          },
        },
        trigger: {
          weekday: 1, // Monday
          hour: 10,
          minute: 0,
          repeats: true,
        },
      });
    } catch (error) {
      console.error('Failed to send weekly report:', error);
    }
  },

  /**
   * Send focus mode reminder
   */
  async sendFocusModeReminder(minutesRemaining: number): Promise<void> {
    try {
      const title = 'Focus Mode Active';
      const body = `${minutesRemaining} minutes remaining in focus mode`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'focus_mode_reminder',
            minutesRemaining,
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send focus mode reminder:', error);
    }
  },

  /**
   * Send stop protection warning
   */
  async sendStopProtectionWarning(hoursRemaining: number): Promise<void> {
    try {
      const title = 'Protection Disabled';
      const body = `Protection will resume in ${hoursRemaining} hours`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'stop_protection_warning',
            hoursRemaining,
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send stop protection warning:', error);
    }
  },

  /**
   * Send protection resumed notification
   */
  async sendProtectionResumedNotification(): Promise<void> {
    try {
      const title = 'Protection Resumed';
      const body = 'PureLock protection is now active again';

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'protection_resumed',
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send protection resumed notification:', error);
    }
  },

  /**
   * Send suspicious app detected notification
   */
  async sendSuspiciousAppDetected(appName: string): Promise<void> {
    try {
      const title = 'Suspicious App Detected';
      const body = `${appName} has been detected and blocked`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'suspicious_app_detected',
            appName,
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send suspicious app notification:', error);
    }
  },

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  },

  /**
   * Get notification listener
   */
  addNotificationListener(callback: (notification: Notifications.Notification) => void) {
    return Notifications.addNotificationResponseReceivedListener((response) => {
      callback(response.notification);
    });
  },

  /**
   * Remove notification listener
   */
  removeNotificationListener(subscription: Notifications.EventSubscription) {
    subscription.remove();
  },
};
