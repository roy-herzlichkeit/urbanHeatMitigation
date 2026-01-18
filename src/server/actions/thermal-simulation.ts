/**
 * Thermal Simulation Server Action
 * 
 * WHY SERVER ACTIONS INSTEAD OF REST API?
 * ========================================
 * 
 * 1. TYPE SAFETY: Server Actions provide end-to-end TypeScript type safety.
 *    The compiler verifies that client code passes correct types and handles
 *    the correct return types. REST APIs require manual type synchronization.
 * 
 * 2. COLOCATION: Actions live alongside components, making the codebase easier
 *    to navigate. No separate /api routes to maintain.
 * 
 * 3. AUTOMATIC SERIALIZATION: React handles serialization/deserialization of
 *    data automatically. No need to manually JSON.stringify/parse.
 * 
 * 4. PROGRESSIVE ENHANCEMENT: Server Actions work without JavaScript enabled,
 *    supporting form submissions natively.
 * 
 * 5. OPTIMISTIC UPDATES: Works seamlessly with React's useOptimistic hook
 *    for better perceived performance.
 * 
 * 6. CACHING: Built-in integration with Next.js caching and revalidation.
 * 
 * 7. EDGE COMPATIBLE: Server Actions can run on the edge, closer to users,
 *    reducing latency for global applications.
 * 
 * 8. NO CORS: No CORS configuration needed since actions are same-origin
 *    by definition.
 * 
 * 9. SMALLER BUNDLE: Client doesn't need fetch utilities or API wrappers.
 * 
 * 10. SECURITY: Actions automatically validate the origin and use React's
 *     security model. CSRF protection is built-in.
 */

'use server';

// This directive ensures this file only runs on the server
// Importing from 'server-only' would throw an error if accidentally imported client-side
// import 'server-only'; // Uncomment if you want strict enforcement

import {
  runThermalSimulation as executeSimulation,
  DEFAULT_MODEL_CONFIG,
} from '../simulation/thermal-engine';

import {
  getAssumptionSet,
  getCriticalAssumptions,
} from '../domain/assumptions';

import {
  validateSimulationInput as validateInputRobust,
  sanitizeInput,
  INPUT_CONSTRAINTS,
} from '../validation/input-validator';

import {
  CityMemoryGrid,
  generateCacheKey,
  type CacheStats,
  type CacheConfig,
} from '../cache/city-memory-grid';

import type {
  SimulationInput,
  SimulationOutput,
  ModelConfiguration,
  ValidationError,
} from '../types/simulation-core';

import type {
  ScientificAssumption,
  AssumptionSet,
} from '../domain/assumptions';

// ============================================================================
// CITY MEMORY GRID - SIMULATION CACHE
// ============================================================================

/**
 * The City Memory Grid caches simulation results for fast retrieval.
 * 
 * Configuration:
 * - maxEntries: 1000 simulations (covers typical slider ranges)
 * - TTL: 5 minutes (long enough for session, short enough for dev iteration)
 * - LRU eviction ensures frequently-used configs stay cached
 * 
 * In production, this can be swapped with Redis by implementing CacheProvider.
 */
const simulationCache = new CityMemoryGrid<SimulationOutput>({
  maxEntries: 1000,
  ttlMs: 5 * 60 * 1000, // 5 minutes
  enabled: true,
  name: 'ThermalSimulationCache',
});

// ============================================================================
// TYPES FOR ACTION RESULTS
// ============================================================================

/**
 * Successful simulation result
 */
interface SimulationSuccess {
  readonly success: true;
  readonly output: SimulationOutput;
  readonly assumptions: AssumptionSet;
  readonly warnings: ReadonlyArray<string>;
  /** Whether result came from cache */
  readonly cached: boolean;
}

/**
 * Failed simulation result
 */
interface SimulationFailure {
  readonly success: false;
  readonly errors: ReadonlyArray<ValidationError>;
  readonly code: ErrorCode;
  readonly message: string;
}

/**
 * Union type for action result
 */
export type SimulationActionResult = SimulationSuccess | SimulationFailure;

/**
 * Error codes for categorizing failures
 */
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'SIMULATION_ERROR'
  | 'CONFIGURATION_ERROR'
  | 'INTERNAL_ERROR';

// ============================================================================
// INPUT TYPES
// ============================================================================

/**
 * Input accepted by the server action
 * This allows partial model configuration overrides
 */
