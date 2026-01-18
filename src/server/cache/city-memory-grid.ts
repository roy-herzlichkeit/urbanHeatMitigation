/**
 * City Memory Grid - Simulation Results Cache
 * 
 * A lightweight, in-memory caching layer for thermal simulation results.
 * Designed for deterministic workloads where inputs uniquely determine outputs.
 * 
 * Architecture:
 * - LRU (Least Recently Used) eviction policy
 * - Configurable TTL (Time To Live)
 * - Deterministic cache key generation
 * - Easy to swap with Redis or other providers
 * 
 * Why "City Memory Grid"?
 * The cache represents the city's "memory" of past simulations,
 * forming a grid of known states for rapid lookup.
 */

import type { SimulationInput, SimulationOutput, ModelConfiguration } from '../types/simulation-core';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Cache entry with metadata
 */
interface CacheEntry<T> {
  /** Cached value */
  readonly value: T;
  /** Timestamp when entry was created (ms since epoch) */
  readonly createdAt: number;
  /** Timestamp when entry was last accessed */
  lastAccessedAt: number;
  /** Number of times this entry has been accessed */
  hitCount: number;
}

/**
 * Cache configuration options
 */
export interface CacheConfig {
  /** Maximum number of entries to store (default: 1000) */
  readonly maxEntries: number;
  /** Time to live in milliseconds (default: 5 minutes) */
  readonly ttlMs: number;
  /** Whether to enable cache (for testing/debugging) */
  readonly enabled: boolean;
  /** Name for this cache instance (for logging) */
  readonly name: string;
}

/**
 * Cache statistics for monitoring
 */
export interface CacheStats {
  /** Total number of cache hits */
  readonly hits: number;
  /** Total number of cache misses */
  readonly misses: number;
  /** Current number of entries */
  readonly size: number;
  /** Hit rate as percentage */
  readonly hitRate: number;
  /** Number of evicted entries */
  readonly evictions: number;
  /** Number of expired entries removed */
  readonly expirations: number;
}

/**
 * Cache key components for simulation
 */
export interface SimulationCacheKey {
  readonly treeCanopy: number;
  readonly coolSurface: number;
  readonly urbanDensity: number;
  readonly configHash: string;
}

/**
 * Cache provider interface for swapping implementations
 */
export interface CacheProvider<K, V> {
  get(key: K): V | undefined;
  set(key: K, value: V): void;
  delete(key: K): boolean;
  clear(): void;
  has(key: K): boolean;
  getStats(): CacheStats;
}

// ============================================================================
// DEFAULT CONFIGURATION
// ============================================================================

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  maxEntries: 1000,
  ttlMs: 5 * 60 * 1000, // 5 minutes
  enabled: true,
  name: 'CityMemoryGrid',
};

// ============================================================================
// CACHE KEY GENERATION
// ============================================================================

/**
 * Generate a deterministic cache key from simulation input
 * 
 * The key is a string that uniquely identifies the simulation parameters.
 * We round values to avoid floating-point precision issues.
 * 
 * @param input - Simulation input parameters
 * @param config - Model configuration (affects results)
 * @returns Deterministic string key
 */
export function generateCacheKey(
  input: SimulationInput,
  config?: ModelConfiguration
): string {
  // Round to 2 decimal places for consistent keys
  const roundedInput = {
    tree: Math.round(input.treeCanopyIncreasePercent * 100) / 100,
    cool: Math.round(input.coolSurfaceIncreasePercent * 100) / 100,
    density: Math.round(input.urbanDensityIndex * 1000) / 1000,
  };

  // Include baseline overrides if present
  const baselineKey = input.baselineOverrides
    ? `:b${input.baselineOverrides.baselineTemperature ?? 35}` +
      `:s${input.baselineOverrides.season ?? 'summer'}` +
      `:t${input.baselineOverrides.timeOfDay ?? 'afternoon'}`
    : '';

  // Include config hash if custom config provided
  const configKey = config ? `:c${hashConfig(config)}` : '';

  return `sim:t${roundedInput.tree}:c${roundedInput.cool}:d${roundedInput.density}${baselineKey}${configKey}`;
}

/**
 * Hash model configuration for cache key
 * Simple deterministic hash for configuration differences
 */
function hashConfig(config: ModelConfiguration): string {
  const values = [
    config.treeCanopyCoolingCoefficient,
    config.coolSurfaceCoefficient,
    config.urbanDensityFactor,
    config.synergyMultiplier,
    config.uncertaintyParams.baseUncertainty,
    config.uncertaintyParams.scalingFactor,
  ];
  
  // Simple hash: multiply and sum
  const hash = values.reduce((acc, val, idx) => {
    return acc + val * (idx + 1) * 1000;
  }, 0);
  
  return Math.floor(hash).toString(36);
}

/**
 * Parse a cache key back to its components (for debugging)
 */
export function parseCacheKey(key: string): SimulationCacheKey | null {
  const match = key.match(/^sim:t([\d.]+):c([\d.]+):d([\d.]+)(?::c(\w+))?/);
  
  if (!match) return null;
  
  return {
    treeCanopy: parseFloat(match[1]),
    coolSurface: parseFloat(match[2]),
    urbanDensity: parseFloat(match[3]),
    configHash: match[4] ?? 'default',
  };
}

// ============================================================================
// IN-MEMORY CACHE IMPLEMENTATION
// ============================================================================

