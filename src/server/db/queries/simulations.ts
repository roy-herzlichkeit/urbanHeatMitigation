/**
 * Simulation Database Queries
 * 
 * Manages simulation caching, results storage, and retrieval.
 * Supports the thermal simulation engine with persistent storage.
 */

import { queryRows, queryOne, withTransaction } from '../client';
import crypto from 'crypto';

// ============================================================================
// TYPES
// ============================================================================

export interface SimulationRow {
  id: string;
  city_id: string;
  intervention_bundle_id: string | null;
  name: string | null;
  scenario_id: string;
  input_hash: string;
  input_params: SimulationInputParams;
  status: SimulationStatus;
  started_at: Date | null;
  completed_at: Date | null;
  computation_time_ms: number | null;
  estimated_temp_delta_celsius: number | null;
  confidence_level: string | null;
  confidence_score: number | null;
  results: SimulationResults | null;
  model_version: string;
  created_by: string | null;
  created_at: Date;
  expires_at: Date;
}

export interface SimulationInputParams {
  tree_canopy_increase_percent: number;
  cool_surface_increase_percent: number;
  urban_density_index: number;
  zone_ids?: string[];
}

export interface SimulationResults {
  effect_breakdown: {
    tree_canopy_effect: number;
    cool_surface_effect: number;
    urban_density_effect: number;
    synergy_effect: number;
    total_effect: number;
  };
  uncertainty: {
    total_uncertainty: number;
    reliability_score: number;
  };
  assumptions: string[];
  confidence_band: {
    lower: number;
    central: number;
    upper: number;
  };
}

export type SimulationStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cached';

export interface SimulationZoneResultRow {
  id: string;
  simulation_id: string;
  heat_zone_id: string;
  baseline_temp_celsius: number;
  simulated_temp_celsius: number;
  temp_reduction_celsius: number;
  tree_canopy_effect_celsius: number | null;
  cool_surface_effect_celsius: number | null;
  synergy_effect_celsius: number | null;
  zone_multiplier: number;
  priority_rank: number | null;
  created_at: Date;
}

export interface CreateSimulationInput {
  cityId: string;
  scenarioId: string;
  inputParams: SimulationInputParams;
  bundleId?: string;
  name?: string;
  createdBy?: string;
}

// ============================================================================
// CACHING UTILITIES
// ============================================================================

/**
 * Generate a deterministic hash for simulation input parameters
 */
export function generateInputHash(params: SimulationInputParams): string {
  // Sort keys for consistent hashing
  const normalized = JSON.stringify(params, Object.keys(params).sort());
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

// ============================================================================
// SIMULATION QUERIES
// ============================================================================

/**
 * Get cached simulation by input parameters (if not expired)
 */
export async function getCachedSimulation(
  cityId: string,
  scenarioId: string,
  inputParams: SimulationInputParams
): Promise<SimulationRow | null> {
  const inputHash = generateInputHash(inputParams);
  
  const sql = `
    SELECT *
    FROM simulations
    WHERE city_id = $1
      AND scenario_id = $2
      AND input_hash = $3
      AND status = 'completed'
      AND expires_at > CURRENT_TIMESTAMP
    ORDER BY created_at DESC
    LIMIT 1
  `;
  
  return queryOne<SimulationRow>(sql, [cityId, scenarioId, inputHash]);
}

/**
 * Create a new simulation record
 */
export async function createSimulation(input: CreateSimulationInput): Promise<SimulationRow> {
  const inputHash = generateInputHash(input.inputParams);
  
  const sql = `
    INSERT INTO simulations (
      city_id,
      scenario_id,
      input_hash,
      input_params,
      intervention_bundle_id,
      name,
      created_by,
      status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
    ON CONFLICT (city_id, scenario_id, input_hash)
    DO UPDATE SET 
      status = 'pending',
      updated_at = CURRENT_TIMESTAMP
    RETURNING *
  `;
  
  const result = await queryOne<SimulationRow>(sql, [
    input.cityId,
    input.scenarioId,
    inputHash,
    JSON.stringify(input.inputParams),
    input.bundleId || null,
    input.name || null,
    input.createdBy || null,
  ]);
  
  return result!;
}

/**
 * Mark simulation as running
 */
export async function markSimulationRunning(simulationId: string): Promise<void> {
  await queryOne(
    `UPDATE simulations SET status = 'running', started_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [simulationId]
  );
}

/**
 * Complete a simulation with results
 */
export async function completeSimulation(
  simulationId: string,
  results: {
    estimatedTempDelta: number;
    confidenceLevel: string;
    confidenceScore: number;
    results: SimulationResults;
    computationTimeMs: number;
  }
): Promise<SimulationRow> {
  const sql = `
    UPDATE simulations
    SET 
      status = 'completed',
      completed_at = CURRENT_TIMESTAMP,
      estimated_temp_delta_celsius = $2,
      confidence_level = $3,
      confidence_score = $4,
      results = $5,
      computation_time_ms = $6,
      expires_at = CURRENT_TIMESTAMP + INTERVAL '24 hours'
    WHERE id = $1
    RETURNING *
  `;
  
  const result = await queryOne<SimulationRow>(sql, [
    simulationId,
    results.estimatedTempDelta,
    results.confidenceLevel,
    results.confidenceScore,
    JSON.stringify(results.results),
    results.computationTimeMs,
  ]);
  
  return result!;
}

/**
 * Mark simulation as failed
 */
export async function failSimulation(
  simulationId: string,
  errorMessage: string
): Promise<void> {
  await queryOne(
    `UPDATE simulations SET status = 'failed', results = $2 WHERE id = $1`,
    [simulationId, JSON.stringify({ error: errorMessage })]
  );
}

/**
 * Get simulation by ID
 */
export async function getSimulationById(id: string): Promise<SimulationRow | null> {
  return queryOne<SimulationRow>('SELECT * FROM simulations WHERE id = $1', [id]);
}

/**
 * Get recent simulations for a city
 */
export async function getRecentSimulations(
  cityId: string,
  limit: number = 10
): Promise<SimulationRow[]> {
  const sql = `
    SELECT *
    FROM simulations
    WHERE city_id = $1
      AND status IN ('completed', 'running')
    ORDER BY created_at DESC
    LIMIT $2
  `;
  return queryRows<SimulationRow>(sql, [cityId, limit]);
}

// ============================================================================
// ZONE RESULT QUERIES
// ============================================================================

/**
 * Save zone-level simulation results
 */
export async function saveZoneResults(
  simulationId: string,
  results: Array<{
    heatZoneId: string;
    baselineTemp: number;
    simulatedTemp: number;
    treeCanopyEffect?: number;
    coolSurfaceEffect?: number;
    synergyEffect?: number;
    zoneMultiplier?: number;
    priorityRank?: number;
  }>
): Promise<number> {
  return withTransaction(async (client) => {
    // Delete any existing results for this simulation
    await client.query(
      'DELETE FROM simulation_zone_results WHERE simulation_id = $1',
      [simulationId]
    );
    
    // Insert new results
    let inserted = 0;
    for (const r of results) {
      await client.query(
        `INSERT INTO simulation_zone_results (
          simulation_id,
          heat_zone_id,
          baseline_temp_celsius,
          simulated_temp_celsius,
          tree_canopy_effect_celsius,
          cool_surface_effect_celsius,
          synergy_effect_celsius,
          zone_multiplier,
          priority_rank
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          simulationId,
          r.heatZoneId,
          r.baselineTemp,
          r.simulatedTemp,
          r.treeCanopyEffect ?? null,
          r.coolSurfaceEffect ?? null,
          r.synergyEffect ?? null,
          r.zoneMultiplier ?? 1.0,
          r.priorityRank ?? null,
        ]
      );
      inserted++;
    }
    
    return inserted;
  });
}

