/**
 * Intervention type definitions
 * Represents mitigation strategies and their effects
 */

import type { Identifiable, Named, Percentage, Area } from './common';

// ============================================================================
// INTERVENTION CATEGORIES
// ============================================================================

export type InterventionCategory = 
  | 'vegetation'      // Trees, green roofs, parks
  | 'surface'         // Cool roofs, cool pavements
  | 'water'           // Water bodies, fountains, misting
  | 'urban_design'    // Building orientation, ventilation corridors
  | 'energy'          // Waste heat reduction, AC efficiency
  | 'behavioral';     // Usage patterns, timing strategies

export type InterventionType =
  // Vegetation interventions
  | 'tree_planting'
  | 'green_roof'
  | 'green_wall'
  | 'park_creation'
  | 'street_trees'
  
  // Surface interventions
  | 'cool_roof'
  | 'cool_pavement'
  | 'permeable_pavement'
  | 'reflective_coating'
  
  // Water interventions
  | 'water_body'
  | 'fountain'
  | 'misting_system'
  | 'rainwater_harvesting'
  
  // Urban design
  | 'ventilation_corridor'
  | 'shade_structure'
  | 'building_setback';

// ============================================================================
// INTERVENTION EFFECTIVENESS PARAMETERS
// ============================================================================

/**
 * Physical parameters that define intervention effectiveness
 * All values are based on peer-reviewed urban climate research
 */
export interface InterventionEffectivenessParams {
  /** Direct temperature reduction potential (°C) at 100% coverage */
  maxTemperatureReduction: number;
  
  /** Albedo change (delta, can be negative for some interventions) */
  albedoChange: number;
  
  /** Evapotranspiration rate change (mm/day) */
  evapotranspirationChange: number;
  
  /** Shading factor (0-1) */
  shadingFactor: number;
  
  /** Thermal mass change (J/m²/K) */
  thermalMassChange: number;
  
  /** Wind speed modification factor (multiplier) */
  windModificationFactor: number;
  
  /** Years to reach full effectiveness */
  maturationYears: number;
  
  /** Effectiveness degradation rate per year (%) */
  degradationRate: number;
}

// ============================================================================
// COST & IMPLEMENTATION
// ============================================================================

export interface ImplementationCost {
  /** Capital cost per unit area (₹/m²) */
  capitalCostPerSqm: number;
  
  /** Annual maintenance cost per unit area (₹/m²/year) */
  maintenanceCostPerSqm: number;
  
  /** Implementation time (months) */
  implementationMonths: number;
  
  /** Expected lifespan (years) */
  lifespanYears: number;
}

export interface CoBenefits {
  /** Air quality improvement index (0-10) */
  airQualityImprovement: number;
  
  /** Stormwater management capacity (liters/m²) */
  stormwaterCapacity: number;
  
  /** Carbon sequestration (kg CO2/m²/year) */
  carbonSequestration: number;
  
  /** Biodiversity support index (0-10) */
  biodiversityIndex: number;
  
  /** Social/aesthetic value index (0-10) */
  socialValue: number;
  
  /** Energy savings potential (kWh/m²/year) */
  energySavings: number;
}

// ============================================================================
// INTERVENTION DEFINITION
// ============================================================================

export interface InterventionDefinition extends Identifiable, Named {
  /** Intervention type identifier */
  type: InterventionType;
  
  /** Category grouping */
  category: InterventionCategory;
  
  /** Physical effectiveness parameters */
  effectiveness: InterventionEffectivenessParams;
  
  /** Cost parameters */
  cost: ImplementationCost;
  
  /** Co-benefits */
  coBenefits: CoBenefits;
  
  /** Suitable Local Climate Zones */
  suitableLCZs: string[];
  
  /** Minimum coverage for effectiveness (%) */
  minCoverage: number;
  
  /** Maximum practical coverage (%) */
  maxCoverage: number;
  
  /** Whether intervention is scalable */
  isScalable: boolean;
}

// ============================================================================
// APPLIED INTERVENTION
// ============================================================================

export interface AppliedIntervention {
  /** Reference to intervention definition */
  interventionId: string;
  
  /** Intervention type (denormalized for convenience) */
  type: InterventionType;
  
  /** Target zone ID */
  zoneId: string;
  
  /** Coverage percentage in the zone */
  coverage: Percentage;
  
  /** Implementation year */
  implementationYear: number;
  
  /** Current maturity (0-1, based on years since implementation) */
  maturityFactor: number;
}

// ============================================================================
// INTERVENTION SCENARIO
// ============================================================================

export interface InterventionScenario extends Identifiable, Named {
  /** List of applied interventions */
  interventions: AppliedIntervention[];
  
  /** Target year for full implementation */
  targetYear: number;
  
  /** Total budget (₹) */
  totalBudget: number;
  
  /** Budget spent (₹) */
  budgetSpent: number;
  
  /** Priority zones */
  priorityZoneIds: string[];
}

// ============================================================================
// SLIDER INPUT (FROM FRONTEND)
// ============================================================================

export interface InterventionSliderInput {
  /** Tree canopy coverage target (0-100%) */
  treeCanopyPercent: number;
  
  /** Cool roof coverage target (0-100%) */
  coolRoofPercent: number;
  
  /** Green space coverage target (0-100%) */
  greenSpacePercent: number;
  
  /** Water feature coverage target (0-100%) */
  waterFeaturePercent: number;
  
  /** Cool pavement coverage target (0-100%) */
  coolPavementPercent: number;
}

export interface InterventionInput extends InterventionSliderInput {
  /** Target zone ID (optional, applies to all if not specified) */
  zoneId?: string;
  
  /** Implementation timeline (years) */
  timelineYears: number;
}