/**
 * City Memory Grid - In-Memory LRU Cache
 * 
 * Features:
 * - LRU eviction when max entries exceeded
 * - TTL-based expiration
 * - Hit/miss statistics
 * - Thread-safe for single Node.js process
 * 
 * To swap with Redis later, implement the CacheProvider interface.
 */
export class CityMemoryGrid<V = SimulationOutput> implements CacheProvider<string, V> {
  private readonly cache: Map<string, CacheEntry<V>>;
  private readonly config: CacheConfig;
  
  // Statistics
  private _hits: number = 0;
  private _misses: number = 0;
  private _evictions: number = 0;
  private _expirations: number = 0;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    this.cache = new Map();
  }

  /**
   * Get a value from the cache
   * Returns undefined if not found or expired
   */
  get(key: string): V | undefined {
    if (!this.config.enabled) {
      this._misses++;
      return undefined;
    }

    const entry = this.cache.get(key);

    if (!entry) {
      this._misses++;
      return undefined;
    }

    // Check if expired
    const now = Date.now();
    if (now - entry.createdAt > this.config.ttlMs) {
      this.cache.delete(key);
      this._expirations++;
      this._misses++;
      return undefined;
    }

    // Update access time and hit count (LRU tracking)
    entry.lastAccessedAt = now;
    entry.hitCount++;
    this._hits++;

    return entry.value;
  }

  /**
   * Set a value in the cache
   * Evicts LRU entries if at capacity
   */
  set(key: string, value: V): void {
    if (!this.config.enabled) return;

    // Evict if at capacity
    if (this.cache.size >= this.config.maxEntries) {
      this.evictLRU();
    }

    const now = Date.now();
    this.cache.set(key, {
      value,
      createdAt: now,
      lastAccessedAt: now,
      hitCount: 0,
    });
  }

  /**
   * Delete a specific entry
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all entries
   */
  clear(): void {
    this.cache.clear();
    this._hits = 0;
    this._misses = 0;
    this._evictions = 0;
    this._expirations = 0;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    if (!this.config.enabled) return false;

    const entry = this.cache.get(key);
    if (!entry) return false;

    // Check expiration
    if (Date.now() - entry.createdAt > this.config.ttlMs) {
      this.cache.delete(key);
      this._expirations++;
      return false;
    }

    return true;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const total = this._hits + this._misses;
    return {
      hits: this._hits,
      misses: this._misses,
      size: this.cache.size,
      hitRate: total > 0 ? (this._hits / total) * 100 : 0,
      evictions: this._evictions,
      expirations: this._expirations,
    };
  }

  /**
   * Get all valid (non-expired) entries
   * Useful for debugging and persistence
   */
  entries(): Array<[string, V]> {
    const now = Date.now();
    const result: Array<[string, V]> = [];

    for (const [key, entry] of this.cache) {
      if (now - entry.createdAt <= this.config.ttlMs) {
        result.push([key, entry.value]);
      }
    }

    return result;
  }

  /**
   * Evict the least recently used entry
   */
  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.cache) {
      if (entry.lastAccessedAt < oldestTime) {
        oldestTime = entry.lastAccessedAt;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
      this._evictions++;
    }
  }

  /**
   * Clean up expired entries (can be called periodically)
   */
  cleanup(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache) {
      if (now - entry.createdAt > this.config.ttlMs) {
        this.cache.delete(key);
        this._expirations++;
        cleaned++;
      }
    }

    return cleaned;
  }

  /**
   * Get cache configuration
   */
  getConfig(): Readonly<CacheConfig> {
    return { ...this.config };
  }

  /**
   * Update TTL (for runtime configuration)
   * Note: Creates a new config object since CacheConfig is readonly
   */
  setTTL(ttlMs: number): void {
    (this.config as { ttlMs: number }).ttlMs = ttlMs;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

/**
 * Global cache instance for simulation results
 * 
 * This is the primary cache used by Server Actions.
 * In production, this could be replaced with a Redis-backed implementation.
 */
let globalCache: CityMemoryGrid<SimulationOutput> | null = null;

/**
 * Get or create the global cache instance
 */
export function getSimulationCache(
  config?: Partial<CacheConfig>
): CityMemoryGrid<SimulationOutput> {
  if (!globalCache) {
    globalCache = new CityMemoryGrid<SimulationOutput>(config);
  }
  return globalCache;
}

/**
 * Reset the global cache (for testing)
 */
export function resetSimulationCache(): void {
  if (globalCache) {
    globalCache.clear();
  }
  globalCache = null;
}

// ============================================================================
// CACHED SIMULATION WRAPPER
// ============================================================================

/**
 * Wrapper function for running cached simulations
 * 
 * @param input - Simulation input parameters
 * @param config - Model configuration
 * @param simulateFn - The actual simulation function
 * @returns Cached or freshly computed result
 */
export async function runCachedSimulation(
  input: SimulationInput,
  config: ModelConfiguration | undefined,
  simulateFn: (input: SimulationInput, config?: ModelConfiguration) => SimulationOutput
): Promise<{ output: SimulationOutput; cached: boolean }> {
  const cache = getSimulationCache();
  const key = generateCacheKey(input, config);

  // Check cache first
  const cached = cache.get(key);
  if (cached) {
    return { output: cached, cached: true };
  }

  // Run simulation
  const output = simulateFn(input, config);

  // Cache the result
  cache.set(key, output);

  return { output, cached: false };
}
