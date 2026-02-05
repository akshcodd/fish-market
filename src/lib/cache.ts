/**
 * Simple in-memory cache for development
 * Replace with Redis in production for distributed caching
 */

interface CacheEntry<T> {
    data: T;
    expiresAt: number;
}

class MemoryCache {
    private cache: Map<string, CacheEntry<any>>;

    constructor() {
        this.cache = new Map();

        // Clean up expired entries every 5 minutes
        setInterval(() => {
            this.cleanup();
        }, 5 * 60 * 1000);
    }

    /**
     * Get value from cache
     */
    async get<T>(key: string): Promise<T | null> {
        const entry = this.cache.get(key);

        if (!entry) {
            return null;
        }

        // Check if expired
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    /**
     * Set value in cache with TTL (time to live) in seconds
     */
    async set<T>(key: string, value: T, ttl: number = 300): Promise<void> {
        const expiresAt = Date.now() + (ttl * 1000);
        this.cache.set(key, { data: value, expiresAt });
    }

    /**
     * Delete value from cache
     */
    async del(key: string): Promise<void> {
        this.cache.delete(key);
    }

    /**
     * Delete all keys matching pattern
     */
    async delPattern(pattern: string): Promise<void> {
        if (!pattern) return;
        const regex = new RegExp(pattern.replace('*', '.*'));
        const keysToDelete: string[] = [];

        for (const key of this.cache.keys()) {
            if (regex.test(key)) {
                keysToDelete.push(key);
            }
        }

        keysToDelete.forEach(key => this.cache.delete(key));
    }

    /**
     * Clear all cache
     */
    async clear(): Promise<void> {
        this.cache.clear();
    }

    /**
     * Remove expired entries
     */
    private cleanup(): void {
        const now = Date.now();
        const keysToDelete: string[] = [];

        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiresAt) {
                keysToDelete.push(key);
            }
        }

        keysToDelete.forEach(key => this.cache.delete(key));

        if (keysToDelete.length > 0) {
            console.log(`🧹 Cleaned up ${keysToDelete.length} expired cache entries`);
        }
    }

    /**
     * Get cache statistics
     */
    getStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }
}

// Singleton instance
const cache = new MemoryCache();

/**
 * Cache wrapper function
 * Tries to get from cache first, otherwise fetches and caches
 */
export async function getCached<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 300 // 5 minutes default
): Promise<T> {
    // Try to get from cache
    const cached = await cache.get<T>(key);
    if (cached !== null) {
        console.log(`✅ Cache HIT: ${key}`);
        return cached;
    }

    console.log(`❌ Cache MISS: ${key}`);

    // Fetch from database
    const data = await fetcher();

    // Store in cache
    await cache.set(key, data, ttl);

    return data;
}

/**
 * Invalidate cache by key
 */
export async function invalidateCache(key: string): Promise<void> {
    await cache.del(key);
    console.log(`🗑️  Cache invalidated: ${key}`);
}

/**
 * Invalidate cache by pattern
 */
export async function invalidateCachePattern(pattern: string): Promise<void> {
    await cache.delPattern(pattern);
    console.log(`🗑️  Cache pattern invalidated: ${pattern}`);
}

/**
 * Clear all cache
 */
export async function clearCache(): Promise<void> {
    await cache.clear();
    console.log(`🗑️  All cache cleared`);
}

/**
 * Get cache stats
 */
export function getCacheStats() {
    return cache.getStats();
}

export default cache;
