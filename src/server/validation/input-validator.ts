/**
 * Robust Input Validation Module
 * 
 * Lightweight, explicit validation for simulation inputs.
 * No heavy libraries - just pure TypeScript functions.
 * 
 * Design Principles:
 * - Fast: No regex, no schema parsing overhead
 * - Explicit: Clear error messages for each field
 * - Safe: Prevents backend crashes from malformed input
 * - Informative: Provides suggestions for fixing errors
 */

import type { SimulationInput, ValidationError, ValidationResult } from '../types/simulation-core';

// ============================================================================
// VALIDATION CONSTRAINTS
// ============================================================================

/**
 * Input field constraints with human-readable descriptions
 */
export const INPUT_CONSTRAINTS = {
  treeCanopyIncreasePercent: {
    min: 0,
    max: 50,
    type: 'number' as const,
    required: true,
    description: 'Tree canopy increase (percentage points)',
    suggestion: 'Enter a value between 0 and 50. Values >50% are unrealistic for most urban areas.',
  },
  coolSurfaceIncreasePercent: {
    min: 0,
    max: 100,
    type: 'number' as const,
    required: true,
    description: 'Cool surface coverage increase (percentage points)',
    suggestion: 'Enter a value between 0 and 100. Consider starting with 20-40% for realistic targets.',
  },
  urbanDensityIndex: {
    min: 0,
    max: 1,
    type: 'number' as const,
    required: true,
    description: 'Urban density index (0 = rural, 1 = extreme density)',
    suggestion: 'Enter a value between 0 and 1. Typical urban cores are 0.5-0.8.',
  },
} as const;

/**
 * Baseline override constraints
 */
export const BASELINE_CONSTRAINTS = {
  baselineTemperature: {
    min: 10,
    max: 55,
    type: 'number' as const,
    required: false,
    description: 'Baseline ambient temperature in °C',
    suggestion: 'Enter temperature between 10°C and 55°C. Default is 35°C for tropical regions.',
  },
  currentTreeCanopy: {
    min: 0,
    max: 80,
    type: 'number' as const,
    required: false,
    description: 'Current tree canopy coverage percentage',
    suggestion: 'Enter a value between 0 and 80. Typical urban areas have 10-25%.',
  },
  currentCoolSurface: {
    min: 0,
    max: 100,
    type: 'number' as const,
    required: false,
    description: 'Current cool surface coverage percentage',
    suggestion: 'Enter a value between 0 and 100. Most cities start at 5-15%.',
  },
} as const;

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if a value is a valid number (not NaN, not Infinity)
 */
export function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Check if a value is a plain object
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Check if a value is within range (inclusive)
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * Check if a value is one of allowed values
 */
export function isOneOf<T>(value: unknown, allowed: readonly T[]): value is T {
  return allowed.includes(value as T);
}

// ============================================================================
// VALIDATION ERROR BUILDERS
// ============================================================================

/**
 * Create a validation error with all details
 */
function createError(
  field: string,
  message: string,
  receivedValue: unknown,
  expectedRange?: string,
  suggestion?: string
): ValidationError {
  return {
    field,
    message,
    receivedValue,
    expectedRange,
    suggestion,
  };
}

/**
 * Create error for missing required field
 */
function missingFieldError(field: string, description: string): ValidationError {
  return createError(
    field,
    `${description} is required`,
    undefined,
    undefined,
    `Please provide a value for ${field}`
  );
}

/**
 * Create error for wrong type
 */
function typeError(
  field: string,
  expectedType: string,
  receivedValue: unknown
): ValidationError {
  const receivedType = receivedValue === null ? 'null' : typeof receivedValue;
  return createError(
    field,
    `Expected ${expectedType}, received ${receivedType}`,
    receivedValue,
    undefined,
    `Ensure ${field} is a valid ${expectedType}`
  );
}

/**
 * Create error for out of range value
 */
function rangeError(
  field: string,
  min: number,
  max: number,
  receivedValue: number,
  suggestion?: string
): ValidationError {
  return createError(
    field,
    `Value ${receivedValue} is out of range`,
    receivedValue,
    `${min}-${max}`,
    suggestion ?? `Enter a value between ${min} and ${max}`
  );
}

/**
 * Create error for invalid enum value
 */
