import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import { storageService } from './storage';
import { filteringService } from './filtering';
import * as Notifications from 'expo-notifications';

const BACKGROUND_MONITOR_TASK = 'purelock-background-monitor';

/**
 * Background Monitoring Service
 * Tracks blocked content and sends notifications even when app is closed
 */
export const backgroundMonitorService = {
  /**
   * Initialize background monitoring
   */
  async initialize() {
    try {
      // Register background task
      TaskManager.defineTask(BACKGROUND_MONITOR_TASK, async () => {
        try {
          // Get today's statistics
          const stats = await storageService.getStatistics();
          const today = new Date().toDateString();
          const todayStats = stats.find(s => new Date(s.date).toDateString() === today);

          // Check if protection is active
          const protectionStatus = await storageService.getProtectionStatus();
          if (!protectionStatus.isActive) {
            return BackgroundFetch.BackgroundFetchResult.NoData;
          }

          // Send notification if significant blocks detected
          if (todayStats && todayStats.totalBlocked > 0) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: '🛡️ PureLock Protection Active',
                body: `${todayStats.totalBlocked} content blocks today`,
                data: { type: 'protection-summary' },
              },
              trigger: null,
            });
          }

          // Log background check
          await storageService.logBlockedContent({
            type: 'background-check',
            content: 'Background monitoring active',
            reason: 'Continuous protection',
            timestamp: Date.now(),
          });

          return BackgroundFetch.BackgroundFetchResult.NewData;
        } catch (error) {
          console.error('Background monitor error:', error);
          return BackgroundFetch.BackgroundFetchResult.Failed;
        }
      });

      // Register background fetch
      await BackgroundFetch.registerTaskAsync(BACKGROUND_MONITOR_TASK, {
        minimumInterval: 15 * 60, // 15 minutes
        stopOnTerminate: false,
        startOnBoot: true,
      });

      console.log('Background monitoring initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize background monitoring:', error);
      return false;
    }
  },

  /**
   * Stop background monitoring
   */
  async stop() {
    try {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_MONITOR_TASK);
      console.log('Background monitoring stopped');
      return true;
    } catch (error) {
      console.error('Failed to stop background monitoring:', error);
      return false;
    }
  },

  /**
   * Check if background monitoring is registered
   */
  async isRegistered() {
    try {
      const tasks = await TaskManager.getRegisteredTasksAsync();
      return tasks.some(task => task.taskName === BACKGROUND_MONITOR_TASK);
    } catch (error) {
      console.error('Failed to check background monitoring status:', error);
      return false;
    }
  },

  /**
   * Send immediate protection notification
   */
  async sendProtectionNotification(title: string, body: string, data?: any) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  },

  /**
   * Send weekly accountability report
   */
  async sendWeeklyReport() {
    try {
      const stats = await storageService.getStatistics();
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const weekStats = stats.filter(s => new Date(s.date) >= weekAgo);

      const totalBlocked = weekStats.reduce((sum, s) => sum + s.totalBlocked, 0);
      const blockedDomains = new Set<string>();
      const blockedKeywords = new Set<string>();

      weekStats.forEach(s => {
        s.blockedDomains?.forEach(d => blockedDomains.add(d));
        s.blockedKeywords?.forEach(k => blockedKeywords.add(k));
      });

      const body = `
Weekly Protection Report
━━━━━━━━━━━━━━━━━━━━━
Total Blocks: ${totalBlocked}
Unique Domains: ${blockedDomains.size}
Unique Keywords: ${blockedKeywords.size}

Keep up the great work! 💪
      `.trim();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Weekly Protection Report',
          body: `${totalBlocked} content blocks this week`,
          data: { type: 'weekly-report', stats: weekStats },
        },
        trigger: {
          hour: 9,
          minute: 0,
          repeats: true,
        },
      });

      console.log('Weekly report scheduled');
    } catch (error) {
      console.error('Failed to send weekly report:', error);
    }
  },

  /**
   * Send accountability partner notification
   */
  async sendAccountabilityNotification(partnerName: string, blockedCount: number) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `📢 ${partnerName} - Accountability Update`,
          body: `${blockedCount} content blocks detected today`,
          data: { type: 'accountability', partner: partnerName },
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Failed to send accountability notification:', error);
    }
  },
};
