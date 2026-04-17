import { storageService } from './storage';

/**
 * DNS-over-HTTPS (DoH) Service
 * Encrypts all DNS queries to prevent ISP monitoring
 * Supports multiple DoH providers with fallback
 */

interface DoHProvider {
  name: string;
  url: string;
  description: string;
}

interface DNSQuery {
  domain: string;
  type: 'A' | 'AAAA' | 'MX' | 'TXT' | 'CNAME';
  timestamp: number;
  encrypted: boolean;
}

interface DNSResponse {
  domain: string;
  ips: string[];
  blocked: boolean;
  reason?: string;
  ttl: number;
}

// Supported DoH providers
const DOH_PROVIDERS: Record<string, DoHProvider> = {
  cloudflare: {
    name: 'Cloudflare (1.1.1.1)',
    url: 'https://dns.cloudflare.com/dns-query',
    description: 'Fast, privacy-focused DNS',
  },
  quad9: {
    name: 'Quad9 (9.9.9.9)',
    url: 'https://dns.quad9.net/dns-query',
    description: 'Security-focused with malware blocking',
  },
  nextdns: {
    name: 'NextDNS',
    url: 'https://dns.nextdns.io',
    description: 'Customizable filtering',
  },
  opendns: {
    name: 'OpenDNS',
    url: 'https://doh.opendns.com/dns-query',
    description: 'Family-friendly filtering',
  },
  adguard: {
    name: 'AdGuard DNS',
    url: 'https://dns.adguard.com/dns-query',
    description: 'Ad and tracker blocking',
  },
};

// Local cache for DNS responses
const dnsCache = new Map<string, { response: DNSResponse; timestamp: number }>();
const CACHE_TTL = 3600000; // 1 hour