/**
 * Get zone results for a simulation
 */
export async function getZoneResults(
  simulationId: string
): Promise<SimulationZoneResultRow[]> {
  const sql = `
    SELECT szr.*, hz.name AS zone_name, hz.code AS zone_code
    FROM simulation_zone_results szr
    JOIN heat_zones hz ON szr.heat_zone_id = hz.id
    WHERE szr.simulation_id = $1
    ORDER BY szr.priority_rank ASC NULLS LAST, szr.temp_reduction_celsius DESC
  `;
  return queryRows<SimulationZoneResultRow & { zone_name: string; zone_code: string }>(sql, [simulationId]);
}

/**
 * Get latest zone result for a specific zone
 */
export async function getLatestZoneResult(
  heatZoneId: string
): Promise<(SimulationZoneResultRow & { scenario_id: string }) | null> {
  const sql = `
    SELECT szr.*, s.scenario_id
    FROM simulation_zone_results szr
    JOIN simulations s ON szr.simulation_id = s.id
    WHERE szr.heat_zone_id = $1
      AND s.status = 'completed'
    ORDER BY s.created_at DESC
    LIMIT 1
  `;
  return queryOne(sql, [heatZoneId]);
}

// ============================================================================
// MAINTENANCE QUERIES
// ============================================================================

/**
 * Clean up expired simulations
 */
export async function cleanupExpiredSimulations(): Promise<number> {
  const result = await queryOne<{ count: number }>(
    `WITH deleted AS (
      DELETE FROM simulations
      WHERE expires_at < CURRENT_TIMESTAMP
        AND status = 'completed'
      RETURNING id
    )
    SELECT COUNT(*)::int AS count FROM deleted`
  );
  return result?.count ?? 0;
}

/**
 * Get simulation cache statistics
 */
export async function getCacheStats(cityId: string): Promise<{
  total_simulations: number;
  cached_count: number;
  avg_computation_ms: number;
  cache_hit_rate: number;
}> {
  const sql = `
    SELECT 
      COUNT(*)::int AS total_simulations,
      COUNT(*) FILTER (WHERE expires_at > CURRENT_TIMESTAMP)::int AS cached_count,
      ROUND(AVG(computation_time_ms)::numeric, 0) AS avg_computation_ms,
      ROUND(
        COUNT(*) FILTER (WHERE expires_at > CURRENT_TIMESTAMP)::numeric / 
        NULLIF(COUNT(*), 0) * 100, 
        1
      ) AS cache_hit_rate
    FROM simulations
    WHERE city_id = $1
      AND status = 'completed'
  `;
  const result = await queryOne<{
    total_simulations: number;
    cached_count: number;
    avg_computation_ms: number;
    cache_hit_rate: number;
  }>(sql, [cityId]);
  return result!;
}

// ============================================================================
// EXPORTS
// ============================================================================

const simulationQueries = {
  generateInputHash,
  getCachedSimulation,
  createSimulation,
  markSimulationRunning,
  completeSimulation,
  failSimulation,
  getSimulationById,
  getRecentSimulations,
  saveZoneResults,
  getZoneResults,
  getLatestZoneResult,
  cleanupExpiredSimulations,
  getCacheStats,
};

export default simulationQueries;
