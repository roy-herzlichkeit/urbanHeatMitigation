/**
 * Core Simulation Types
 * Strict TypeScript interfaces for the thermal simulation engine
 * 
 * These types are designed to be reusable across server and client.
 * No 'any' types are used anywhere.
 */

// ============================================================================
// CONFIDENCE & UNCERTAINTY
// ============================================================================

/**
 * Represents a confidence interval for a predicted value
 */
export interface ConfidenceBand {
  /** Lower bound of the confidence interval */
  readonly lower: number;
  /** Central/expected value */
  readonly central: number;
  /** Upper bound of the confidence interval */
  readonly upper: number;
  /** Confidence level as a percentage (e.g., 95 for 95% CI) */
  readonly confidenceLevel: number;
}

/**
 * Uncertainty source with its contribution to overall uncertainty
 */
export interface UncertaintySource {
  /** Name of the uncertainty source */
  readonly name: string;
  /** Description of why this creates uncertainty */
  readonly description: string;
  /** Contribution to variance (0-1 scale) */
  readonly varianceContribution: number;
}

// ============================================================================
// ASSUMPTIONS
// ============================================================================

/**
 * A documented assumption used in the simulation
 */
export interface Assumption {
  /** Unique identifier for the assumption */
  readonly id: string;
  /** Category of assumption */
  readonly category: AssumptionCategory;
  /** Human-readable description */
  readonly description: string;
  /** The assumed value or condition */
  readonly value: string | number | boolean;
  /** Scientific basis or citation */
  readonly basis: string;
  /** Sensitivity: how much does changing this affect results? */
  readonly sensitivity: 'low' | 'medium' | 'high';
}

/**
 * Categories of assumptions
 */
export type AssumptionCategory =
  | 'climate'
  | 'urban_morphology'
  | 'vegetation'
  | 'surface_properties'
  | 'meteorological'
  | 'temporal'
  | 'model_parameters';

/**
 * Complete set of assumptions for a simulation
 */
export interface AssumptionSet {
  /** All assumptions used in the simulation */
  readonly assumptions: ReadonlyArray<Assumption>;
  /** When assumptions were last validated */
  readonly validatedAt: string;
  /** Model version these assumptions apply to */
  readonly modelVersion: string;
}

// ============================================================================
// SIMULATION INPUT
// ============================================================================

/**
 * Core simulation input parameters
 * All values are validated percentages (0-100) or indices (0-1)
 */
export interface SimulationInput {
  /**
   * Increase in tree canopy coverage (percentage points)
   * Range: 0-50%
   * Example: 10 means increasing canopy from baseline by 10 percentage points
   */
  readonly treeCanopyIncreasePercent: number;

  /**
   * Increase in cool/reflective surface coverage (percentage points)
   * Includes cool roofs, cool pavements, and reflective coatings
   * Range: 0-100%
   */
  readonly coolSurfaceIncreasePercent: number;

  /**
   * Urban density index representing building coverage and height
   * Range: 0-1 (0 = rural, 1 = extremely dense urban core)
   * Based on Local Climate Zone classification
   */
  readonly urbanDensityIndex: number;

  /**
   * Optional: Override default baseline conditions
   */
  readonly baselineOverrides?: BaselineOverrides;
}

/**
 * Optional overrides for baseline simulation conditions
 */
export interface BaselineOverrides {
  /** Baseline air temperature in °C (default: 35°C for tropical) */
  readonly baselineTemperature?: number;
  /** Current tree canopy coverage percentage (default: 15%) */
  readonly currentTreeCanopy?: number;
  /** Current cool surface coverage percentage (default: 5%) */
  readonly currentCoolSurface?: number;
  /** Season affecting simulation (default: 'summer') */
  readonly season?: SeasonType;
  /** Time of day affecting solar radiation (default: 'afternoon') */
  readonly timeOfDay?: TimeOfDayType;
}

export type SeasonType = 'summer' | 'monsoon' | 'winter';
export type TimeOfDayType = 'morning' | 'afternoon' | 'evening' | 'night';

// ============================================================================
// SIMULATION OUTPUT
// ============================================================================

/**
 * Complete simulation output with all results and metadata
 */
export interface SimulationOutput {
  /**
   * Primary result: estimated temperature change in °C
   * Negative values indicate cooling effect
   */
  readonly estimatedTemperatureDelta: number;

  /**
   * Confidence range for the temperature estimate
   */
  readonly confidenceRange: ConfidenceBand;

  /**
   * All assumptions used in this simulation
   */
  readonly assumptions: ReadonlyArray<Assumption>;

  /**
   * Breakdown of temperature effects by intervention type
   */
  readonly effectBreakdown: EffectBreakdown;

