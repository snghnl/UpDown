/**
 * Cache invalidation and management utilities for the UpDown stock dashboard
 */

import { mutate } from 'swr';

interface CacheEntry {
  key: string;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
  tags: string[];
}

interface CacheInvalidationStrategy {
  quotes: number;     // 30 seconds
  search: number;     // 5 minutes
  history: number;    // 1 hour
  company: number;    // 24 hours
}

class CacheManager {
  private entries: Map<string, CacheEntry> = new Map();
  private strategies: CacheInvalidationStrategy = {
    quotes: 30 * 1000,      // 30 seconds
    search: 5 * 60 * 1000,   // 5 minutes
    history: 60 * 60 * 1000, // 1 hour
    company: 24 * 60 * 60 * 1000 // 24 hours
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.startCleanupInterval();
      this.loadFromStorage();
    }
  }

  /**
   * Register a cache entry with specific TTL and tags
   */
  register(key: string, type: keyof CacheInvalidationStrategy, tags: string[] = []): void {
    const entry: CacheEntry = {
      key,
      timestamp: Date.now(),
      ttl: this.strategies[type],
      tags
    };

    this.entries.set(key, entry);
    this.saveToStorage();
  }

  /**
   * Check if a cache entry is still valid
   */
  isValid(key: string): boolean {
    const entry = this.entries.get(key);
    if (!entry) return false;

    const age = Date.now() - entry.timestamp;
    return age < entry.ttl;
  }

  /**
   * Invalidate cache entries by key pattern
   */
  invalidateByPattern(pattern: RegExp): void {
    const keysToInvalidate: string[] = [];

    this.entries.forEach((entry, key) => {
      if (pattern.test(key)) {
        keysToInvalidate.push(key);
      }
    });

    this.invalidateKeys(keysToInvalidate);
  }

  /**
   * Invalidate cache entries by tags
   */
  invalidateByTags(tags: string[]): void {
    const keysToInvalidate: string[] = [];

    this.entries.forEach((entry, key) => {
      if (entry.tags.some(tag => tags.includes(tag))) {
        keysToInvalidate.push(key);
      }
    });

    this.invalidateKeys(keysToInvalidate);
  }

  /**
   * Invalidate specific cache keys
   */
  invalidateKeys(keys: string[]): void {
    keys.forEach(key => {
      this.entries.delete(key);

      // Invalidate SWR cache
      if (typeof window !== 'undefined') {
        mutate(key, undefined, { revalidate: false });
      }
    });

    this.saveToStorage();
    console.log(`🗑️ Invalidated ${keys.length} cache entries:`, keys);
  }

  /**
   * Invalidate all cache entries
   */
  invalidateAll(): void {
    const allKeys = Array.from(this.entries.keys());
    this.invalidateKeys(allKeys);
  }

  /**
   * Force refresh specific stock data
   */
  refreshStock(symbol: string): void {
    const patterns = [
      new RegExp(`/api/stocks/quote.*symbols.*${symbol}`),
      new RegExp(`/api/stocks/history.*symbol=${symbol}`),
      new RegExp(`/api/stocks/search.*q=${symbol}`)
    ];

    patterns.forEach(pattern => this.invalidateByPattern(pattern));
  }

  /**
   * Force refresh all stock quotes
   */
  refreshAllQuotes(): void {
    this.invalidateByPattern(/\/api\/stocks\/quote/);
    this.invalidateByTags(['quotes', 'real-time']);
  }

  /**
   * Force refresh search results
   */
  refreshSearch(): void {
    this.invalidateByPattern(/\/api\/stocks\/search/);
    this.invalidateByTags(['search']);
  }

  /**
   * Periodic cleanup of expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    this.entries.forEach((entry, key) => {
      const age = now - entry.timestamp;
      if (age >= entry.ttl) {
        expiredKeys.push(key);
      }
    });

    if (expiredKeys.length > 0) {
      this.invalidateKeys(expiredKeys);
      console.log(`🧹 Cleaned up ${expiredKeys.length} expired cache entries`);
    }
  }

  /**
   * Start periodic cleanup interval
   */
  private startCleanupInterval(): void {
    // Run cleanup every 5 minutes
    setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  /**
   * Save cache metadata to localStorage
   */
  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const data = Array.from(this.entries.entries());
      localStorage.setItem('updown_cache_metadata', JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save cache metadata:', error);
    }
  }

  /**
   * Load cache metadata from localStorage
   */
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const data = localStorage.getItem('updown_cache_metadata');
      if (data) {
        const entries = JSON.parse(data) as [string, CacheEntry][];
        this.entries = new Map(entries);

        // Clean up any expired entries on load
        this.cleanup();
      }
    } catch (error) {
      console.warn('Failed to load cache metadata:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): any {
    const now = Date.now();
    const stats = {
      totalEntries: this.entries.size,
      validEntries: 0,
      expiredEntries: 0,
      entriesByType: {
        quotes: 0,
        search: 0,
        history: 0,
        company: 0
      },
      averageAge: 0,
      oldestEntry: 0,
      newestEntry: 0
    };

    let totalAge = 0;
    let oldestTimestamp = now;
    let newestTimestamp = 0;

    this.entries.forEach((entry) => {
      const age = now - entry.timestamp;
      totalAge += age;

      if (entry.timestamp < oldestTimestamp) oldestTimestamp = entry.timestamp;
      if (entry.timestamp > newestTimestamp) newestTimestamp = entry.timestamp;

      if (age < entry.ttl) {
        stats.validEntries++;
      } else {
        stats.expiredEntries++;
      }

      // Categorize by URL pattern
      if (entry.key.includes('/api/stocks/quote')) {
        stats.entriesByType.quotes++;
      } else if (entry.key.includes('/api/stocks/search')) {
        stats.entriesByType.search++;
      } else if (entry.key.includes('/api/stocks/history')) {
        stats.entriesByType.history++;
      } else {
        stats.entriesByType.company++;
      }
    });

    if (this.entries.size > 0) {
      stats.averageAge = totalAge / this.entries.size;
      stats.oldestEntry = now - oldestTimestamp;
      stats.newestEntry = now - newestTimestamp;
    }

    return stats;
  }

  /**
   * Update cache strategies (TTL values)
   */
  updateStrategies(newStrategies: Partial<CacheInvalidationStrategy>): void {
    this.strategies = { ...this.strategies, ...newStrategies };
    console.log('📝 Updated cache strategies:', this.strategies);
  }
}

