/**
 * Thermal Physics Calculations
 * Pure functions implementing UHI physics formulas
 * 
 * All calculations are deterministic and explainable
 */

import {
  UHI_COEFFICIENTS,
  INTERVENTION_EFFECTIVENESS,
  INTERVENTION_SYNERGY,
  SEASONAL_FACTORS,
  TIME_OF_DAY_FACTORS,
  BHUBANESWAR_REFERENCE,
} from '../domain/constants';
import type { Zone, Season, TimeOfDay } from '../types';

// ============================================================================
// UHI INTENSITY CALCULATION
// ============================================================================

/**
 * Calculate base UHI intensity for a zone based on urban form
 * Uses empirical coefficients from urban climate research
 * 
 * Formula: UHI = base + (buildingDensity * coef) + (impervious * coef) - (vegetation * coef) + (anthropogenic * coef)
 */
export function calculateBaseUHI(zone: Zone): number {
  const { buildingDensity, imperviousSurface, skyViewFactor } = zone.builtForm;
  const { treeCanopyPercent, grassCoverPercent } = zone.vegetation;
  const { anthropogenicHeat } = zone.surface;
  
  // Reference vegetation level (20% combined coverage)
  const referenceVegetation = 20;
  const actualVegetation = treeCanopyPercent.value + grassCoverPercent.value;
  const vegetationDeficit = Math.max(0, referenceVegetation - actualVegetation);
  
  // Reference sky view factor (0.5)
  const referenceSVF = 0.5;
  const svfReduction = Math.max(0, referenceSVF - skyViewFactor);
  
  // Calculate UHI components
  const buildingEffect = (buildingDensity.value / 10) * UHI_COEFFICIENTS.buildingDensity;
  const imperviousEffect = (imperviousSurface.value / 10) * UHI_COEFFICIENTS.imperviousSurface;
  const vegetationEffect = (vegetationDeficit / 10) * UHI_COEFFICIENTS.vegetationDeficit;
  const anthropogenicEffect = (anthropogenicHeat / 10) * UHI_COEFFICIENTS.anthropogenicHeat;
  const svfEffect = (svfReduction / 0.1) * UHI_COEFFICIENTS.skyViewFactor;
  
  // Base UHI is sum of all effects
  const baseUHI = UHI_COEFFICIENTS.baseIntensity + 
    buildingEffect + 
    imperviousEffect + 
    vegetationEffect + 
    anthropogenicEffect +
    svfEffect;
  
  return Math.round(baseUHI * 100) / 100;
}

/**
 * Apply seasonal adjustment to UHI intensity
 */
export function applySeasonalFactor(uhi: number, season: Season): number {
  const factor = SEASONAL_FACTORS[season].uhiIntensity;
  return uhi * factor;
}

/**
 * Apply time-of-day adjustment to UHI intensity
 */
export function applyTimeOfDayFactor(uhi: number, timeOfDay: TimeOfDay): number {
  const factor = TIME_OF_DAY_FACTORS[timeOfDay].uhiMultiplier;
  return uhi * factor;
}

/**
 * Calculate surface temperature from UHI intensity
 */
export function calculateSurfaceTemperature(
  ruralTemp: number,
  uhiIntensity: number
): number {
  return ruralTemp + uhiIntensity;
}

// ============================================================================
// INTERVENTION EFFECTS CALCULATION
// ============================================================================

export interface InterventionEffects {
  treeCanopyEffect: number;
  coolRoofEffect: number;
  greenSpaceEffect: number;
  waterFeatureEffect: number;
  coolPavementEffect: number;
  synergyEffect: number;
  totalEffect: number;
}

/**
 * Calculate temperature reduction from tree canopy increase
 * Based on: Bowler et al. (2010), Shashua-Bar & Hoffman (2000)
 */
export function calculateTreeCanopyEffect(
  currentPercent: number,
  targetPercent: number,
  season: Season
): number {
  const increase = Math.max(0, targetPercent - currentPercent);
  const { coolingPerTenPercent, maxEffectiveness } = INTERVENTION_EFFECTIVENESS.treeCanopy;
  
  // Diminishing returns above 30%
  let effect = 0;
  let remaining = increase;
  
  // First 20% increase: full effectiveness
  const firstTier = Math.min(remaining, 20);
  effect += (firstTier / 10) * coolingPerTenPercent;
  remaining -= firstTier;
  
  // Next 10%: 75% effectiveness
  if (remaining > 0) {
    const secondTier = Math.min(remaining, 10);
    effect += (secondTier / 10) * coolingPerTenPercent * 0.75;
    remaining -= secondTier;
  }
  
  // Above 30%: 50% effectiveness
  if (remaining > 0) {
    effect += (remaining / 10) * coolingPerTenPercent * 0.5;
  }
  
  // Cap at maximum and apply seasonal factor
  effect = Math.min(effect, maxEffectiveness);
  effect *= SEASONAL_FACTORS[season].interventionEffectiveness;
  
  return Math.round(effect * 100) / 100;
}