  /**
   * Uncertainty analysis
   */
  readonly uncertainty: UncertaintyAnalysis;

  /**
   * Metadata about the simulation run
   */
  readonly metadata: SimulationMetadata;
}

/**
 * Breakdown of cooling effects by source
 */
export interface EffectBreakdown {
  /** Cooling from tree canopy increase (°C) */
  readonly treeCanopyEffect: number;
  /** Cooling from cool surface increase (°C) */
  readonly coolSurfaceEffect: number;
  /** Effect of urban density on UHI (°C) */
  readonly urbanDensityEffect: number;
  /** Synergy bonus/penalty from combined interventions (°C) */
  readonly synergyEffect: number;
  /** Sum of all effects (should equal estimatedTemperatureDelta) */
  readonly totalEffect: number;
}

/**
 * Uncertainty analysis for the simulation
 */
export interface UncertaintyAnalysis {
  /** Total uncertainty as standard deviation (°C) */
  readonly totalUncertainty: number;
  /** Sources of uncertainty */
  readonly sources: ReadonlyArray<UncertaintySource>;
  /** Model reliability score (0-1) */
  readonly reliabilityScore: number;
}

/**
 * Metadata about the simulation execution
 */
export interface SimulationMetadata {
  /** Unique simulation ID */
  readonly simulationId: string;
  /** Timestamp of simulation */
  readonly timestamp: string;
  /** Model version used */
  readonly modelVersion: string;
  /** Computation time in milliseconds */
  readonly computationTimeMs: number;
  /** Input parameters (for reproducibility) */
  readonly inputSnapshot: SimulationInput;
}

// ============================================================================
// MODEL CONFIGURATION
// ============================================================================

/**
 * Configurable model parameters with documentation
 * All constants are derived from peer-reviewed research
 */
export interface ModelConfiguration {
  /**
   * Tree canopy cooling coefficient
   * Source: Oke et al. (2017) "Urban Climates"
   * Units: °C reduction per 10% canopy increase
   */
  readonly treeCanopyCoolingCoefficient: number;

  /**
   * Cool surface albedo effect coefficient
   * Source: Santamouris (2014) "Cooling the cities"
   * Units: °C reduction per 10% cool surface increase
   */
  readonly coolSurfaceCoefficient: number;

  /**
   * Urban density UHI amplification factor
   * Source: Stewart & Oke (2012) "Local Climate Zones"
   * Units: °C increase per 0.1 density index increase
   */
  readonly urbanDensityFactor: number;

  /**
   * Synergy multiplier for combined interventions
   * Combined effects can be greater than sum of parts
   * Range: 1.0-1.3 (1.0 = no synergy, 1.3 = 30% bonus)
   */
  readonly synergyMultiplier: number;

  /**
   * Model uncertainty parameters
   */
  readonly uncertaintyParams: UncertaintyParameters;
}

/**
 * Parameters controlling uncertainty calculations
 */
export interface UncertaintyParameters {
  /** Base uncertainty standard deviation (°C) */
  readonly baseUncertainty: number;
  /** Uncertainty scaling with intervention magnitude */
  readonly scalingFactor: number;
  /** Confidence level for intervals (e.g., 0.95) */
  readonly confidenceLevel: number;
}

// ============================================================================
// VALIDATION TYPES
// ============================================================================

/**
 * Result of input validation
 */
export type ValidationResult =
  | { readonly valid: true; readonly input: SimulationInput }
  | { readonly valid: false; readonly errors: ReadonlyArray<ValidationError> };

/**
 * A validation error with detailed information
 */
export interface ValidationError {
  /** The field that failed validation */
  readonly field: keyof SimulationInput | string;
  /** Human-readable error message */
  readonly message: string;
  /** The actual value that was received */
  readonly receivedValue: unknown;
  /** Expected range for numeric fields (e.g., "0-50") */
  readonly expectedRange?: string;
  /** Helpful suggestion for fixing the error */
  readonly suggestion?: string;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard to check if a value is a valid SimulationInput
 */
export function isSimulationInput(value: unknown): value is SimulationInput {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['treeCanopyIncreasePercent'] === 'number' &&
    typeof obj['coolSurfaceIncreasePercent'] === 'number' &&
    typeof obj['urbanDensityIndex'] === 'number'
  );
}

/**
 * Type guard to check if a value is a valid ConfidenceBand
 */
export function isConfidenceBand(value: unknown): value is ConfidenceBand {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['lower'] === 'number' &&
    typeof obj['central'] === 'number' &&
    typeof obj['upper'] === 'number' &&
    typeof obj['confidenceLevel'] === 'number'
  );
}
