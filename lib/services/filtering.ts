import blockedDomainsData from '../data/blocked-domains.json';
import blockedKeywordsData from '../data/blocked-keywords.json';
import blockedAppsData from '../data/blocked-apps.json';

/**
 * Filtering engine service for content blocking
 * Handles DNS blocking, keyword filtering, and app blocking
 */

// Load data into memory for fast access
const BLOCKED_DOMAINS = new Set(blockedDomainsData.domains);
const BLOCKED_KEYWORDS = blockedKeywordsData.keywords.map(k => k.toLowerCase());
const BLOCKED_APPS = new Map(
  blockedAppsData.apps.map(app => [app.packageName.toLowerCase(), app])
);

export interface BlockedContent {
  blocked: boolean;
  reason?: string;
  category?: string;
  confidence?: number;
}

export interface BlockedApp {
  name: string;
  packageName: string;
  category: string;
  reason: string;
}

export const filteringService = {
  /**
   * Check if a domain is blocked
   */
  isDomainBlocked(url: string): BlockedContent {
    try {
      // Extract domain from URL
      const urlObj = new URL(url);
      const domain = urlObj.hostname.toLowerCase();
      
      // Check exact match
      if (BLOCKED_DOMAINS.has(domain)) {
        return {
          blocked: true,
          reason: 'Adult website detected',
          category: 'dns_blocking',
        };
      }

      // Check subdomain match (e.g., subdomain.blocked-domain.com)
      const parts = domain.split('.');
      for (let i = 1; i < parts.length; i++) {
        const parentDomain = parts.slice(i).join('.');
        if (BLOCKED_DOMAINS.has(parentDomain)) {
          return {
            blocked: true,
            reason: 'Adult website detected',
            category: 'dns_blocking',
          };
        }
      }

      return { blocked: false };
    } catch (error) {
      console.error('Error checking domain:', error);
      return { blocked: false };
    }
  },

  /**
   * Check if a search query contains blocked keywords
   */
  isSearchBlocked(query: string): BlockedContent {
    try {
      const lowerQuery = query.toLowerCase().trim();

      // Check for exact keyword matches
      for (const keyword of BLOCKED_KEYWORDS) {
        // Word boundary matching to avoid false positives
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (regex.test(lowerQuery)) {
          return {
            blocked: true,
            reason: `Search contains blocked keyword: "${keyword}"`,
            category: 'keyword_filtering',
          };
        }
      }

      return { blocked: false };
    } catch (error) {
      console.error('Error checking search query:', error);
      return { blocked: false };
    }
  },

  /**
   * Check if an app is blocked
   */
  isAppBlocked(packageName: string): BlockedContent & { app?: BlockedApp } {
    try {
      const normalizedPackage = packageName.toLowerCase();
      
      if (BLOCKED_APPS.has(normalizedPackage)) {
        const app = BLOCKED_APPS.get(normalizedPackage)!;
        return {
          blocked: true,
          reason: app.reason,
          category: app.category,
          app,
        };
      }

      return { blocked: false };
    } catch (error) {
      console.error('Error checking app:', error);
      return { blocked: false };
    }
  },

  /**
   * Check if content contains explicit keywords
   */
  containsExplicitKeywords(text: string): BlockedContent {
    try {
      const lowerText = text.toLowerCase();

      for (const keyword of BLOCKED_KEYWORDS) {
        if (lowerText.includes(keyword)) {
          return {
            blocked: true,
            reason: `Content contains explicit keyword: "${keyword}"`,
            category: 'keyword_filtering',
          };
        }
      }

      return { blocked: false };
    } catch (error) {
      console.error('Error checking content:', error);
      return { blocked: false };
    }
  },

  /**
   * Get all blocked domains
   */
  getBlockedDomains(): string[] {
    return Array.from(BLOCKED_DOMAINS);
  },

  /**
   * Get all blocked keywords
   */
  getBlockedKeywords(): string[] {
    return BLOCKED_KEYWORDS;
  },

  /**
   * Get all blocked apps
   */
  getBlockedApps(): BlockedApp[] {
    return Array.from(BLOCKED_APPS.values());
  },

  /**
   * Get blocked domains count
   */
  getBlockedDomainsCount(): number {
    return BLOCKED_DOMAINS.size;
  },

  /**
   * Get blocked keywords count
   */
  getBlockedKeywordsCount(): number {
    return BLOCKED_KEYWORDS.length;
  },

  /**
   * Get blocked apps count
   */
  getBlockedAppsCount(): number {
    return BLOCKED_APPS.size;
  },

  /**
   * Search for blocked apps by name
   */
  searchBlockedApps(query: string): BlockedApp[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(BLOCKED_APPS.values()).filter(
      app => app.name.toLowerCase().includes(lowerQuery) ||
              app.packageName.toLowerCase().includes(lowerQuery)
    );
  },

  /**
   * Get blocked apps by category
   */
  getBlockedAppsByCategory(category: string): BlockedApp[] {
    return Array.from(BLOCKED_APPS.values()).filter(
      app => app.category === category
    );
  },

  /**
   * Check if a URL contains adult content indicators
   */
  checkURLForAdultContent(url: string): BlockedContent {
    try {
      const lowerUrl = url.toLowerCase();
      
      // Check for common adult content indicators in URL
      const adultIndicators = [
        'porn',
        'xxx',
        'sex',
        'adult',
        'nude',
        'naked',
        'explicit',
        'nsfw',
        'cam',
        'webcam',
        'chat',
        'dating',
        'hookup',
      ];

      for (const indicator of adultIndicators) {
        if (lowerUrl.includes(indicator)) {
          return {
            blocked: true,
            reason: `URL contains adult content indicator: "${indicator}"`,
            category: 'url_analysis',
          };
        }
      }

      return { blocked: false };
    } catch (error) {
      console.error('Error checking URL:', error);
      return { blocked: false };
    }
  },

  /**
   * Reload blocking databases (for future updates)
   */
  async reloadBlockingDatabases(): Promise<void> {
    // This method can be used to reload databases from server or updated files
    // For now, it's a placeholder for future implementation
    console.log('Blocking databases reloaded');
  },
};
