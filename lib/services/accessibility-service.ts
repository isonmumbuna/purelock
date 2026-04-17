import { NativeModules } from 'react-native';
import { storageService } from './storage';

const { AccessibilityServiceModule } = NativeModules;

/**
 * Accessibility Service
 * Manages system-wide browser and app monitoring
 */
export const AccessibilityServiceManager = {
  /**
   * Check if accessibility service is enabled
   */
  async isEnabled(): Promise<boolean> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.isServiceEnabled) {
        return await AccessibilityServiceModule.isServiceEnabled();
      }
      return false;
    } catch (error) {
      console.error('Failed to check accessibility service status:', error);
      return false;
    }
  },

  /**
   * Request accessibility service permission
   */
  async requestPermission(): Promise<boolean> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.requestServicePermission) {
        const result = await AccessibilityServiceModule.requestServicePermission();
        if (result) {
          await storageService.set('accessibility_service_enabled', true);
        }
        return result;
      }
      return false;
    } catch (error) {
      console.error('Failed to request accessibility service permission:', error);
      return false;
    }
  },

  /**
   * Enable accessibility service
   */
  async enable(): Promise<boolean> {
    try {
      const isEnabled = await this.isEnabled();
      if (!isEnabled) {
        return await this.requestPermission();
      }
      return true;
    } catch (error) {
      console.error('Failed to enable accessibility service:', error);
      return false;
    }
  },

  /**
   * Get blocked browser activity log
   */
  async getBlockedBrowserActivity(): Promise<Array<{
    timestamp: number;
    type: string;
    content: string;
    reason: string;
  }>> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.getBlockedActivity) {
        const log = await AccessibilityServiceModule.getBlockedActivity();
        return JSON.parse(log || '[]');
      }
      return [];
    } catch (error) {
      console.error('Failed to get blocked browser activity:', error);
      return [];
    }
  },

  /**
   * Clear accessibility service logs
   */
  async clearLogs(): Promise<boolean> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.clearLogs) {
        return await AccessibilityServiceModule.clearLogs();
      }
      return false;
    } catch (error) {
      console.error('Failed to clear accessibility logs:', error);
      return false;
    }
  },

  /**
   * Get browser monitoring status
   */
  async getMonitoringStatus(): Promise<{
    isMonitoring: boolean;
    browserAppsDetected: string[];
    blockedAppsDetected: string[];
    totalBlockedToday: number;
  }> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.getMonitoringStatus) {
        const status = await AccessibilityServiceModule.getMonitoringStatus();
        return JSON.parse(status);
      }
      return {
        isMonitoring: false,
        browserAppsDetected: [],
        blockedAppsDetected: [],
        totalBlockedToday: 0,
      };
    } catch (error) {
      console.error('Failed to get monitoring status:', error);
      return {
        isMonitoring: false,
        browserAppsDetected: [],
        blockedAppsDetected: [],
        totalBlockedToday: 0,
      };
    }
  },

  /**
   * Add browser to monitoring list
   */
  async addBrowserToMonitor(packageName: string): Promise<boolean> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.addBrowserToMonitor) {
        return await AccessibilityServiceModule.addBrowserToMonitor(packageName);
      }
      return false;
    } catch (error) {
      console.error('Failed to add browser to monitor:', error);
      return false;
    }
  },

  /**
   * Remove browser from monitoring list
   */
  async removeBrowserFromMonitor(packageName: string): Promise<boolean> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.removeBrowserFromMonitor) {
        return await AccessibilityServiceModule.removeBrowserFromMonitor(packageName);
      }
      return false;
    } catch (error) {
      console.error('Failed to remove browser from monitor:', error);
      return false;
    }
  },

  /**
   * Get list of monitored browsers
   */
  async getMonitoredBrowsers(): Promise<string[]> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.getMonitoredBrowsers) {
        const browsers = await AccessibilityServiceModule.getMonitoredBrowsers();
        return JSON.parse(browsers || '[]');
      }
      return [];
    } catch (error) {
      console.error('Failed to get monitored browsers:', error);
      return [];
    }
  },

  /**
   * Get list of blocked apps detected
   */
  async getDetectedBlockedApps(): Promise<string[]> {
    try {
      if (AccessibilityServiceModule && AccessibilityServiceModule.getDetectedBlockedApps) {
        const apps = await AccessibilityServiceModule.getDetectedBlockedApps();
        return JSON.parse(apps || '[]');
      }
      return [];
    } catch (error) {
      console.error('Failed to get detected blocked apps:', error);
      return [];
    }
  },
};
