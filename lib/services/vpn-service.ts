import { NativeModules, Platform } from 'react-native';
import { StorageService } from './storage';
import { FilteringService } from './filtering';

const { VPNModule } = NativeModules;

export interface VPNConfig {
  enabled: boolean;
  dnsServers: string[];
  proxyHost: string;
  proxyPort: number;
  blockHttps: boolean;
}

export class VPNService {
  private static instance: VPNService;
  private isVPNActive = false;
  private config: VPNConfig = {
    enabled: true,
    dnsServers: ['8.8.8.8', '8.8.4.4'],
    proxyHost: '127.0.0.1',
    proxyPort: 8888,
    blockHttps: false,
  };

  private constructor() {}

  static getInstance(): VPNService {
    if (!VPNService.instance) {
      VPNService.instance = new VPNService();
    }
    return VPNService.instance;
  }

  /**
   * Start VPN service for system-level protection
   * This routes all traffic through PureLock for filtering
   */
  async startVPN(): Promise<boolean> {
    if (!Platform.OS.includes('android')) {
      console.warn('VPN service only available on Android');
      return false;
    }

    try {
      // Check if protection is enabled
      const protectionEnabled = await StorageService.getProtectionStatus();
      if (!protectionEnabled) {
        console.log('Protection disabled, VPN not started');
        return false;
      }

      // Load blocked domains for DNS filtering
      const blockedDomains = await StorageService.getBlockedDomains();
      const blockedKeywords = await StorageService.getBlockedKeywords();

      // Configure VPN
      const vpnConfig = {
        name: 'PureLock Protection',
        packageName: 'space.manus.purelock',
        proxyHost: this.config.proxyHost,
        proxyPort: this.config.proxyPort,
        dnsServers: this.config.dnsServers,
        blockedDomains: blockedDomains.map(d => d.domain),
        blockedKeywords: blockedKeywords.map(k => k.keyword),
      };

      // Start VPN via native module
      if (VPNModule && VPNModule.startVPN) {
        await VPNModule.startVPN(vpnConfig);
        this.isVPNActive = true;
        await StorageService.setVPNStatus(true);
        console.log('VPN service started successfully');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to start VPN:', error);
      return false;
    }
  }

  /**
   * Stop VPN service
   */
  async stopVPN(): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.stopVPN) {
        await VPNModule.stopVPN();
        this.isVPNActive = false;
        await StorageService.setVPNStatus(false);
        console.log('VPN service stopped');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to stop VPN:', error);
      return false;
    }
  }

  /**
   * Check if VPN is currently active
   */
  isVPNRunning(): boolean {
    return this.isVPNActive;
  }

  /**
   * Update blocked domains in VPN
   */
  async updateBlockedDomains(domains: string[]): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.updateBlockedDomains) {
        await VPNModule.updateBlockedDomains(domains);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to update blocked domains:', error);
      return false;
    }
  }

  /**
   * Update blocked keywords in VPN
   */
  async updateBlockedKeywords(keywords: string[]): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.updateBlockedKeywords) {
        await VPNModule.updateBlockedKeywords(keywords);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to update blocked keywords:', error);
      return false;
    }
  }

  /**
   * Get VPN statistics
   */
  async getVPNStats(): Promise<{
    blockedDomains: number;
    blockedKeywords: number;
    totalBlocked: number;
    activeConnections: number;
  }> {
    try {
      if (VPNModule && VPNModule.getStats) {
        return await VPNModule.getStats();
      }
      return {
        blockedDomains: 0,
        blockedKeywords: 0,
        totalBlocked: 0,
        activeConnections: 0,
      };
    } catch (error) {
      console.error('Failed to get VPN stats:', error);
      return {
        blockedDomains: 0,
        blockedKeywords: 0,
        totalBlocked: 0,
        activeConnections: 0,
      };
    }
  }

  /**
   * Configure VPN settings
   */
  setConfig(config: Partial<VPNConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current VPN config
   */
  getConfig(): VPNConfig {
    return { ...this.config };
  }

  /**
   * Enable DNS blocking for specific domain
   */
  async blockDomain(domain: string): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.blockDomain) {
        await VPNModule.blockDomain(domain);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to block domain:', error);
      return false;
    }
  }

  /**
   * Unblock a domain
   */
  async unblockDomain(domain: string): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.unblockDomain) {
        await VPNModule.unblockDomain(domain);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to unblock domain:', error);
      return false;
    }
  }

  /**
   * Check if a URL would be blocked
   */
  async checkURL(url: string): Promise<{
    blocked: boolean;
    reason: 'domain' | 'keyword' | 'none';
    message: string;
  }> {
    try {
      const result = await FilteringService.checkURL(url);
      if (result.blocked) {
        return {
          blocked: true,
          reason: result.reason as 'domain' | 'keyword',
          message: result.message,
        };
      }
      return {
        blocked: false,
        reason: 'none',
        message: 'URL is allowed',
      };
    } catch (error) {
      console.error('Failed to check URL:', error);
      return {
        blocked: false,
        reason: 'none',
        message: 'Check failed',
      };
    }
  }

  /**
   * Initialize VPN on app startup
   */
  async initialize(): Promise<void> {
    try {
      const vpnStatus = await StorageService.getVPNStatus();
      const protectionEnabled = await StorageService.getProtectionStatus();

      if (vpnStatus && protectionEnabled) {
        // VPN was running before, restart it
        await this.startVPN();
      }
    } catch (error) {
      console.error('Failed to initialize VPN:', error);
    }
  }
}

export default VPNService.getInstance();
