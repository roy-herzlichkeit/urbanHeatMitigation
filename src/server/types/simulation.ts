/**
 * Simulation type definitions
 * Represents simulation inputs, outputs, and intermediate states
 */

import type { 
  Identifiable, 
  Named, 
  Timestamped, 
  SimulationTimeContext,
  Temperature 
} from './common';
import type { Zone, ZoneSummary, ZoneGridCell } from './zone';
import type { InterventionInput, AppliedIntervention } from './intervention';

// ============================================================================
// WEATHER CONDITIONS
// ============================================================================

export interface WeatherConditions {
  /** Ambient air temperature (°C) */
  airTemperature: number;
  
  /** Relative humidity (%) */
  relativeHumidity: number;
  
  /** Wind speed (m/s) */
  windSpeed: number;
  
  /** Wind direction (degrees, 0 = North) */
  windDirection: number;
  
  /** Solar radiation (W/m²) */
  solarRadiation: number;
  
  /** Cloud cover (0-1) */
  cloudCover: number;
  
  /** Precipitation (mm) */
  precipitation: number;
}

export interface ClimateScenario {
  /** Scenario name (e.g., "Current", "RCP4.5", "RCP8.5") */
  name: string;
  
  /** Base year */
  baseYear: number;
  
  /** Temperature anomaly from baseline (°C) */
  temperatureAnomaly: number;
  
  /** Precipitation change (%) */
  precipitationChange: number;
  
  /** Extreme heat days increase (count) */
  extremeHeatDaysIncrease: number;
}

// ============================================================================
// SIMULATION INPUT
// ============================================================================

export interface SimulationConfig {
  /** Simulation identifier */
  id: string;
  
  /** Simulation name */
  name: string;
  
  /** Time context */
  timeContext: SimulationTimeContext;
  
  /** Weather conditions */
  weather: WeatherConditions;
  
  /** Climate scenario (optional) */
  climateScenario?: ClimateScenario;
  
  /** Whether to include anthropogenic heat */
  includeAnthropogenicHeat: boolean;
  
  /** Grid resolution (meters) */
  gridResolution: number;
}

export interface SimulationInput {
  /** Configuration */
  config: SimulationConfig;
  
  /** Zone IDs to simulate (empty = all zones) */
  zoneIds: string[];
  
  /** Intervention parameters */
  interventions: InterventionInput;
}

// ============================================================================
// ZONE SIMULATION RESULTS
// ============================================================================

export interface ZoneThermalResult {
  /** Zone ID */
  zoneId: string;
  
  /** Zone name */
  zoneName: string;
  
  /** Baseline temperature before interventions (°C) */
  baselineTemperature: number;
  
  /** Simulated temperature after interventions (°C) */
  simulatedTemperature: number;
  
  /** Temperature reduction achieved (°C) */
  temperatureReduction: number;
  
  /** UHI intensity before (°C) */
  baselineUHI: number;
  
  /** UHI intensity after (°C) */
  simulatedUHI: number;
  
  /** UHI reduction achieved (°C) */
  uhiReduction: number;
  
  /** Thermal comfort index (1-10) */
  thermalComfortIndex: number;
  
  /** Thermal comfort improvement */
  comfortImprovement: number;
}

export interface ZoneInterventionBreakdown {
  /** Zone ID */
  zoneId: string;
  
  /** Temperature reduction from tree canopy (°C) */
  treeCanopyEffect: number;
  
  /** Temperature reduction from cool roofs (°C) */
  coolRoofEffect: number;
  
  /** Temperature reduction from green space (°C) */
  greenSpaceEffect: number;
  
  /** Temperature reduction from water features (°C) */
  waterFeatureEffect: number;
  
  /** Temperature reduction from cool pavement (°C) */
  coolPavementEffect: number;
  
  /** Synergy bonus from combined interventions (°C) */
  synergyEffect: number;
  
  /** Total effect (°C) */
  totalEffect: number;
}

// ============================================================================
// CITY-WIDE RESULTS
// ============================================================================

export interface CityWideThermalSummary {
  /** Average temperature before interventions (°C) */
  avgBaselineTemperature: number;
  
  /** Average temperature after interventions (°C) */
  avgSimulatedTemperature: number;
  
  /** Average temperature reduction (°C) */
  avgTemperatureReduction: number;
  
  /** Max temperature reduction in any zone (°C) */
  maxTemperatureReduction: number;
  
  /** Min temperature reduction in any zone (°C) */
  minTemperatureReduction: number;
  
  /** Average UHI intensity before (°C) */
  avgBaselineUHI: number;
  
