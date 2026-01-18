/**
 * Simulation Server Actions
 * Entry points for simulation operations from the frontend
 */

'use server';

import type { 
  SimulationResult, 
  QuickSimulationResult,
  QuickSimulationInput,
} from '../types';
import { runFullSimulation, runQuickSimulation } from '../simulation/engine';
import { 
  quickSimulationInputSchema,
  simulationInputSchema,
  safeValidateInput,
} from '../validation/schemas';
import { ValidationError, formatErrorResponse } from '../utils/errors';
import { logger } from '../utils/logger';
import { getSimulationRepository, getCacheRepository } from '../data/memory-store';

// ============================================================================
// QUICK SIMULATION (Real-time slider updates)
// ============================================================================

export interface QuickSimActionInput {
  treeCanopy: number;
  coolRoof: number;
  greenSpace: number;
}

export type QuickSimActionResult = 
  | { success: true; data: QuickSimulationResult }
  | { success: false; error: { code: string; message: string } };

/**
 * Run a quick simulation for real-time UI updates
 * Optimized for low latency
 */
export async function runQuickSimulationAction(
  input: QuickSimActionInput
): Promise<QuickSimActionResult> {
  const startTime = performance.now();
  
  try {
    // Validate input
    const validation = safeValidateInput(quickSimulationInputSchema, input);
    if (!validation.success) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: validation.errors.issues[0]?.message || 'Invalid input',
        },
      };
    }

    // Check cache first (cache key based on rounded values)
    const cache = getCacheRepository();
    const cacheKey = `quick-sim-${Math.round(input.treeCanopy)}-${Math.round(input.coolRoof)}-${Math.round(input.greenSpace)}`;
    
    const cached = await cache.get<QuickSimulationResult>(cacheKey);
    if (cached) {
      logger.debug('Quick simulation cache hit', { cacheKey });
      return { success: true, data: cached };
    }

    // Run simulation
    const result = await runQuickSimulation(validation.data);

    // Cache result for 5 minutes
    await cache.set(cacheKey, result, 300);

    const duration = performance.now() - startTime;
    logger.simulation('quick-simulation', {
      inputSummary: { 
        treeCanopy: input.treeCanopy, 
        coolRoof: input.coolRoof, 
        greenSpace: input.greenSpace 
      },
      resultSummary: {
        avgTempReduction: result.avgTempReduction,
        uhiReduction: result.uhiReduction,
      },
      durationMs: duration,
    });

    return { success: true, data: result };
  } catch (error) {
    logger.error('Quick simulation failed', error as Error);
    return formatErrorResponse(error) as QuickSimActionResult;
  }
}

// ============================================================================
// FULL SIMULATION
// ============================================================================

export interface FullSimActionInput {
  name: string;
  season: 'summer' | 'monsoon' | 'winter';
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  treeCanopyPercent: number;
  coolRoofPercent: number;
  greenSpacePercent: number;
  waterFeaturePercent?: number;
  coolPavementPercent?: number;
  zoneIds?: string[];
}

export type FullSimActionResult = 
  | { success: true; data: SimulationResult }
  | { success: false; error: { code: string; message: string } };

/**
 * Run a full simulation with detailed results
 */
export async function runFullSimulationAction(
  input: FullSimActionInput
): Promise<FullSimActionResult> {
  const startTime = performance.now();
  
  try {
    // Build full simulation input
    const simInput = {
      config: {
        id: `sim-${Date.now()}`,
        name: input.name,
        timeContext: {
          season: input.season,
          timeOfDay: input.timeOfDay,
          month: input.season === 'summer' ? 5 : input.season === 'monsoon' ? 8 : 12,
          hour: input.timeOfDay === 'morning' ? 8 : input.timeOfDay === 'afternoon' ? 14 : input.timeOfDay === 'evening' ? 18 : 22,
        },
        weather: {
          airTemperature: input.season === 'summer' ? 38 : input.season === 'monsoon' ? 32 : 28,
          relativeHumidity: input.season === 'monsoon' ? 85 : 60,
          windSpeed: 3.5,
          windDirection: 180,
          solarRadiation: input.timeOfDay === 'afternoon' ? 850 : 400,
          cloudCover: input.season === 'monsoon' ? 0.7 : 0.2,
          precipitation: 0,
        },
        includeAnthropogenicHeat: true,
        gridResolution: 100,
      },
      zoneIds: input.zoneIds || [],
      interventions: {
        treeCanopyPercent: input.treeCanopyPercent,
        coolRoofPercent: input.coolRoofPercent,
        greenSpacePercent: input.greenSpacePercent,
        waterFeaturePercent: input.waterFeaturePercent || 0,
        coolPavementPercent: input.coolPavementPercent || 0,
        timelineYears: 5,
      },
    };

    // Validate
    const validation = safeValidateInput(simulationInputSchema, simInput);
    if (!validation.success) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: validation.errors.issues[0]?.message || 'Invalid input',
        },
      };
    }

    // Run simulation - ensure id is always defined
    const validatedData = {
      ...validation.data,
      config: {
        ...validation.data.config,
        id: validation.data.config.id || `sim-${Date.now()}`,
      },
    };
    const result = await runFullSimulation(validatedData as import('../types').SimulationInput);

    // Save to repository
    const repo = getSimulationRepository();
    await repo.save(result);

    const duration = performance.now() - startTime;
    logger.simulation('full-simulation', {
      inputSummary: {
        treeCanopy: input.treeCanopyPercent,
        coolRoof: input.coolRoofPercent,
        greenSpace: input.greenSpacePercent,
      },
      resultSummary: {
        avgTempReduction: result.summary.avgTemperatureReduction,
        avgUHI: result.summary.avgSimulatedUHI,
        totalCost: result.costBenefit.totalCost,
      },
      durationMs: duration,
    });

    return { success: true, data: result };
  } catch (error) {
    logger.error('Full simulation failed', error as Error);
    return formatErrorResponse(error) as FullSimActionResult;
  }
}

// ============================================================================
// GET SIMULATION HISTORY
// ============================================================================

export type SimHistoryResult = 
  | { success: true; data: SimulationResult[] }
  | { success: false; error: { code: string; message: string } };

/**
 * Get recent simulation history
 */
export async function getSimulationHistory(limit: number = 10): Promise<SimHistoryResult> {
  try {
    const repo = getSimulationRepository();
    const simulations = await repo.getRecent(limit);
    return { success: true, data: simulations };
  } catch (error) {
    logger.error('Failed to get simulation history', error as Error);
    return formatErrorResponse(error) as SimHistoryResult;
  }
}

/**
 * Get a specific simulation by ID
 */
export async function getSimulationById(id: string): Promise<FullSimActionResult> {
  try {
    const repo = getSimulationRepository();
    const simulation = await repo.getById(id);
    
    if (!simulation) {
      return {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Simulation with ID '${id}' not found`,
        },
      };
    }
    
    return { success: true, data: simulation };
  } catch (error) {
    logger.error('Failed to get simulation', error as Error);
    return formatErrorResponse(error) as FullSimActionResult;
  }
}
