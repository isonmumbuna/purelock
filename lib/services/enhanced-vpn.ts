import { NativeModules } from 'react-native';
import { storageService } from './storage';
import { DoHService } from './dns-over-https';

const { VPNModule } = NativeModules;

/**
 * Enhanced VPN Service
 * Provides encrypted VPN tunnel with DNS-over-HTTPS
 * Prevents ISP monitoring and IP leaks
 */

interface VPNConfig {
  enabled: boolean;
  dohEnabled: boolean;
  dnsLeakProtectionEnabled: boolean;
  ipv6LeakProtectionEnabled: boolean;
  killSwitchEnabled: boolean;
  encryptionLevel: 'standard' | 'strong' | 'maximum';
  dohProvider: string;
}

interface VPNStatus {
  isConnected: boolean;
  isEncrypted: boolean;
  publicIP: string;
  vpnIP: string;
  encryptionLevel: string;
  dnsProvider: string;
  trafficEncrypted: boolean;
  dnsLeakDetected: boolean;
  ipv6LeakDetected: boolean;
  uptime: number;
  bytesTransferred: number;
}

export const EnhancedVPNService = {
  /**
   * Initialize enhanced VPN
   */
  async initialize(): Promise<boolean> {
    try {
      const config = await this.getConfig();
      if (config.enabled) {
        return await this.startVPN();
      }
      return true;
    } catch (error) {
      console.error('Failed to initialize enhanced VPN:', error);
      return false;
    }
  },

  /**
   * Get VPN configuration
   */
  async getConfig(): Promise<VPNConfig> {
    try {
      const config = await storageService.get('vpn_config');
      if (config) {
        return JSON.parse(config);
      }

      // Default configuration
      const defaultConfig: VPNConfig = {
        enabled: true,
        dohEnabled: true,
        dnsLeakProtectionEnabled: true,
        ipv6LeakProtectionEnabled: true,
        killSwitchEnabled: true,
        encryptionLevel: 'strong',
        dohProvider: 'cloudflare',
      };

      await storageService.set('vpn_config', JSON.stringify(defaultConfig));
      return defaultConfig;
    } catch (error) {
      console.error('Failed to get VPN config:', error);
      return {
        enabled: true,
        dohEnabled: true,
        dnsLeakProtectionEnabled: true,
        ipv6LeakProtectionEnabled: true,
        killSwitchEnabled: true,
        encryptionLevel: 'strong',
        dohProvider: 'cloudflare',
      };
    }
  },

  /**
   * Update VPN configuration
   */
  async updateConfig(config: Partial<VPNConfig>): Promise<boolean> {
    try {
      const currentConfig = await this.getConfig();
      const updatedConfig = { ...currentConfig, ...config };
      await storageService.set('vpn_config', JSON.stringify(updatedConfig));

      // Restart VPN if it's running
      if (currentConfig.enabled) {
        await this.stopVPN();
        await this.startVPN();
      }

      return true;
    } catch (error) {
      console.error('Failed to update VPN config:', error);
      return false;
    }
  },

  /**
   * Start VPN tunnel
   */
  async startVPN(): Promise<boolean> {
    try {
      const config = await this.getConfig();

      if (VPNModule && VPNModule.startVPN) {
        const result = await VPNModule.startVPN({
          dohEnabled: config.dohEnabled,
          dnsLeakProtectionEnabled: config.dnsLeakProtectionEnabled,
          ipv6LeakProtectionEnabled: config.ipv6LeakProtectionEnabled,
          killSwitchEnabled: config.killSwitchEnabled,
          encryptionLevel: config.encryptionLevel,
          dohProvider: config.dohProvider,
        });

        if (result) {
          await storageService.set('vpn_enabled', 'true');
          await this.logVPNEvent('VPN_STARTED', 'VPN tunnel established');
        }

        return result;
      }

      return false;
    } catch (error) {
      console.error('Failed to start VPN:', error);
      return false;
    }
  },

  /**
   * Stop VPN tunnel
   */
  async stopVPN(): Promise<boolean> {
    try {
      if (VPNModule && VPNModule.stopVPN) {
        const result = await VPNModule.stopVPN();

        if (result) {
          await storageService.set('vpn_enabled', 'false');
          await this.logVPNEvent('VPN_STOPPED', 'VPN tunnel closed');
        }

        return result;
      }

      return false;
    } catch (error) {
      console.error('Failed to stop VPN:', error);
      return false;
    }
  },

  /**
   * Get VPN status
   */
  async getStatus(): Promise<VPNStatus> {
    try {
      if (VPNModule && VPNModule.getVPNStatus) {
        const status = await VPNModule.getVPNStatus();
        return JSON.parse(status);
      }

      return {
        isConnected: false,
        isEncrypted: false,
        publicIP: 'Unknown',
        vpnIP: 'Unknown',
        encryptionLevel: 'None',
        dnsProvider: 'None',
        trafficEncrypted: false,
        dnsLeakDetected: false,
        ipv6LeakDetected: false,
        uptime: 0,
        bytesTransferred: 0,
      };
    } catch (error) {
      console.error('Failed to get VPN status:', error);
      return {
        isConnected: false,
        isEncrypted: false,
        publicIP: 'Unknown',
        vpnIP: 'Unknown',
        encryptionLevel: 'None',
        dnsProvider: 'None',
        trafficEncrypted: false,
        dnsLeakDetected: false,
        ipv6LeakDetected: false,
        uptime: 0,
        bytesTransferred: 0,
      };
    }
  },

  /**
   * Enable DNS leak protection
   */
  async enableDNSLeakProtection(): Promise<boolean> {
    try {
      const config = await this.getConfig();
      return await this.updateConfig({
        ...config,
        dnsLeakProtectionEnabled: true,
      });
    } catch (error) {
      console.error('Failed to enable DNS leak protection:', error);
      return false;
    }
  },

  /**
   * Enable IPv6 leak protection
   */
  async enableIPv6LeakProtection(): Promise<boolean> {
    try {
      const config = await this.getConfig();
      return await this.updateConfig({
        ...config,
        ipv6LeakProtectionEnabled: true,
      });
    } catch (error) {
      console.error('Failed to enable IPv6 leak protection:', error);
      return false;
    }
  },

  /**
   * Enable kill switch
   */
  async enableKillSwitch(): Promise<boolean> {
    try {
      const config = await this.getConfig();
      return await this.updateConfig({
        ...config,
        killSwitchEnabled: true,
      });
    } catch (error) {
      console.error('Failed to enable kill switch:', error);
      return false;
    }
  },

  /**
   * Set encryption level
   */
  async setEncryptionLevel(level: 'standard' | 'strong' | 'maximum'): Promise<boolean> {
    try {
      const config = await this.getConfig();
      return await this.updateConfig({
        ...config,
        encryptionLevel: level,
      });
    } catch (error) {
      console.error('Failed to set encryption level:', error);
      return false;
    }
  },

  /**
   * Test for DNS leaks
   */
  async testDNSLeaks(): Promise<{
    dnsLeakDetected: boolean;
    leakedDNSServers: string[];
  }> {
    try {
      if (VPNModule && VPNModule.testDNSLeaks) {
        const result = await VPNModule.testDNSLeaks();
        return JSON.parse(result);
      }

      return {
        dnsLeakDetected: false,
        leakedDNSServers: [],
      };
    } catch (error) {
      console.error('Failed to test DNS leaks:', error);
      return {
        dnsLeakDetected: false,
        leakedDNSServers: [],
      };
    }
  },

  /**
   * Test for IPv6 leaks
   */
  async testIPv6Leaks(): Promise<{
    ipv6LeakDetected: boolean;
    leakedIPv6Addresses: string[];
  }> {
    try {
      if (VPNModule && VPNModule.testIPv6Leaks) {
        const result = await VPNModule.testIPv6Leaks();
        return JSON.parse(result);
      }

      return {
        ipv6LeakDetected: false,
        leakedIPv6Addresses: [],
      };
    } catch (error) {
      console.error('Failed to test IPv6 leaks:', error);
      return {
        ipv6LeakDetected: false,
        leakedIPv6Addresses: [],
      };
    }
  },

  /**
   * Get public IP address
   */
  async getPublicIP(): Promise<string> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('Failed to get public IP:', error);
      return 'Unknown';
    }
  },

  /**
   * Log VPN event
   */
  async logVPNEvent(eventType: string, description: string): Promise<void> {
    try {
      const logs = (await storageService.get('vpn_event_logs')) || '[]';
      const eventLogs = JSON.parse(logs);
      eventLogs.push({
        type: eventType,
        description,
        timestamp: Date.now(),
      });

      // Keep only last 500 events
      if (eventLogs.length > 500) {
        eventLogs.shift();
      }

      await storageService.set('vpn_event_logs', JSON.stringify(eventLogs));
    } catch (error) {
      console.error('Failed to log VPN event:', error);
    }
  },

  /**
   * Get VPN event logs
   */
  async getEventLogs(): Promise<Array<{
    type: string;
    description: string;
    timestamp: number;
  }>> {
    try {
      const logs = (await storageService.get('vpn_event_logs')) || '[]';
      return JSON.parse(logs);
    } catch (error) {
      console.error('Failed to get VPN event logs:', error);
      return [];
    }
  },

  /**
   * Get VPN statistics
   */
  async getStatistics(): Promise<{
    totalUptime: number;
    totalBytesTransferred: number;
    averageEncryptionLevel: string;
    dnsLeaksDetected: number;
    ipv6LeaksDetected: number;
  }> {
    try {
      const status = await this.getStatus();
      const logs = await this.getEventLogs();

      return {
        totalUptime: status.uptime,
        totalBytesTransferred: status.bytesTransferred,
        averageEncryptionLevel: status.encryptionLevel,
        dnsLeaksDetected: status.dnsLeakDetected ? 1 : 0,
        ipv6LeaksDetected: status.ipv6LeakDetected ? 1 : 0,
      };
    } catch (error) {
      console.error('Failed to get VPN statistics:', error);
      return {
        totalUptime: 0,
        totalBytesTransferred: 0,
        averageEncryptionLevel: 'Unknown',
        dnsLeaksDetected: 0,
        ipv6LeaksDetected: 0,
      };
    }
  },

  /**
   * Clear VPN logs
   */
  async clearLogs(): Promise<void> {
    await storageService.set('vpn_event_logs', '[]');
  },
};
