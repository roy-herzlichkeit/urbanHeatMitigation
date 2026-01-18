/**
 * In-Memory Data Store
 * Default implementation for development/demo
 * Can be replaced with PostgreSQL/Redis implementations
 */

import type { Zone, ZoneSummary, SimulationResult } from '../types';
import type { ZoneRepository, SimulationRepository, CacheRepository } from './repository';
import { BHUBANESWAR_ZONES } from '../domain/city';

// ============================================================================
// IN-MEMORY ZONE REPOSITORY
// ============================================================================

class InMemoryZoneRepository implements ZoneRepository {
  private zones: Zone[] = [...BHUBANESWAR_ZONES];

  async getAll(): Promise<Zone[]> {
    return [...this.zones];
  }

  async getById(id: string): Promise<Zone | null> {
    return this.zones.find(z => z.id === id) || null;
  }

  async getByIds(ids: string[]): Promise<Zone[]> {
    return this.zones.filter(z => ids.includes(z.id));
  }

  async getSummaries(): Promise<ZoneSummary[]> {
    return this.zones.map(z => ({
      id: z.id,
      name: z.name,
      code: z.code,
      lcz: z.lcz,
      landUse: z.landUse,
      area: z.area,
      population: z.population,
      uhiIntensity: z.baseline.uhiIntensity,
    }));
  }

  async searchByName(query: string): Promise<Zone[]> {
    const lowerQuery = query.toLowerCase();
    return this.zones.filter(z => 
      z.name.toLowerCase().includes(lowerQuery) ||
      z.code.toLowerCase().includes(lowerQuery)
    );
  }

  async getByLandUse(landUse: string): Promise<Zone[]> {
    return this.zones.filter(z => z.landUse === landUse);
  }

  async getHottestZones(limit: number): Promise<Zone[]> {
    return [...this.zones]
      .sort((a, b) => b.baseline.uhiIntensity - a.baseline.uhiIntensity)
      .slice(0, limit);
  }
}

// ============================================================================
// IN-MEMORY SIMULATION REPOSITORY
// ============================================================================

class InMemorySimulationRepository implements SimulationRepository {
  private simulations: Map<string, SimulationResult> = new Map();

  async save(result: SimulationResult): Promise<void> {
    this.simulations.set(result.id, result);
    
    // Keep only last 100 simulations
    if (this.simulations.size > 100) {
      const oldestKey = this.simulations.keys().next().value;
      if (oldestKey) {
        this.simulations.delete(oldestKey);
      }
    }
  }

  async getById(id: string): Promise<SimulationResult | null> {
    return this.simulations.get(id) || null;
  }

  async getRecent(limit: number): Promise<SimulationResult[]> {
    return Array.from(this.simulations.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async delete(id: string): Promise<boolean> {
    return this.simulations.delete(id);
  }

  async getByDateRange(start: Date, end: Date): Promise<SimulationResult[]> {
    return Array.from(this.simulations.values()).filter(s => 
      s.createdAt >= start && s.createdAt <= end
    );
  }
}

// ============================================================================
// IN-MEMORY CACHE REPOSITORY
// ============================================================================

interface CacheEntry<T> {
  value: T;
  expiresAt: number | null;
}

class InMemoryCacheRepository implements CacheRepository {
  private cache: Map<string, CacheEntry<unknown>> = new Map();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check expiration
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : null;
    this.cache.set(key, { value, expiresAt });
  }

  async delete(key: string): Promise<boolean> {
    return this.cache.delete(key);
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  async has(key: string): Promise<boolean> {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }
}

// ============================================================================
// SINGLETON INSTANCES
// ============================================================================

let zoneRepository: InMemoryZoneRepository | null = null;
let simulationRepository: InMemorySimulationRepository | null = null;
let cacheRepository: InMemoryCacheRepository | null = null;

export function getZoneRepository(): ZoneRepository {
  if (!zoneRepository) {
    zoneRepository = new InMemoryZoneRepository();
  }
  return zoneRepository;
}

export function getSimulationRepository(): SimulationRepository {
  if (!simulationRepository) {
    simulationRepository = new InMemorySimulationRepository();
  }
  return simulationRepository;
}

export function getCacheRepository(): CacheRepository {
  if (!cacheRepository) {
    cacheRepository = new InMemoryCacheRepository();
  }
  return cacheRepository;
}

// ============================================================================
// RESET (for testing)
// ============================================================================

export function resetRepositories(): void {
  zoneRepository = null;
  simulationRepository = null;
  cacheRepository = null;
}
