import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage service for managing local app data
 * Uses AsyncStorage for persistent key-value storage
 */

const STORAGE_KEYS = {
  // Authentication
  PASSWORD_HASH: '@purelock:password_hash',
  BIOMETRIC_ENABLED: '@purelock:biometric_enabled',
  LOCK_ATTEMPTS: '@purelock:lock_attempts',
  LOCK_TIMEOUT: '@purelock:lock_timeout',
  
  // Protection Settings
  PROTECTION_ACTIVE: '@purelock:protection_active',
  DNS_BLOCKING_ENABLED: '@purelock:dns_blocking_enabled',
  KEYWORD_FILTERING_ENABLED: '@purelock:keyword_filtering_enabled',
  IMAGE_DETECTION_ENABLED: '@purelock:image_detection_enabled',
  APP_BLOCKING_ENABLED: '@purelock:app_blocking_enabled',
  SAFE_BROWSER_ENABLED: '@purelock:safe_browser_enabled',
  
  // Disable Protection
  DISABLE_PROTECTION_REQUESTED: '@purelock:disable_protection_requested',
  DISABLE_PROTECTION_TIMESTAMP: '@purelock:disable_protection_timestamp',
  
  // Accountability
  ACCOUNTABILITY_ENABLED: '@purelock:accountability_enabled',
  ACCOUNTABILITY_PARTNER: '@purelock:accountability_partner',
  ACCOUNTABILITY_CODE: '@purelock:accountability_code',
  
  // Statistics
  STATISTICS_DATA: '@purelock:statistics_data',
  BLOCKED_SITES_COUNT: '@purelock:blocked_sites_count',
  BLOCKED_SEARCHES_COUNT: '@purelock:blocked_searches_count',
  BLOCKED_IMAGES_COUNT: '@purelock:blocked_images_count',
  BLOCKED_APPS_COUNT: '@purelock:blocked_apps_count',
  ACTIVITY_LOG: '@purelock:activity_log',
  
  // Focus Mode
  FOCUS_MODE_ACTIVE: '@purelock:focus_mode_active',
  FOCUS_MODE_END_TIME: '@purelock:focus_mode_end_time',
  FOCUS_MODE_BLOCKED_APPS: '@purelock:focus_mode_blocked_apps',
  
  // Browser
  BROWSER_BOOKMARKS: '@purelock:browser_bookmarks',
  BROWSER_HISTORY: '@purelock:browser_history',
  
  // Onboarding
  ONBOARDING_COMPLETED: '@purelock:onboarding_completed',
  
  // VPN
  VPN_STATUS: '@purelock:vpn_status',
  
  // App Settings
  DARK_MODE_ENABLED: '@purelock:dark_mode_enabled',
  APP_VERSION: '@purelock:app_version',
};