export const DoHService = {
  /**
   * Get available DoH providers
   */
  getProviders(): DoHProvider[] {
    return Object.values(DOH_PROVIDERS);
  },

  /**
   * Get current DoH provider
   */
  async getCurrentProvider(): Promise<string> {
    const provider = await storageService.get('doh_provider');
    return provider || 'cloudflare';
  },

  /**
   * Set DoH provider
   */
  async setProvider(providerKey: string): Promise<boolean> {
    if (!(providerKey in DOH_PROVIDERS)) {
      return false;
    }
    await storageService.set('doh_provider', providerKey);
    return true;
  },

  /**
   * Perform encrypted DNS query over HTTPS
   */
  async queryDNS(domain: string, type: 'A' | 'AAAA' = 'A'): Promise<DNSResponse> {
    try {
      // Check cache first
      const cacheKey = `${domain}:${type}`;
      const cached = dnsCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.response;
      }

      const providerKey = await this.getCurrentProvider();
      const provider = DOH_PROVIDERS[providerKey];

      if (!provider) {
        throw new Error(`Unknown DoH provider: ${providerKey}`);
      }

      // Perform DoH query
      const response = await fetch(provider.url, {
        method: 'GET',
        headers: {
          'Accept': 'application/dns-json',
        },
        body: new URLSearchParams({
          name: domain,
          type: type,
        }).toString(),
      });

      if (!response.ok) {
        throw new Error(`DoH query failed: ${response.statusText}`);
      }

      const data = await response.json();

      // Extract IP addresses from response
      const ips = data.Answer?.map((answer: any) => answer.data) || [];

      const dnsResponse: DNSResponse = {
        domain,
        ips,
        blocked: false,
        ttl: data.Answer?.[0]?.TTL || 300,
      };

      // Cache the response
      dnsCache.set(cacheKey, {
        response: dnsResponse,
        timestamp: Date.now(),
      });

      // Log query
      await this.logQuery({
        domain,
        type,
        timestamp: Date.now(),
        encrypted: true,
      });

      return dnsResponse;
    } catch (error) {
      console.error('DoH query failed:', error);
      throw error;
    }
  },

  /**
   * Resolve domain with blocking check
   */
  async resolveDomain(domain: string): Promise<DNSResponse> {
    try {
      // Import filtering service to check if domain is blocked
      const { filteringService } = await import('./filtering');

      // Check if domain should be blocked
      const isBlocked = await filteringService.isDomainBlocked(domain);

      if (isBlocked) {
        return {
          domain,
          ips: ['0.0.0.0'], // Return null IP for blocked domains
          blocked: true,
          reason: 'Domain blocked by PureLock',
          ttl: 300,
        };
      }

      // Perform encrypted DNS query
      return await this.queryDNS(domain, 'A');
    } catch (error) {
      console.error('Domain resolution failed:', error);
      throw error;
    }
  },

  /**
   * Batch resolve multiple domains
   */
  async resolveDomainsBatch(domains: string[]): Promise<DNSResponse[]> {
    const results = await Promise.allSettled(
      domains.map((domain) => this.resolveDomain(domain))
    );

    return results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => (result as PromiseFulfilledResult<DNSResponse>).value);
  },

  /**
   * Log DNS query
   */
  async logQuery(query: DNSQuery): Promise<void> {
    try {
      const logs = (await storageService.get('doh_query_logs')) || '[]';
      const queryLogs = JSON.parse(logs);
      queryLogs.push(query);

      // Keep only last 1000 queries
      if (queryLogs.length > 1000) {
        queryLogs.shift();
      }

      await storageService.set('doh_query_logs', JSON.stringify(queryLogs));
    } catch (error) {
      console.error('Failed to log DNS query:', error);
    }
  },

  /**
   * Get DNS query logs
   */
  async getQueryLogs(): Promise<DNSQuery[]> {
    try {
      const logs = (await storageService.get('doh_query_logs')) || '[]';
      return JSON.parse(logs);
    } catch (error) {
      console.error('Failed to get DNS query logs:', error);
      return [];
    }
  },

  /**
   * Clear DNS cache
   */
  clearCache(): void {
    dnsCache.clear();
  },

  /**
   * Clear DNS query logs
   */
  async clearLogs(): Promise<void> {
    await storageService.set('doh_query_logs', '[]');
  },

  /**
   * Get DNS statistics
   */
  async getStatistics(): Promise<{
    totalQueries: number;
    blockedQueries: number;
    allowedQueries: number;
    topDomains: Array<{ domain: string; count: number }>;
  }> {
    try {
      const logs = await this.getQueryLogs();

      const domainCounts = new Map<string, number>();
      let blockedCount = 0;

      for (const log of logs) {
        const count = domainCounts.get(log.domain) || 0;
        domainCounts.set(log.domain, count + 1);
      }

      // Get top 10 domains
      const topDomains = Array.from(domainCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([domain, count]) => ({ domain, count }));

      return {
        totalQueries: logs.length,
        blockedQueries: blockedCount,
        allowedQueries: logs.length - blockedCount,
        topDomains,
      };
    } catch (error) {
      console.error('Failed to get DNS statistics:', error);
      return {
        totalQueries: 0,
        blockedQueries: 0,
        allowedQueries: 0,
        topDomains: [],
      };
    }
  },

  /**
   * Test DoH provider connectivity
   */
  async testProvider(providerKey: string): Promise<boolean> {
    try {
      const provider = DOH_PROVIDERS[providerKey];
      if (!provider) return false;

      const response = await fetch(provider.url, {
        method: 'GET',
        headers: {
          'Accept': 'application/dns-json',
        },
        body: new URLSearchParams({
          name: 'google.com',
          type: 'A',
        }).toString(),
      });

      return response.ok;
    } catch (error) {
      console.error(`Failed to test provider ${providerKey}:`, error);
      return false;
    }
  },

  /**
   * Find fastest DoH provider
   */
  async findFastestProvider(): Promise<string> {
    const providers = Object.keys(DOH_PROVIDERS);
    const speeds = await Promise.all(
      providers.map(async (provider) => {
        const start = Date.now();
        const success = await this.testProvider(provider);
        const duration = Date.now() - start;
        return { provider, duration, success };
      })
    );

    // Return fastest working provider
    const working = speeds.filter((s) => s.success).sort((a, b) => a.duration - b.duration);
    return working.length > 0 ? working[0].provider : 'cloudflare';
  },

  /**
   * Enable DNS leak protection
   */
  async enableDNSLeakProtection(): Promise<void> {
    await storageService.set('dns_leak_protection_enabled', true);
  },

  /**
   * Disable DNS leak protection
   */
  async disableDNSLeakProtection(): Promise<void> {
    await storageService.set('dns_leak_protection_enabled', false);
  },

  /**
   * Check if DNS leak protection is enabled
   */
  async isDNSLeakProtectionEnabled(): Promise<boolean> {
    const enabled = await storageService.get('dns_leak_protection_enabled');
    return enabled === 'true' || enabled === true;
  },
};
