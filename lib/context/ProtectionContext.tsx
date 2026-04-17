import React, { createContext, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storage';
import { filteringService } from '../services/filtering';

export interface ProtectionStats {
  blockedSites: number;
  blockedSearches: number;
  blockedImages: number;
  blockedApps: number;
  totalBlocked: number;
}

export interface ProtectionState {
  isProtectionActive: boolean;
  dnsBlockingEnabled: boolean;
  keywordFilteringEnabled: boolean;
  imageDetectionEnabled: boolean;
  appBlockingEnabled: boolean;
  safeBrowserEnabled: boolean;
  stats: ProtectionStats;
  isLoading: boolean;
  error: string | null;
}

export interface ProtectionContextType extends ProtectionState {
  toggleProtection: (active: boolean) => Promise<void>;
  toggleDNSBlocking: (enabled: boolean) => Promise<void>;
  toggleKeywordFiltering: (enabled: boolean) => Promise<void>;
  toggleImageDetection: (enabled: boolean) => Promise<void>;
  toggleAppBlocking: (enabled: boolean) => Promise<void>;
  toggleSafeBrowser: (enabled: boolean) => Promise<void>;
  recordBlockedSite: () => Promise<void>;
  recordBlockedSearch: () => Promise<void>;
  recordBlockedImage: () => Promise<void>;
  recordBlockedApp: () => Promise<void>;
  refreshStats: () => Promise<void>;
  clearStats: () => Promise<void>;
}

const ProtectionContext = createContext<ProtectionContextType | undefined>(undefined);

export function ProtectionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProtectionState>({
    isProtectionActive: true,
    dnsBlockingEnabled: true,
    keywordFilteringEnabled: true,
    imageDetectionEnabled: true,
    appBlockingEnabled: true,
    safeBrowserEnabled: true,
    stats: {
      blockedSites: 0,
      blockedSearches: 0,
      blockedImages: 0,
      blockedApps: 0,
      totalBlocked: 0,
    },
    isLoading: true,
    error: null,
  });

  // Load initial state from storage
  useEffect(() => {
    loadProtectionState();
  }, []);

  const loadProtectionState = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const [
        isProtectionActive,
        dnsBlockingEnabled,
        keywordFilteringEnabled,
        imageDetectionEnabled,
        appBlockingEnabled,
        safeBrowserEnabled,
        blockedSites,
        blockedSearches,
        blockedImages,
        blockedApps,
      ] = await Promise.all([
        storageService.getProtectionActive(),
        storageService.getDNSBlockingEnabled(),
        storageService.getKeywordFilteringEnabled(),
        storageService.getImageDetectionEnabled(),
        storageService.getAppBlockingEnabled(),
        storageService.getSafeBrowserEnabled(),
        storageService.getBlockedSitesCount(),
        storageService.getBlockedSearchesCount(),
        storageService.getBlockedImagesCount(),
        storageService.getBlockedAppsCount(),
      ]);

      const totalBlocked = blockedSites + blockedSearches + blockedImages + blockedApps;

      setState(prev => ({
        ...prev,
        isProtectionActive,
        dnsBlockingEnabled,
        keywordFilteringEnabled,
        imageDetectionEnabled,
        appBlockingEnabled,
        safeBrowserEnabled,
        stats: {
          blockedSites,
          blockedSearches,
          blockedImages,
          blockedApps,
          totalBlocked,
        },
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error loading protection state:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load protection settings',
      }));
    }
  };

  const toggleProtection = async (active: boolean) => {
    try {
      await storageService.setProtectionActive(active);
      setState(prev => ({ ...prev, isProtectionActive: active }));
    } catch (error) {
      console.error('Error toggling protection:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle protection' }));
    }
  };

  const toggleDNSBlocking = async (enabled: boolean) => {
    try {
      await storageService.setDNSBlockingEnabled(enabled);
      setState(prev => ({ ...prev, dnsBlockingEnabled: enabled }));
    } catch (error) {
      console.error('Error toggling DNS blocking:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle DNS blocking' }));
    }
  };

  const toggleKeywordFiltering = async (enabled: boolean) => {
    try {
      await storageService.setKeywordFilteringEnabled(enabled);
      setState(prev => ({ ...prev, keywordFilteringEnabled: enabled }));
    } catch (error) {
      console.error('Error toggling keyword filtering:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle keyword filtering' }));
    }
  };

  const toggleImageDetection = async (enabled: boolean) => {
    try {
      await storageService.setImageDetectionEnabled(enabled);
      setState(prev => ({ ...prev, imageDetectionEnabled: enabled }));
    } catch (error) {
      console.error('Error toggling image detection:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle image detection' }));
    }
  };

  const toggleAppBlocking = async (enabled: boolean) => {
    try {
      await storageService.setAppBlockingEnabled(enabled);
      setState(prev => ({ ...prev, appBlockingEnabled: enabled }));
    } catch (error) {
      console.error('Error toggling app blocking:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle app blocking' }));
    }
  };

  const toggleSafeBrowser = async (enabled: boolean) => {
    try {
      await storageService.setSafeBrowserEnabled(enabled);
      setState(prev => ({ ...prev, safeBrowserEnabled: enabled }));
    } catch (error) {
      console.error('Error toggling safe browser:', error);
      setState(prev => ({ ...prev, error: 'Failed to toggle safe browser' }));
    }
  };

  const recordBlockedSite = async () => {
    try {
      await storageService.incrementBlockedSitesCount();
      await storageService.addActivityLog({
        type: 'blocked_site',
        category: 'dns_blocking',
      });
      await refreshStats();
    } catch (error) {
      console.error('Error recording blocked site:', error);
    }
  };

  const recordBlockedSearch = async () => {
    try {
      await storageService.incrementBlockedSearchesCount();
      await storageService.addActivityLog({
        type: 'blocked_search',
        category: 'keyword_filtering',
      });
      await refreshStats();
    } catch (error) {
      console.error('Error recording blocked search:', error);
    }
  };

  const recordBlockedImage = async () => {
    try {
      await storageService.incrementBlockedImagesCount();
      await storageService.addActivityLog({
        type: 'blocked_image',
        category: 'image_detection',
      });
      await refreshStats();
    } catch (error) {
      console.error('Error recording blocked image:', error);
    }
  };

  const recordBlockedApp = async () => {
    try {
      await storageService.incrementBlockedAppsCount();
      await storageService.addActivityLog({
        type: 'blocked_app',
        category: 'app_blocking',
      });
      await refreshStats();
    } catch (error) {
      console.error('Error recording blocked app:', error);
    }
  };

  const refreshStats = async () => {
    try {
      const [blockedSites, blockedSearches, blockedImages, blockedApps] = await Promise.all([
        storageService.getBlockedSitesCount(),
        storageService.getBlockedSearchesCount(),
        storageService.getBlockedImagesCount(),
        storageService.getBlockedAppsCount(),
      ]);

      const totalBlocked = blockedSites + blockedSearches + blockedImages + blockedApps;

      setState(prev => ({
        ...prev,
        stats: {
          blockedSites,
          blockedSearches,
          blockedImages,
          blockedApps,
          totalBlocked,
        },
      }));
    } catch (error) {
      console.error('Error refreshing stats:', error);
    }
  };

  const clearStats = async () => {
    try {
      await storageService.remove('@purelock:blocked_sites_count');
      await storageService.remove('@purelock:blocked_searches_count');
      await storageService.remove('@purelock:blocked_images_count');
      await storageService.remove('@purelock:blocked_apps_count');
      await storageService.clearActivityLog();
      
      setState(prev => ({
        ...prev,
        stats: {
          blockedSites: 0,
          blockedSearches: 0,
          blockedImages: 0,
          blockedApps: 0,
          totalBlocked: 0,
        },
      }));
    } catch (error) {
      console.error('Error clearing stats:', error);
      setState(prev => ({ ...prev, error: 'Failed to clear statistics' }));
    }
  };

  const value: ProtectionContextType = {
    ...state,
    toggleProtection,
    toggleDNSBlocking,
    toggleKeywordFiltering,
    toggleImageDetection,
    toggleAppBlocking,
    toggleSafeBrowser,
    recordBlockedSite,
    recordBlockedSearch,
    recordBlockedImage,
    recordBlockedApp,
    refreshStats,
    clearStats,
  };

  return (
    <ProtectionContext.Provider value={value}>
      {children}
    </ProtectionContext.Provider>
  );
}

export function useProtection() {
  const context = useContext(ProtectionContext);
  if (context === undefined) {
    throw new Error('useProtection must be used within ProtectionProvider');
  }
  return context;
}
