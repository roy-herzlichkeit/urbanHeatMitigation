/**
 * Zone Server Actions
 * Entry points for zone data operations
 */

'use server';

import type { Zone, ZoneSummary } from '../types';
import { getZoneRepository } from '../data/memory-store';
import { formatErrorResponse } from '../utils/errors';
import { logger } from '../utils/logger';
import { getCityMetrics, getZonesByUHI } from '../domain/city';

// ============================================================================
// GET ALL ZONES
// ============================================================================

export type ZonesResult = 
  | { success: true; data: Zone[] }
  | { success: false; error: { code: string; message: string } };

/**
 * Get all zones with full details
 */
export async function getAllZones(): Promise<ZonesResult> {
  try {
    const repo = getZoneRepository();
    const zones = await repo.getAll();
    return { success: true, data: zones };
  } catch (error) {
    logger.error('Failed to get zones', error as Error);
    return formatErrorResponse(error) as ZonesResult;
  }
}

// ============================================================================
// GET ZONE SUMMARIES
// ============================================================================

export type ZoneSummariesResult = 
  | { success: true; data: ZoneSummary[] }
  | { success: false; error: { code: string; message: string } };

/**
 * Get lightweight zone summaries for listings
 */
export async function getZoneSummaries(): Promise<ZoneSummariesResult> {
  try {
    const repo = getZoneRepository();
    const summaries = await repo.getSummaries();
    return { success: true, data: summaries };
  } catch (error) {
    logger.error('Failed to get zone summaries', error as Error);
    return formatErrorResponse(error) as ZoneSummariesResult;
  }
}

// ============================================================================
// GET ZONE BY ID
// ============================================================================

export type ZoneResult = 
  | { success: true; data: Zone }
  | { success: false; error: { code: string; message: string } };

/**
 * Get a specific zone by ID
 */
export async function getZoneById(id: string): Promise<ZoneResult> {
  try {
    const repo = getZoneRepository();
    const zone = await repo.getById(id);
    
    if (!zone) {
      return {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Zone with ID '${id}' not found`,
        },
      };
    }
    
    return { success: true, data: zone };
  } catch (error) {
    logger.error('Failed to get zone', error as Error);
    return formatErrorResponse(error) as ZoneResult;
  }
}

// ============================================================================
// GET HOTTEST ZONES
// ============================================================================

/**
 * Get zones with highest UHI intensity
 */
export async function getHottestZones(limit: number = 5): Promise<ZonesResult> {
  try {
    const repo = getZoneRepository();
    const zones = await repo.getHottestZones(limit);
    return { success: true, data: zones };
  } catch (error) {
    logger.error('Failed to get hottest zones', error as Error);
    return formatErrorResponse(error) as ZonesResult;
  }
}

// ============================================================================
// SEARCH ZONES
// ============================================================================

/**
 * Search zones by name or code
 */
export async function searchZones(query: string): Promise<ZonesResult> {
  try {
    if (!query || query.length < 2) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Search query must be at least 2 characters',
        },
      };
    }
    
    const repo = getZoneRepository();
    const zones = await repo.searchByName(query);
    return { success: true, data: zones };
  } catch (error) {
    logger.error('Failed to search zones', error as Error);
    return formatErrorResponse(error) as ZonesResult;
  }
}

// ============================================================================
// GET CITY METRICS
// ============================================================================

export interface CityMetrics {
  totalPopulation: number;
  totalAreaSqKm: number;
  zoneCount: number;
  avgUhiIntensity: number;
  avgBaselineTemp: number;
  hottestZone: {
    id: string;
    name: string;
    uhiIntensity: number;
  };
  coolestZone: {
    id: string;
    name: string;
    uhiIntensity: number;
  };
}

export type CityMetricsResult = 
  | { success: true; data: CityMetrics }
  | { success: false; error: { code: string; message: string } };

/**
 * Get aggregated city-wide metrics
 */
export async function getCityMetricsAction(): Promise<CityMetricsResult> {
  try {
    const metrics = getCityMetrics();
    
    return {
      success: true,
      data: {
        totalPopulation: metrics.totalPopulation,
        totalAreaSqKm: metrics.totalAreaSqKm,
        zoneCount: metrics.zoneCount,
        avgUhiIntensity: Math.round(metrics.avgUhiIntensity * 10) / 10,
        avgBaselineTemp: Math.round(metrics.avgBaselineTemp * 10) / 10,
        hottestZone: {
          id: metrics.hottestZone.id,
          name: metrics.hottestZone.name,
          uhiIntensity: metrics.hottestZone.baseline.uhiIntensity,
        },
        coolestZone: {
          id: metrics.coolestZone.id,
          name: metrics.coolestZone.name,
          uhiIntensity: metrics.coolestZone.baseline.uhiIntensity,
        },
      },
    };
  } catch (error) {
    logger.error('Failed to get city metrics', error as Error);
    return formatErrorResponse(error) as CityMetricsResult;
  }
}

// ============================================================================
// GET ZONES BY LAND USE
// ============================================================================

/**
 * Get zones filtered by land use type
 */
export async function getZonesByLandUse(landUse: string): Promise<ZonesResult> {
  try {
    const repo = getZoneRepository();
    const zones = await repo.getByLandUse(landUse);
    return { success: true, data: zones };
  } catch (error) {
    logger.error('Failed to get zones by land use', error as Error);
    return formatErrorResponse(error) as ZonesResult;
  }
}