  /** Average UHI intensity after (°C) */
  avgSimulatedUHI: number;
  
  /** Population-weighted temperature reduction (°C) */
  populationWeightedReduction: number;
  
  /** Hottest zone ID before interventions */
  hottestZoneBeforeId: string;
  
  /** Hottest zone ID after interventions */
  hottestZoneAfterId: string;
  
  /** Zones with >2°C reduction count */
  significantImpactZoneCount: number;
}

export interface CostBenefitSummary {
  /** Total implementation cost (₹) */
  totalCost: number;
  
  /** Cost per degree reduction (₹/°C) */
  costPerDegree: number;
  
  /** Annual maintenance cost (₹/year) */
  annualMaintenanceCost: number;
  
  /** Estimated annual energy savings (₹/year) */
  annualEnergySavings: number;
  
  /** Estimated health cost savings (₹/year) */
  healthCostSavings: number;
  
  /** Simple payback period (years) */
  paybackPeriod: number;
  
  /** CO2 sequestration (tons/year) */
  carbonSequestration: number;
}

export interface EnvironmentalImpactSummary {
  /** Total new tree canopy area (m²) */
  newTreeCanopyArea: number;
  
  /** Total cool roof area (m²) */
  coolRoofArea: number;
  
  /** Total green space area (m²) */
  greenSpaceArea: number;
  
  /** Air quality improvement index (0-10) */
  airQualityImprovement: number;
  
  /** Stormwater retention capacity (million liters) */
  stormwaterCapacity: number;
  
  /** Biodiversity improvement index (0-10) */
  biodiversityImprovement: number;
}

// ============================================================================
// HEATMAP DATA
// ============================================================================

export interface HeatmapCell {
  /** X coordinate (grid) */
  x: number;
  
  /** Y coordinate (grid) */
  y: number;
  
  /** Latitude */
  lat: number;
  
  /** Longitude */
  lng: number;
  
  /** Zone ID */
  zoneId: string;
  
  /** Baseline temperature (°C) */
  baselineTemp: number;
  
  /** Simulated temperature (°C) */
  simulatedTemp: number;
  
  /** Temperature change (°C, negative = cooling) */
  tempChange: number;
}

export interface HeatmapData {
  /** Grid dimensions */
  rows: number;
  cols: number;
  
  /** Cell size in meters */
  cellSize: number;
  
  /** Bounding box */
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  
  /** Grid cells (flattened for efficient transfer) */
  cells: HeatmapCell[];
  
  /** Temperature range */
  tempRange: {
    min: number;
    max: number;
    baselineMin: number;
    baselineMax: number;
  };
}

// ============================================================================
// COMPLETE SIMULATION RESULT
// ============================================================================

export interface SimulationResult extends Identifiable, Timestamped {
  /** Simulation configuration used */
  config: SimulationConfig;
  
  /** Input parameters */
  input: SimulationInput;
  
  /** City-wide summary */
  summary: CityWideThermalSummary;
  
  /** Per-zone thermal results */
  zoneResults: ZoneThermalResult[];
  
  /** Per-zone intervention breakdown */
  interventionBreakdown: ZoneInterventionBreakdown[];
  
  /** Cost-benefit analysis */
  costBenefit: CostBenefitSummary;
  
  /** Environmental impact */
  environmentalImpact: EnvironmentalImpactSummary;
  
  /** Heatmap visualization data */
  heatmap: HeatmapData;
  
  /** Computation time (ms) */
  computationTimeMs: number;
  
  /** Model version used */
  modelVersion: string;
}

// ============================================================================
// QUICK SIMULATION (Lightweight)
// ============================================================================

export interface QuickSimulationInput {
  /** Tree canopy % */
  treeCanopy: number;
  
  /** Cool roof % */
  coolRoof: number;
  
  /** Green space % */
  greenSpace: number;
}

export interface QuickSimulationResult {
  /** Average temperature reduction (°C) */
  avgTempReduction: number;
  
  /** UHI reduction (°C) */
  uhiReduction: number;
  
  /** Thermal comfort improvement (%) */
  comfortImprovement: number;
  
  /** Estimated cost (₹ crores) */
  estimatedCostCrores: number;
  
  /** Top 3 impacted zones */
  topImpactZones: Array<{
    name: string;
    reduction: number;
  }>;
  
  /** Heatmap data (simplified) */
  heatmapSummary: {
    cells: Array<{
      x: number;
      y: number;
      temp: number;
      change: number;
    }>;
    gridSize: number;
  };
}