// Singleton instance
let cacheManager: CacheManager | null = null;

export function getCacheManager(): CacheManager {
  if (!cacheManager) {
    cacheManager = new CacheManager();
  }
  return cacheManager;
}

/**
 * Smart cache invalidation based on market hours
 * More aggressive invalidation during trading hours
 */
export function getMarketAwareInvalidation(): Partial<CacheInvalidationStrategy> {
  if (typeof window === 'undefined') return {};

  const now = new Date();
  const utcHour = now.getUTCHours();
  const utcDay = now.getUTCDay();

  // NYSE trading hours: 9:30 AM - 4:00 PM EST (14:30 - 21:00 UTC)
  // Monday = 1, Friday = 5
  const isTradingHours = utcDay >= 1 && utcDay <= 5 && utcHour >= 14 && utcHour < 21;

  if (isTradingHours) {
    // More frequent updates during trading hours
    return {
      quotes: 15 * 1000,      // 15 seconds
      search: 2 * 60 * 1000,   // 2 minutes
      history: 30 * 60 * 1000  // 30 minutes
    };
  } else {
    // Less frequent updates outside trading hours
    return {
      quotes: 2 * 60 * 1000,    // 2 minutes
      search: 10 * 60 * 1000,   // 10 minutes
      history: 2 * 60 * 60 * 1000 // 2 hours
    };
  }
}

/**
 * Initialize cache management with market-aware strategies
 */
export function initializeCacheStrategies(): void {
  const manager = getCacheManager();
  const marketAwareStrategies = getMarketAwareInvalidation();

  if (Object.keys(marketAwareStrategies).length > 0) {
    manager.updateStrategies(marketAwareStrategies);
  }

  // Update strategies every hour to adapt to market hours
  if (typeof window !== 'undefined') {
    setInterval(() => {
      const newStrategies = getMarketAwareInvalidation();
      if (Object.keys(newStrategies).length > 0) {
        manager.updateStrategies(newStrategies);
      }
    }, 60 * 60 * 1000); // Every hour
  }
}

// Export types and utilities
export type { CacheEntry, CacheInvalidationStrategy };