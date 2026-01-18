/**
 * Server Module - Main Export
 * All server-side functionality for the Urban Heat Island Mitigation Planner
 */

// Types (primary type definitions)
export * from './types';

// Domain (constants and city data)
export { 
  STEFAN_BOLTZMANN,
  SPECIFIC_HEAT_AIR,
  AIR_DENSITY,
  LATENT_HEAT_VAPORIZATION,
  UHI_COEFFICIENTS,
  INTERVENTION_EFFECTIVENESS,
  INTERVENTION_SYNERGY,
  SEASONAL_FACTORS,
  TIME_OF_DAY_FACTORS,
  COST_PARAMETERS,
  IMPACT_FACTORS,
  BHUBANESWAR_REFERENCE,
  BHUBANESWAR_ZONES,
  getCityMetrics,
  getZonesByUHI,
  getZoneById as getDomainZoneById,
  getZoneByCode,
  INTERVENTION_DEFINITIONS,
  getInterventionByType,
  getInterventionsByCategory,
  getInterventionsForLCZ,
} from './domain';

// Simulation (functions, not re-exporting types to avoid conflicts)
export {
  calculateBaseUHI,
  calculateTreeCanopyEffect,
  calculateCoolRoofEffect,
  calculateGreenSpaceEffect,
  calculateWaterFeatureEffect,
  calculateCoolPavementEffect,
  calculateSynergyEffect,
  calculateAllInterventionEffects,
  calculateThermalComfort,
  calculateHeatIndex,
  runFullSimulation,
  runQuickSimulation,
  // Core thermal engine
  DEFAULT_MODEL_CONFIG,
  validateInput as validateSimulationInput,
  runThermalSimulation,
  simulateWithValidation,
} from './simulation';

// Data
export * from './data';

// Validation (schemas only, types come from ./types)
export {
  percentageSchema,
  coordinatesSchema,
  seasonSchema,
  timeOfDaySchema,
  interventionSliderInputSchema,
  interventionInputSchema,
  weatherConditionsSchema,
  simulationTimeContextSchema,
  simulationConfigSchema,
  simulationInputSchema,
  quickSimulationInputSchema,
  zoneIdSchema,
  zoneIdsSchema,
  safeValidateInput,
  // Lightweight validation
  validateSimulationInput as validateInputLightweight,
  isValidSimulationInput,
  sanitizeInput,
  getFieldError,
  INPUT_CONSTRAINTS,
  BASELINE_CONSTRAINTS,
} from './validation';

// Cache (City Memory Grid)
export {
  CityMemoryGrid,
  generateCacheKey,
  parseCacheKey,
  getSimulationCache,
  resetSimulationCache,
  runCachedSimulation,
  DEFAULT_CACHE_CONFIG,
  type CacheConfig,
  type CacheStats,
  type CacheProvider,
} from './cache';

// Utils (exclude ValidationError which is now in types)
export {
  AppError,
  NotFoundError,
  SimulationError,
  formatErrorResponse,
  withErrorHandling,
  logger,
} from './utils';

// Ingestion (City's Thermal Sensor Feed)
export {
  parseGeoJSON,
  ingestHeatZones,
  ingestLandCoverPatches,
  batchIngestHeatZones,
  generateSampleHeatZoneGeoJSON,
  normalizeTemperature,
  validatePosition,
  validateLinearRing,
  validatePolygon,
  calculateCentroid,
  calculateArea,
  DEFAULT_PROPERTY_MAPPINGS,
  type ParseResult,
  type IngestionError,
  type IngestionWarning,
  type IngestionOptions,
  type PropertyMappings,
  type BatchIngestionResult,
} from './ingestion';

// Scenarios (Predefined intervention scenarios)
export * from './scenarios';

// Confidence (Uncertainty quantification)
export * from './confidence';

// Explainability (Transparent AI decision support)
export * from './explainability';

// Reports (Policymaker-ready outputs)
export * from './reports';

// Data Providers (Satellite and sensor data abstraction)
export * from './data-providers';

// Integrated System (City-scale orchestration)
export {
  runIntegratedSimulation,
  quickIntegratedSimulation,
  runScenario,
  compareAllScenarios,
  validateBackendIntegration,
  type IntegratedSimulationRequest,
  type IntegratedSimulationResponse,
  type ZoneSimulationResult,
} from './integrated-system';

// Ethical Considerations (Documentation exports)
export {
  MODEL_LIMITATIONS,
  MISUSE_WARNINGS,
  HUMAN_OVERSIGHT_REQUIREMENTS,
  NON_PREDICTIVE_FRAMEWORK,
  RESPONSIBLE_DEVELOPMENT,
  generateEthicalAcknowledgmentPrompt,
  validateAcknowledgment,
  type EthicalAcknowledgment,
} from './ETHICAL_CONSIDERATIONS';

// Server Actions (the main interface for the frontend)
export * from './actions';
