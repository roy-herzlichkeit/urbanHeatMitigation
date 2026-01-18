/**
 * Validation Schemas using Zod
 * Runtime type validation for all inputs
 */

import { z } from 'zod';

// ============================================================================
// BASIC SCHEMAS
// ============================================================================

export const percentageSchema = z.number().min(0).max(100);

export const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const seasonSchema = z.enum(['summer', 'monsoon', 'winter']);

export const timeOfDaySchema = z.enum(['morning', 'afternoon', 'evening', 'night']);

// ============================================================================
// INTERVENTION INPUT SCHEMAS
// ============================================================================

export const interventionSliderInputSchema = z.object({
  treeCanopyPercent: percentageSchema,
  coolRoofPercent: percentageSchema,
  greenSpacePercent: percentageSchema,
  waterFeaturePercent: percentageSchema.optional().default(0),
  coolPavementPercent: percentageSchema.optional().default(0),
});

export const interventionInputSchema = interventionSliderInputSchema.extend({
  zoneId: z.string().optional(),
  timelineYears: z.number().min(1).max(30).default(5),
});

// ============================================================================
// WEATHER SCHEMAS
// ============================================================================

export const weatherConditionsSchema = z.object({
  airTemperature: z.number().min(-50).max(60),
  relativeHumidity: percentageSchema,
  windSpeed: z.number().min(0).max(100),
  windDirection: z.number().min(0).max(360),
  solarRadiation: z.number().min(0).max(1500),
  cloudCover: z.number().min(0).max(1),
  precipitation: z.number().min(0),
});

// ============================================================================
// SIMULATION CONFIG SCHEMAS
// ============================================================================

export const simulationTimeContextSchema = z.object({
  season: seasonSchema,
  timeOfDay: timeOfDaySchema,
  month: z.number().min(1).max(12),
  hour: z.number().min(0).max(23),
});

export const simulationConfigSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(100),
  timeContext: simulationTimeContextSchema,
  weather: weatherConditionsSchema,
  includeAnthropogenicHeat: z.boolean().default(true),
  gridResolution: z.number().min(50).max(500).default(100),
});

export const simulationInputSchema = z.object({
  config: simulationConfigSchema,
  zoneIds: z.array(z.string()).default([]),
  interventions: interventionInputSchema,
});

// ============================================================================
// QUICK SIMULATION SCHEMAS
// ============================================================================

export const quickSimulationInputSchema = z.object({
  treeCanopy: percentageSchema,
  coolRoof: percentageSchema,
  greenSpace: percentageSchema,
});

// ============================================================================
// ZONE SCHEMAS
// ============================================================================

export const zoneIdSchema = z.string().min(1);

export const zoneIdsSchema = z.array(zoneIdSchema);

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export type InterventionSliderInput = z.infer<typeof interventionSliderInputSchema>;
export type InterventionInput = z.infer<typeof interventionInputSchema>;
export type SimulationInput = z.infer<typeof simulationInputSchema>;
export type QuickSimulationInput = z.infer<typeof quickSimulationInputSchema>;
export type WeatherConditions = z.infer<typeof weatherConditionsSchema>;
export type SimulationConfig = z.infer<typeof simulationConfigSchema>;

/**
 * Validate input and return typed result or throw
 */
export function validateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): T {
  return schema.parse(data);
}

/**
 * Safe validation that returns result object
 */
export function safeValidateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}