/**
 * Calculate temperature reduction from cool roof implementation
 * Based on: Akbari et al. (2001), Santamouris (2014)
 */
export function calculateCoolRoofEffect(
  coveragePercent: number,
  buildingDensity: number,
  season: Season
): number {
  const { coolingPerTenPercent, maxEffectiveness } = INTERVENTION_EFFECTIVENESS.coolRoof;
  
  // Effectiveness scales with building density (more buildings = more roofs to treat)
  const densityFactor = buildingDensity / 50; // Normalized to 50% density
  
  // Calculate effect
  let effect = (coveragePercent / 10) * coolingPerTenPercent * densityFactor;
  
  // Cap at maximum and apply seasonal factor
  effect = Math.min(effect, maxEffectiveness);
  effect *= SEASONAL_FACTORS[season].interventionEffectiveness;
  
  return Math.round(effect * 100) / 100;
}

/**
 * Calculate temperature reduction from green space creation
 * Based on: Bowler et al. (2010), Park Cool Island effect
 */
export function calculateGreenSpaceEffect(
  currentPercent: number,
  targetPercent: number,
  season: Season
): number {
  const increase = Math.max(0, targetPercent - currentPercent);
  const { coolingPerTenPercent, maxEffectiveness } = INTERVENTION_EFFECTIVENESS.greenSpace;
  
  // Green space has high effectiveness up to 15%, then diminishing
  let effect = 0;
  let remaining = increase;
  
  // First 15%: full effectiveness with bonus for park cool island
  const firstTier = Math.min(remaining, 15);
  effect += (firstTier / 10) * coolingPerTenPercent * 1.1;
  remaining -= firstTier;
  
  // Above 15%: diminishing returns
  if (remaining > 0) {
    effect += (remaining / 10) * coolingPerTenPercent * 0.6;
  }
  
  // Cap and apply seasonal factor (less effective in dry season)
  effect = Math.min(effect, maxEffectiveness);
  effect *= SEASONAL_FACTORS[season].interventionEffectiveness;
  
  return Math.round(effect * 100) / 100;
}

/**
 * Calculate temperature reduction from water features
 * Based on: Steeneveld et al. (2014), evaporative cooling physics
 */
export function calculateWaterFeatureEffect(
  coveragePercent: number,
  relativeHumidity: number,
  season: Season
): number {
  const { coolingPerTenPercent, maxEffectiveness } = INTERVENTION_EFFECTIVENESS.waterFeature;
  
  // Water features are less effective in high humidity
  const humidityFactor = 1 - (relativeHumidity / 200); // 100% humidity = 0.5 factor
  
  // Calculate effect
  let effect = (coveragePercent / 10) * coolingPerTenPercent * humidityFactor;
  
  // Apply seasonal factor (monsoon reduces effectiveness due to humidity)
  effect *= SEASONAL_FACTORS[season].interventionEffectiveness;
  effect = Math.min(effect, maxEffectiveness);
  
  return Math.round(effect * 100) / 100;
}

/**
 * Calculate temperature reduction from cool pavement
 * Based on: Santamouris (2013), reflective surfaces research
 */
export function calculateCoolPavementEffect(
  coveragePercent: number,
  imperviousSurface: number,
  season: Season
): number {
  const { coolingPerTenPercent, maxEffectiveness } = INTERVENTION_EFFECTIVENESS.coolPavement;
  
  // More impervious surface = more potential for cool pavement
  const imperviousFactor = imperviousSurface / 60; // Normalized to 60%
  
  // Calculate effect
  let effect = (coveragePercent / 10) * coolingPerTenPercent * imperviousFactor;
  
  // Cap and apply seasonal factor
  effect = Math.min(effect, maxEffectiveness);
  effect *= SEASONAL_FACTORS[season].interventionEffectiveness;
  
  return Math.round(effect * 100) / 100;
}

/**
 * Calculate synergy bonus from combined interventions
 * Combined strategies work better together than sum of parts
 */
