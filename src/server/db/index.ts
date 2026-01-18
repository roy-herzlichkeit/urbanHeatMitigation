/**
 * Database Module Index
 * 
 * Central export point for all database functionality.
 */

// Client exports
export {
  pool,
  query,
  queryRows,
  queryOne,
  queryScalar,
  withTransaction,
  healthCheck,
  verifyPostGIS,
  makePointSQL,
  makeBboxSQL,
  geomFromGeoJSON,
} from './client';

// Query modules
export * as heatZoneQueries from './queries/heat-zones';
export * as simulationQueries from './queries/simulations';

// Re-export commonly used types
export type { HeatZoneRow, HeatZoneSummary, SpatialQueryOptions } from './queries/heat-zones';
export type { SimulationRow, SimulationInputParams, SimulationResults, SimulationStatus } from './queries/simulations';
