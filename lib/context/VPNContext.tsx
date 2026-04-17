import React, { createContext, useContext, useEffect, useState } from 'react';
import { NativeModules } from 'react-native';
import { storageService } from '@/lib/services/storage';
import { FilteringService } from '@/lib/services/filtering';

const { VPNModule } = NativeModules;

interface VPNContextType {
  vpnActive: boolean;
  startVPN: () => Promise<boolean>;
  stopVPN: () => Promise<boolean>;
  vpnStats: {
    blockedDomains: number;
    blockedKeywords: number;
    totalBlocked: number;
    activeConnections: number;
  };
}

const VPNContext = createContext<VPNContextType | undefined>(undefined);

export function VPNProvider({ children }: { children: React.ReactNode }) {
  const [vpnActive, setVPNActive] = useState(false);
  const [vpnStats, setVPNStats] = useState({
    blockedDomains: 0,
    blockedKeywords: 0,
    totalBlocked: 0,
    activeConnections: 0,
  });

  // Initialize VPN on app startup
  useEffect(() => {
    initializeVPN();
  }, []);

  const initializeVPN = async () => {
    try {
      const protectionActive = await storageService.getProtectionActive();
      const vpnStatus = await storageService.getVPNStatus();

      if (protectionActive && vpnStatus) {
        await startVPN();
      }
    } catch (error) {
      console.error('Failed to initialize VPN:', error);
    }
  };

  const startVPN = async (): Promise<boolean> => {
    try {
      if (VPNModule && VPNModule.startVPN) {
        // Get blocked domains and keywords
        const blockedDomains = await FilteringService.getBlockedDomains();
        const blockedKeywords = await FilteringService.getBlockedKeywords();

        const config = {
          name: 'PureLock Protection',
          packageName: 'space.manus.purelock',
          proxyHost: '127.0.0.1',
          proxyPort: 8888,
          blockedDomains: blockedDomains.map(d => d.domain),
          blockedKeywords: blockedKeywords.map(k => k.keyword),
        };

        await VPNModule.startVPN(config);
        setVPNActive(true);
        await storageService.setVPNStatus(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to start VPN:', error);
      return false;
    }
  };

  const stopVPN = async (): Promise<boolean> => {
    try {
      if (VPNModule && VPNModule.stopVPN) {
        await VPNModule.stopVPN();
        setVPNActive(false);
        await storageService.setVPNStatus(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to stop VPN:', error);
      return false;
    }
  };

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      if (vpnActive && VPNModule && VPNModule.getStats) {
        try {
          const stats = await VPNModule.getStats();
          setVPNStats(stats);
        } catch (error) {
          console.error('Failed to get VPN stats:', error);
        }
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [vpnActive]);

  return (
    <VPNContext.Provider value={{ vpnActive, startVPN, stopVPN, vpnStats }}>
      {children}
    </VPNContext.Provider>
  );
}

export function useVPN() {
  const context = useContext(VPNContext);
  if (!context) {
    throw new Error('useVPN must be used within VPNProvider');
  }
  return context;
}
