/**
 * Data Repository Interface
 * Abstracts data access for easy database integration later
 */

import type { Zone, ZoneSummary, SimulationResult } from '../types';

// ============================================================================
// REPOSITORY INTERFACES
// ============================================================================

export interface ZoneRepository {
  /** Get all zones */
  getAll(): Promise<Zone[]>;
  
  /** Get zone by ID */
  getById(id: string): Promise<Zone | null>;
  
  /** Get zones by IDs */
  getByIds(ids: string[]): Promise<Zone[]>;
  
  /** Get zone summaries (lightweight) */
  getSummaries(): Promise<ZoneSummary[]>;
  
  /** Search zones by name */
  searchByName(query: string): Promise<Zone[]>;
  
  /** Get zones by land use type */
  getByLandUse(landUse: string): Promise<Zone[]>;
  
  /** Get hottest zones */
  getHottestZones(limit: number): Promise<Zone[]>;
}

export interface SimulationRepository {
  /** Save simulation result */
  save(result: SimulationResult): Promise<void>;
  
  /** Get simulation by ID */
  getById(id: string): Promise<SimulationResult | null>;
  
  /** Get recent simulations */
  getRecent(limit: number): Promise<SimulationResult[]>;
  
  /** Delete simulation */
  delete(id: string): Promise<boolean>;
  
  /** Get simulations by date range */
  getByDateRange(start: Date, end: Date): Promise<SimulationResult[]>;
}

export interface CacheRepository {
  /** Get cached value */
  get<T>(key: string): Promise<T | null>;
  
  /** Set cached value with TTL (seconds) */
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  
  /** Delete cached value */
  delete(key: string): Promise<boolean>;
  
  /** Clear all cache */
  clear(): Promise<void>;
  
  /** Check if key exists */
  has(key: string): Promise<boolean>;
}

// ============================================================================
// REPOSITORY FACTORY
// ============================================================================

export interface RepositoryFactory {
  getZoneRepository(): ZoneRepository;
  getSimulationRepository(): SimulationRepository;
  getCacheRepository(): CacheRepository;
}