function enumError(
  field: string,
  allowedValues: readonly string[],
  receivedValue: unknown
): ValidationError {
  return createError(
    field,
    `Invalid value. Allowed: ${allowedValues.join(', ')}`,
    receivedValue,
    allowedValues.join(' | '),
    `Use one of: ${allowedValues.join(', ')}`
  );
}

// ============================================================================
// FIELD VALIDATORS
// ============================================================================

/**
 * Numeric constraint interface for validation
 */
interface NumericConstraint {
  readonly min: number;
  readonly max: number;
  readonly type: 'number';
  readonly required: boolean;
  readonly description: string;
  readonly suggestion: string;
}

/**
 * Validate a numeric field with constraints
 */
function validateNumericField(
  obj: Record<string, unknown>,
  field: string,
  constraint: NumericConstraint,
  errors: ValidationError[]
): number | undefined {
  const value = obj[field];

  // Check required
  if (value === undefined || value === null) {
    if (constraint.required) {
      errors.push(missingFieldError(field, constraint.description));
    }
    return undefined;
  }

  // Check type
  if (!isValidNumber(value)) {
    errors.push(typeError(field, 'number', value));
    return undefined;
  }

  // Check range
  if (!isInRange(value, constraint.min, constraint.max)) {
    errors.push(rangeError(field, constraint.min, constraint.max, value, constraint.suggestion));
    return undefined;
  }

  return value;
}

/**
 * Validate season field
 */
function validateSeason(
  obj: Record<string, unknown>,
  errors: ValidationError[]
): 'summer' | 'monsoon' | 'winter' | undefined {
  const value = obj['season'];
  
  if (value === undefined || value === null) {
    return undefined; // Optional field
  }

  const allowed = ['summer', 'monsoon', 'winter'] as const;
  if (!isOneOf(value, allowed)) {
    errors.push(enumError('season', allowed, value));
    return undefined;
  }

  return value;
}

/**
 * Validate time of day field
 */
function validateTimeOfDay(
  obj: Record<string, unknown>,
  errors: ValidationError[]
): 'morning' | 'afternoon' | 'evening' | 'night' | undefined {
  const value = obj['timeOfDay'];
  
  if (value === undefined || value === null) {
    return undefined; // Optional field
  }

  const allowed = ['morning', 'afternoon', 'evening', 'night'] as const;
  if (!isOneOf(value, allowed)) {
    errors.push(enumError('timeOfDay', allowed, value));
    return undefined;
  }

  return value;
}

// ============================================================================
// MAIN VALIDATION FUNCTION
// ============================================================================

/**
 * Validate simulation input with detailed error messages
 * 
 * This is a pure function with no side effects.
 * It performs all validation inline without external libraries.
 * 
 * @param input - Raw input to validate
 * @returns Validation result with either validated input or errors
 */