export function calculateSynergyEffect(effects: Omit<InterventionEffects, 'synergyEffect' | 'totalEffect'>): number {
  const activeInterventions = Object.values(effects).filter(e => e > 0).length;
  
  if (activeInterventions < 2) return 0;
  
  const baseTotal = Object.values(effects).reduce((sum, e) => sum + e, 0);
  
  // Determine synergy multiplier based on combination
  let synergyMultiplier = 1.0;
  
  if (effects.treeCanopyEffect > 0 && effects.coolRoofEffect > 0) {
    synergyMultiplier = Math.max(synergyMultiplier, INTERVENTION_SYNERGY.treeAndCoolRoof);
  }
  
  if (effects.treeCanopyEffect > 0 && effects.greenSpaceEffect > 0) {
    synergyMultiplier = Math.max(synergyMultiplier, INTERVENTION_SYNERGY.treeAndGreenSpace);
  }
  
  if (effects.waterFeatureEffect > 0 && effects.greenSpaceEffect > 0) {
    synergyMultiplier = Math.max(synergyMultiplier, INTERVENTION_SYNERGY.waterAndGreenSpace);
  }
  
  if (activeInterventions >= 4) {
    synergyMultiplier = INTERVENTION_SYNERGY.fullCombination;
  }
  
  // Synergy effect is the bonus above simple sum
  const synergy = baseTotal * (synergyMultiplier - 1);
  
  return Math.round(synergy * 100) / 100;
}

/**
 * Calculate all intervention effects for a zone
 */
export function calculateAllInterventionEffects(
  zone: Zone,
  inputs: {
    treeCanopyPercent: number;
    coolRoofPercent: number;
    greenSpacePercent: number;
    waterFeaturePercent: number;
    coolPavementPercent: number;
  },
  season: Season = 'summer',
  relativeHumidity: number = 60
): InterventionEffects {
  const currentTree = zone.vegetation.treeCanopyPercent.value;
  const currentGreen = zone.vegetation.grassCoverPercent.value;
  const buildingDensity = zone.builtForm.buildingDensity.value;
  const imperviousSurface = zone.builtForm.imperviousSurface.value;
  
  const treeCanopyEffect = calculateTreeCanopyEffect(currentTree, inputs.treeCanopyPercent, season);
  const coolRoofEffect = calculateCoolRoofEffect(inputs.coolRoofPercent, buildingDensity, season);
  const greenSpaceEffect = calculateGreenSpaceEffect(currentGreen, inputs.greenSpacePercent, season);
  const waterFeatureEffect = calculateWaterFeatureEffect(inputs.waterFeaturePercent, relativeHumidity, season);
  const coolPavementEffect = calculateCoolPavementEffect(inputs.coolPavementPercent, imperviousSurface, season);
  
  const baseEffects = {
    treeCanopyEffect,
    coolRoofEffect,
    greenSpaceEffect,
    waterFeatureEffect,
    coolPavementEffect,
  };
  
  const synergyEffect = calculateSynergyEffect(baseEffects);
  
  const totalEffect = 
    treeCanopyEffect + 
    coolRoofEffect + 
    greenSpaceEffect + 
    waterFeatureEffect + 
    coolPavementEffect +
    synergyEffect;
  
  return {
    ...baseEffects,
    synergyEffect,
    totalEffect: Math.round(totalEffect * 100) / 100,
  };
}

// ============================================================================
// THERMAL COMFORT CALCULATION
// ============================================================================

/**
 * Calculate thermal comfort index (1-10 scale)
 * Based on simplified thermal comfort model
 */
export function calculateThermalComfort(
  temperature: number,
  relativeHumidity: number = 60
): number {
  // Optimal temperature range: 22-26°C
  const optimalLow = 22;
  const optimalHigh = 26;
  
  let comfort = 10;
  
  if (temperature < optimalLow) {
    comfort -= (optimalLow - temperature) * 0.3;
  } else if (temperature > optimalHigh) {
    comfort -= (temperature - optimalHigh) * 0.5;
    
    // High humidity makes heat worse
    if (relativeHumidity > 60) {
      comfort -= (relativeHumidity - 60) * 0.03;
    }
  }
  
  // Clamp to 1-10 range
  return Math.max(1, Math.min(10, Math.round(comfort * 10) / 10));
}

/**
 * Calculate Heat Index (feels-like temperature)
 * Rothfusz regression equation
 */
export function calculateHeatIndex(temperature: number, relativeHumidity: number): number {
  // Convert to Fahrenheit for the formula
  const T = (temperature * 9/5) + 32;
  const R = relativeHumidity;
  
  // Simple approximation for HI < 80°F
  if (T < 80) {
    return temperature;
  }
  
  // Rothfusz regression
  let HI = -42.379 + 
    2.04901523 * T + 
    10.14333127 * R - 
    0.22475541 * T * R - 
    0.00683783 * T * T - 
    0.05481717 * R * R + 
    0.00122874 * T * T * R + 
    0.00085282 * T * R * R - 
    0.00000199 * T * T * R * R;
  
  // Adjustments
  if (R < 13 && T >= 80 && T <= 112) {
    HI -= ((13 - R) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  } else if (R > 85 && T >= 80 && T <= 87) {
    HI += ((R - 85) / 10) * ((87 - T) / 5);
  }
  
  // Convert back to Celsius
  return Math.round(((HI - 32) * 5/9) * 10) / 10;
}