export interface RunSimulationInput {
  /** Core simulation parameters */
  readonly simulation: SimulationInput;
  /** Optional model configuration overrides */
  readonly configOverrides?: Partial<ModelConfiguration>;
  /** Whether to include full assumption documentation */
  readonly includeFullAssumptions?: boolean;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate warnings based on input values
 */
function generateWarnings(input: SimulationInput): ReadonlyArray<string> {
  const warnings: string[] = [];

  // Warn about high intervention levels
  if (input.treeCanopyIncreasePercent > 40) {
    warnings.push(
      'Tree canopy increase >40% may take 15-20 years to achieve. ' +
      'Consider phased implementation planning.'
    );
  }

  if (input.coolSurfaceIncreasePercent > 80) {
    warnings.push(
      'Cool surface coverage >80% is ambitious. Ensure budget and ' +
      'maintenance capacity are available.'
    );
  }

  // Warn about urban density constraints
  if (input.urbanDensityIndex > 0.8) {
    warnings.push(
      'High urban density (>0.8) limits intervention effectiveness. ' +
      'Consider vertical greening and building-integrated solutions.'
    );
  }

  // Warn about baseline overrides
  if (input.baselineOverrides?.baselineTemperature !== undefined) {
    if (input.baselineOverrides.baselineTemperature > 42) {
      warnings.push(
        'Baseline temperature >42°C indicates heat wave conditions. ' +
        'Model coefficients may underestimate actual UHI intensity.'
      );
    }
  }

  return warnings;
}

/**
 * Merge model configuration with defaults
 */
function mergeConfig(
  overrides?: Partial<ModelConfiguration>
): ModelConfiguration {
  if (!overrides) {
    return DEFAULT_MODEL_CONFIG;
  }

  return {
    treeCanopyCoolingCoefficient:
      overrides.treeCanopyCoolingCoefficient ??
      DEFAULT_MODEL_CONFIG.treeCanopyCoolingCoefficient,
    coolSurfaceCoefficient:
      overrides.coolSurfaceCoefficient ??
      DEFAULT_MODEL_CONFIG.coolSurfaceCoefficient,
    urbanDensityFactor:
      overrides.urbanDensityFactor ?? DEFAULT_MODEL_CONFIG.urbanDensityFactor,
    synergyMultiplier:
      overrides.synergyMultiplier ?? DEFAULT_MODEL_CONFIG.synergyMultiplier,
    uncertaintyParams: {
      baseUncertainty:
        overrides.uncertaintyParams?.baseUncertainty ??
        DEFAULT_MODEL_CONFIG.uncertaintyParams.baseUncertainty,
      scalingFactor:
        overrides.uncertaintyParams?.scalingFactor ??
        DEFAULT_MODEL_CONFIG.uncertaintyParams.scalingFactor,
      confidenceLevel:
        overrides.uncertaintyParams?.confidenceLevel ??
        DEFAULT_MODEL_CONFIG.uncertaintyParams.confidenceLevel,
    },
  };
}

// ============================================================================
// MAIN SERVER ACTION
// ============================================================================

/**
 * Run a thermal simulation with validated input
 * 
 * This is a Next.js Server Action that:
 * - Validates input on the server
 * - Executes the deterministic simulation engine
 * - Returns typed results with confidence intervals
 * - Includes all scientific assumptions
 * - Is safe for edge execution (no database, no external APIs)
 * 
 * @param input - Simulation parameters and optional configuration
 * @returns Typed result with output or validation errors
 * 
 * @example
 * ```tsx
 * // In a client component:
 * const result = await runThermalSimulation({
 *   simulation: {
 *     treeCanopyIncreasePercent: 25,
 *     coolSurfaceIncreasePercent: 30,
 *     urbanDensityIndex: 0.6,
 *   },
 * });
 * 
 * if (result.success) {
 *   console.log('Temperature change:', result.output.estimatedTemperatureDelta);
 * } else {
 *   console.error('Validation errors:', result.errors);
 * }
 * ```
 */
export async function runThermalSimulation(
  input: RunSimulationInput
): Promise<SimulationActionResult> {
  try {
    // =========================================================================
    // STEP 1: ROBUST INPUT VALIDATION
    // Uses lightweight explicit checks (no heavy libraries)
    // =========================================================================
    const validation = validateInputRobust(input.simulation);
    
    if (!validation.valid) {
      return {
        success: false,
        errors: validation.errors,
        code: 'VALIDATION_ERROR',
        message: `Input validation failed: ${validation.errors.length} error(s). Please check the error details.`,
      };
    }

    // =========================================================================
    // STEP 2: MERGE CONFIGURATION
    // =========================================================================
    const config = mergeConfig(input.configOverrides);

    // =========================================================================
    // STEP 3: CHECK CITY MEMORY GRID (CACHE)
    // Skip computation if we've seen this exact input before
    // =========================================================================
    const cacheKey = generateCacheKey(validation.input, config);
    const cachedOutput = simulationCache.get(cacheKey);

    if (cachedOutput) {
      // Cache hit! Return cached result immediately
      const warnings = generateWarnings(validation.input);
      const assumptions = getAssumptionSet();

      return {
        success: true,
        output: cachedOutput,
        assumptions,
        warnings,
        cached: true,
      };
    }

    // =========================================================================
    // STEP 4: EXECUTE SIMULATION (CACHE MISS)
    // Pure function, deterministic - same inputs always give same outputs
    // =========================================================================
    const output = executeSimulation(validation.input, config);

    // =========================================================================
    // STEP 5: STORE IN CITY MEMORY GRID
    // Cache for future requests with same parameters
    // =========================================================================
    simulationCache.set(cacheKey, output);

    // =========================================================================
    // STEP 6: GENERATE CONTEXTUAL WARNINGS
    // =========================================================================
    const warnings = generateWarnings(validation.input);

    // =========================================================================
    // STEP 7: GET ASSUMPTION DOCUMENTATION
    // =========================================================================
    const assumptions = getAssumptionSet();

    // =========================================================================
    // STEP 8: RETURN SUCCESSFUL RESULT
    // =========================================================================
    return {
      success: true,
      output,
      assumptions,
      warnings,
      cached: false,
    };
  } catch (error) {
    // Handle unexpected errors - prevent backend crash
    console.error('[runThermalSimulation] Unexpected error:', error);
    
    return {
      success: false,
      errors: [{
        field: 'simulation',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        receivedValue: input,
      }],
      code: 'INTERNAL_ERROR',
      message:
        error instanceof Error
          ? `Simulation engine error: ${error.message}`
          : 'An unexpected error occurred during simulation.',
    };
  }
}

// ============================================================================
// ADDITIONAL SERVER ACTIONS
// ============================================================================

/**
 * Get all scientific assumptions without running a simulation
 * Useful for documentation and educational UI
 */
export async function getSimulationAssumptions(): Promise<AssumptionSet> {
  return getAssumptionSet();
}

/**
 * Get only critical assumptions that users must understand
 */
export async function getCriticalSimulationAssumptions(): Promise<
  ReadonlyArray<ScientificAssumption>
> {
  return getCriticalAssumptions();
}

/**
 * Validate simulation input without running the simulation
 * Useful for real-time form validation
 * 
 * Uses lightweight explicit checks - no heavy schema libraries
 */
export async function validateSimulationInputAction(
  input: unknown
): Promise<
  | { valid: true; input: SimulationInput; sanitized?: SimulationInput }
  | { valid: false; errors: ReadonlyArray<ValidationError> }
> {
  const result = validateInputRobust(input);
  
  if (result.valid) {
    return { valid: true, input: result.input };
  }
  
  return { valid: false, errors: result.errors };
}

/**
 * Sanitize and clamp input values to valid ranges
 * Useful for slider inputs where you want automatic correction
 */
export async function sanitizeSimulationInput(
  input: Partial<SimulationInput>
): Promise<SimulationInput> {
  return sanitizeInput(input);
}

/**
 * Get validation constraints for UI display
 * Returns the min/max/description for each field
 */
export async function getInputConstraints(): Promise<typeof INPUT_CONSTRAINTS> {
  return INPUT_CONSTRAINTS;
}

/**
 * Get the default model configuration
 * Useful for displaying current coefficients to users
 */
export async function getModelConfiguration(): Promise<ModelConfiguration> {
  return DEFAULT_MODEL_CONFIG;
}

// ============================================================================
// CITY MEMORY GRID (CACHE) ACTIONS
// ============================================================================

/**
 * Get cache statistics for monitoring and debugging
 * Shows hit rate, size, and eviction counts
 */
export async function getCacheStats(): Promise<CacheStats> {
  return simulationCache.getStats();
}

/**
 * Clear the simulation cache
 * Useful for forcing fresh computations after model changes
 */
export async function clearSimulationCache(): Promise<{ cleared: true; previousSize: number }> {
  const stats = simulationCache.getStats();
  const previousSize = stats.size;
  simulationCache.clear();
  return { cleared: true, previousSize };
}

/**
 * Get cache configuration
 */
export async function getCacheConfiguration(): Promise<Readonly<CacheConfig>> {
  return simulationCache.getConfig();
}

// Note: Types are exported from ./types/simulation-core and ./domain/assumptions
// Do not re-export here to avoid conflicts with the main server index