export function validateSimulationInput(input: unknown): ValidationResult {
  const errors: ValidationError[] = [];

  // === STEP 1: Check if input is an object ===
  if (!isPlainObject(input)) {
    return {
      valid: false,
      errors: [createError(
        'input',
        'Input must be a non-null object',
        input,
        undefined,
        'Provide an object with treeCanopyIncreasePercent, coolSurfaceIncreasePercent, and urbanDensityIndex'
      )],
    };
  }

  // === STEP 2: Validate required fields ===
  const treeCanopy = validateNumericField(
    input,
    'treeCanopyIncreasePercent',
    INPUT_CONSTRAINTS.treeCanopyIncreasePercent,
    errors
  );

  const coolSurface = validateNumericField(
    input,
    'coolSurfaceIncreasePercent',
    INPUT_CONSTRAINTS.coolSurfaceIncreasePercent,
    errors
  );

  const urbanDensity = validateNumericField(
    input,
    'urbanDensityIndex',
    INPUT_CONSTRAINTS.urbanDensityIndex,
    errors
  );

  // === STEP 3: Validate optional baseline overrides ===
  let baselineOverrides: SimulationInput['baselineOverrides'] = undefined;

  if (input['baselineOverrides'] !== undefined && input['baselineOverrides'] !== null) {
    if (!isPlainObject(input['baselineOverrides'])) {
      errors.push(createError(
        'baselineOverrides',
        'baselineOverrides must be an object',
        input['baselineOverrides'],
        undefined,
        'Provide an object with optional baselineTemperature, season, timeOfDay fields'
      ));
    } else {
      const baseline = input['baselineOverrides'];
      const baselineErrors: ValidationError[] = [];

      const baselineTemp = baseline['baselineTemperature'] !== undefined
        ? validateNumericField(
            baseline,
            'baselineTemperature',
            BASELINE_CONSTRAINTS.baselineTemperature,
            baselineErrors
          )
        : undefined;

      const currentCanopy = baseline['currentTreeCanopy'] !== undefined
        ? validateNumericField(
            baseline,
            'currentTreeCanopy',
            BASELINE_CONSTRAINTS.currentTreeCanopy,
            baselineErrors
          )
        : undefined;

      const currentCool = baseline['currentCoolSurface'] !== undefined
        ? validateNumericField(
            baseline,
            'currentCoolSurface',
            BASELINE_CONSTRAINTS.currentCoolSurface,
            baselineErrors
          )
        : undefined;

      const season = validateSeason(baseline, baselineErrors);
      const timeOfDay = validateTimeOfDay(baseline, baselineErrors);

      // Add baseline errors with proper field paths
      for (const err of baselineErrors) {
        errors.push({
          ...err,
          field: `baselineOverrides.${err.field}`,
        });
      }

      // Only create baselineOverrides if no baseline errors
      if (baselineErrors.length === 0) {
        baselineOverrides = {
          baselineTemperature: baselineTemp,
          currentTreeCanopy: currentCanopy,
          currentCoolSurface: currentCool,
          season,
          timeOfDay,
        };
      }
    }
  }

  // === STEP 4: Return result ===
  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // All required fields validated successfully
  const validatedInput: SimulationInput = {
    treeCanopyIncreasePercent: treeCanopy!,
    coolSurfaceIncreasePercent: coolSurface!,
    urbanDensityIndex: urbanDensity!,
    baselineOverrides,
  };

  return {
    valid: true,
    input: validatedInput,
  };
}

// ============================================================================
// QUICK VALIDATION HELPERS
// ============================================================================

/**
 * Quick check if input is potentially valid (for UI feedback)
 * Does not provide detailed errors, just a boolean
 */
export function isValidSimulationInput(input: unknown): input is SimulationInput {
  if (!isPlainObject(input)) return false;

  const { treeCanopyIncreasePercent, coolSurfaceIncreasePercent, urbanDensityIndex } = input;

  return (
    isValidNumber(treeCanopyIncreasePercent) &&
    isInRange(treeCanopyIncreasePercent, 0, 50) &&
    isValidNumber(coolSurfaceIncreasePercent) &&
    isInRange(coolSurfaceIncreasePercent, 0, 100) &&
    isValidNumber(urbanDensityIndex) &&
    isInRange(urbanDensityIndex, 0, 1)
  );
}

/**
 * Sanitize input by clamping values to valid ranges
 * Useful for sliders where you want to prevent invalid states
 */
export function sanitizeInput(input: Partial<SimulationInput>): SimulationInput {
  const clamp = (value: number | undefined, min: number, max: number, defaultValue: number): number => {
    if (!isValidNumber(value)) return defaultValue;
    return Math.min(max, Math.max(min, value));
  };

  return {
    treeCanopyIncreasePercent: clamp(input.treeCanopyIncreasePercent, 0, 50, 0),
    coolSurfaceIncreasePercent: clamp(input.coolSurfaceIncreasePercent, 0, 100, 0),
    urbanDensityIndex: clamp(input.urbanDensityIndex, 0, 1, 0.5),
    baselineOverrides: input.baselineOverrides,
  };
}

/**
 * Get validation summary for a field
 * Returns null if field is valid, otherwise returns first error message
 */
export function getFieldError(
  input: unknown,
  field: keyof typeof INPUT_CONSTRAINTS
): string | null {
  if (!isPlainObject(input)) return 'Invalid input';
  
  const value = input[field];
  const constraint = INPUT_CONSTRAINTS[field];

  if (value === undefined || value === null) {
    return constraint.required ? `${constraint.description} is required` : null;
  }

  if (!isValidNumber(value)) {
    return `${constraint.description} must be a number`;
  }

  if (!isInRange(value, constraint.min, constraint.max)) {
    return `${constraint.description} must be between ${constraint.min} and ${constraint.max}`;
  }

  return null;
}