export const storageService = {
  /**
   * Get a value from storage
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value === null) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`Error getting value for key ${key}:`, error);
      return null;
    }
  },

  /**
   * Set a value in storage
   */
  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting value for key ${key}:`, error);
    }
  },

  /**
   * Remove a value from storage
   */
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing key ${key}:`, error);
    }
  },

  /**
   * Clear all storage
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  },

  /**
   * Get all keys in storage
   */
  async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return Array.from(keys);
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  },

  /**
   * Multi-get operation
   */
  async multiGet<T>(keys: string[]): Promise<Record<string, T | null>> {
    try {
      const values = await AsyncStorage.multiGet(keys);
      const result: Record<string, T | null> = {};
      (values as Array<[string, string | null]>).forEach(([key, value]) => {
        result[key] = value ? (JSON.parse(value) as T) : null;
      });
      return result;
    } catch (error) {
      console.error('Error in multiGet:', error);
      return {};
    }
  },

  /**
   * Multi-set operation
   */
  async multiSet<T>(data: Record<string, T>): Promise<void> {
    try {
      const entries: Array<[string, string]> = Object.entries(data).map(([key, value]) => [
        key,
        JSON.stringify(value),
      ]);
      await AsyncStorage.multiSet(entries);
    } catch (error) {
      console.error('Error in multiSet:', error);
    }
  },

  // ===== Authentication =====

  async setPasswordHash(hash: string): Promise<void> {
    await this.set(STORAGE_KEYS.PASSWORD_HASH, hash);
  },

  async getPasswordHash(): Promise<string | null> {
    return this.get<string>(STORAGE_KEYS.PASSWORD_HASH);
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.BIOMETRIC_ENABLED, enabled);
  },

  async getBiometricEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.BIOMETRIC_ENABLED);
    return value ?? false;
  },

  async setLockAttempts(attempts: number): Promise<void> {
    await this.set(STORAGE_KEYS.LOCK_ATTEMPTS, attempts);
  },

  async getLockAttempts(): Promise<number> {
    const value = await this.get<number>(STORAGE_KEYS.LOCK_ATTEMPTS);
    return value ?? 0;
  },

  async setLockTimeout(timestamp: number): Promise<void> {
    await this.set(STORAGE_KEYS.LOCK_TIMEOUT, timestamp);
  },

  async getLockTimeout(): Promise<number | null> {
    return this.get<number>(STORAGE_KEYS.LOCK_TIMEOUT);
  },

  // ===== Protection Settings =====

  async setProtectionActive(active: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.PROTECTION_ACTIVE, active);
  },

  async getProtectionActive(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.PROTECTION_ACTIVE);
    return value ?? true;
  },

  async setDNSBlockingEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.DNS_BLOCKING_ENABLED, enabled);
  },

  async getDNSBlockingEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.DNS_BLOCKING_ENABLED);
    return value ?? true;
  },

  async setKeywordFilteringEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.KEYWORD_FILTERING_ENABLED, enabled);
  },

  async getKeywordFilteringEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.KEYWORD_FILTERING_ENABLED);
    return value ?? true;
  },

  async setImageDetectionEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.IMAGE_DETECTION_ENABLED, enabled);
  },

  async getImageDetectionEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.IMAGE_DETECTION_ENABLED);
    return value ?? true;
  },

  async setAppBlockingEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.APP_BLOCKING_ENABLED, enabled);
  },

  async getAppBlockingEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.APP_BLOCKING_ENABLED);
    return value ?? true;
  },

  async setSafeBrowserEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.SAFE_BROWSER_ENABLED, enabled);
  },

  async getSafeBrowserEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.SAFE_BROWSER_ENABLED);
    return value ?? true;
  },

  // ===== Disable Protection =====

  async setDisableProtectionRequested(requested: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.DISABLE_PROTECTION_REQUESTED, requested);
  },

  async getDisableProtectionRequested(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.DISABLE_PROTECTION_REQUESTED);
    return value ?? false;
  },

  async setDisableProtectionTimestamp(timestamp: number): Promise<void> {
    await this.set(STORAGE_KEYS.DISABLE_PROTECTION_TIMESTAMP, timestamp);
  },

  async getDisableProtectionTimestamp(): Promise<number | null> {
    return this.get<number>(STORAGE_KEYS.DISABLE_PROTECTION_TIMESTAMP);
  },

  // ===== Accountability =====

  async setAccountabilityEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.ACCOUNTABILITY_ENABLED, enabled);
  },

  async getAccountabilityEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.ACCOUNTABILITY_ENABLED);
    return value ?? false;
  },

  async setAccountabilityPartner(partner: string): Promise<void> {
    await this.set(STORAGE_KEYS.ACCOUNTABILITY_PARTNER, partner);
  },

  async getAccountabilityPartner(): Promise<string | null> {
    return this.get<string>(STORAGE_KEYS.ACCOUNTABILITY_PARTNER);
  },

  async setAccountabilityCode(code: string): Promise<void> {
    await this.set(STORAGE_KEYS.ACCOUNTABILITY_CODE, code);
  },

  async getAccountabilityCode(): Promise<string | null> {
    return this.get<string>(STORAGE_KEYS.ACCOUNTABILITY_CODE);
  },

  // ===== Statistics =====

  async incrementBlockedSitesCount(): Promise<void> {
    const count = await this.get<number>(STORAGE_KEYS.BLOCKED_SITES_COUNT) ?? 0;
    await this.set(STORAGE_KEYS.BLOCKED_SITES_COUNT, count + 1);
  },

  async getBlockedSitesCount(): Promise<number> {
    const value = await this.get<number>(STORAGE_KEYS.BLOCKED_SITES_COUNT);
    return value ?? 0;
  },

  async incrementBlockedSearchesCount(): Promise<void> {
    const count = await this.get<number>(STORAGE_KEYS.BLOCKED_SEARCHES_COUNT) ?? 0;
    await this.set(STORAGE_KEYS.BLOCKED_SEARCHES_COUNT, count + 1);
  },

  async getBlockedSearchesCount(): Promise<number> {
    const value = await this.get<number>(STORAGE_KEYS.BLOCKED_SEARCHES_COUNT);
    return value ?? 0;
  },

  async incrementBlockedImagesCount(): Promise<void> {
    const count = await this.get<number>(STORAGE_KEYS.BLOCKED_IMAGES_COUNT) ?? 0;
    await this.set(STORAGE_KEYS.BLOCKED_IMAGES_COUNT, count + 1);
  },

  async getBlockedImagesCount(): Promise<number> {
    const value = await this.get<number>(STORAGE_KEYS.BLOCKED_IMAGES_COUNT);
    return value ?? 0;
  },

  async incrementBlockedAppsCount(): Promise<void> {
    const count = await this.get<number>(STORAGE_KEYS.BLOCKED_APPS_COUNT) ?? 0;
    await this.set(STORAGE_KEYS.BLOCKED_APPS_COUNT, count + 1);
  },

  async getBlockedAppsCount(): Promise<number> {
    const value = await this.get<number>(STORAGE_KEYS.BLOCKED_APPS_COUNT);
    return value ?? 0;
  },

  async addActivityLog(entry: any): Promise<void> {
    const log = await this.get<any[]>(STORAGE_KEYS.ACTIVITY_LOG) ?? [];
    log.push({
      ...entry,
      timestamp: new Date().toISOString(),
    });
    // Keep only last 1000 entries
    if (log.length > 1000) {
      log.shift();
    }
    await this.set(STORAGE_KEYS.ACTIVITY_LOG, log);
  },

  async getActivityLog(): Promise<any[]> {
    const value = await this.get<any[]>(STORAGE_KEYS.ACTIVITY_LOG);
    return value ?? [];
  },

  // ===== VPN =====

  async setVPNStatus(active: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.VPN_STATUS, active);
  },

  async getVPNStatus(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.VPN_STATUS);
    return value ?? false;
  },

  async clearActivityLog(): Promise<void> {
    await this.remove(STORAGE_KEYS.ACTIVITY_LOG);
  },


  // ===== Focus Mode =====

  async setFocusModeActive(active: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.FOCUS_MODE_ACTIVE, active);
  },

  async getFocusModeActive(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.FOCUS_MODE_ACTIVE);
    return value ?? false;
  },

  async setFocusModeEndTime(timestamp: number): Promise<void> {
    await this.set(STORAGE_KEYS.FOCUS_MODE_END_TIME, timestamp);
  },

  async getFocusModeEndTime(): Promise<number | null> {
    return this.get<number>(STORAGE_KEYS.FOCUS_MODE_END_TIME);
  },

  async setFocusModeBlockedApps(apps: string[]): Promise<void> {
    await this.set(STORAGE_KEYS.FOCUS_MODE_BLOCKED_APPS, apps);
  },

  async getFocusModeBlockedApps(): Promise<string[]> {
    const value = await this.get<string[]>(STORAGE_KEYS.FOCUS_MODE_BLOCKED_APPS);
    return value ?? [];
  },

  // ===== Browser =====

  async addBrowserBookmark(url: string, title: string): Promise<void> {
    const bookmarks = await this.get<Array<{ url: string; title: string }>>(STORAGE_KEYS.BROWSER_BOOKMARKS) ?? [];
    bookmarks.push({ url, title });
    await this.set(STORAGE_KEYS.BROWSER_BOOKMARKS, bookmarks);
  },

  async getBrowserBookmarks(): Promise<Array<{ url: string; title: string }>> {
    const value = await this.get<Array<{ url: string; title: string }>>(STORAGE_KEYS.BROWSER_BOOKMARKS);
    return value ?? [];
  },

  async removeBrowserBookmark(url: string): Promise<void> {
    const bookmarks = await this.get<Array<{ url: string; title: string }>>(STORAGE_KEYS.BROWSER_BOOKMARKS) ?? [];
    const filtered = bookmarks.filter(b => b.url !== url);
    await this.set(STORAGE_KEYS.BROWSER_BOOKMARKS, filtered);
  },

  // ===== Onboarding =====

  async setOnboardingCompleted(completed: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.ONBOARDING_COMPLETED, completed);
  },

  async getOnboardingCompleted(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return value ?? false;
  },

  // ===== App Settings =====

  async setDarkModeEnabled(enabled: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.DARK_MODE_ENABLED, enabled);
  },

  async getDarkModeEnabled(): Promise<boolean> {
    const value = await this.get<boolean>(STORAGE_KEYS.DARK_MODE_ENABLED);
    return value ?? false;
  },
};

export { STORAGE_KEYS };
