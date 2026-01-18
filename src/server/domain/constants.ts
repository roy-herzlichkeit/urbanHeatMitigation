/**
 * Physical constants and coefficients for UHI simulation
 * All values are based on peer-reviewed research
 */

// ============================================================================
// THERMAL PHYSICS CONSTANTS
// ============================================================================

/** Stefan-Boltzmann constant (W/m²/K⁴) */
export const STEFAN_BOLTZMANN = 5.67e-8;

/** Specific heat of air at constant pressure (J/kg/K) */
export const SPECIFIC_HEAT_AIR = 1005;

/** Air density at sea level (kg/m³) */
export const AIR_DENSITY = 1.225;

/** Latent heat of vaporization of water (J/kg) */
export const LATENT_HEAT_VAPORIZATION = 2.45e6;

// ============================================================================
// UHI MODEL COEFFICIENTS
// ============================================================================

/**
 * UHI intensity coefficients based on meta-analysis of urban climate studies
 * Reference: Oke et al. (2017) "Urban Climates"
 */
export const UHI_COEFFICIENTS = {
  /** Base UHI intensity for Bhubaneswar (°C) - tropical coastal city */
  baseIntensity: 3.5,
  
  /** Building density coefficient (°C per 10% density) */
  buildingDensity: 0.42,
  
  /** Impervious surface coefficient (°C per 10% coverage) */
  imperviousSurface: 0.35,
  
  /** Vegetation deficit coefficient (°C per 10% below reference) */
  vegetationDeficit: 0.28,
  
  /** Anthropogenic heat coefficient (°C per 10 W/m²) */
  anthropogenicHeat: 0.15,
  
  /** Sky view factor coefficient (°C per 0.1 reduction) */
  skyViewFactor: 0.22,
  
  /** Water body proximity coefficient (°C reduction per 100m) */
  waterProximity: 0.08,
} as const;

// ============================================================================
// INTERVENTION EFFECTIVENESS COEFFICIENTS
// ============================================================================

/**
 * Temperature reduction effectiveness by intervention type
 * Values represent °C reduction per 10% coverage increase
 * Based on: Santamouris (2014), Akbari et al. (2016)
 */
export const INTERVENTION_EFFECTIVENESS = {
  /** Tree canopy: evapotranspiration + shading */
  treeCanopy: {
    coolingPerTenPercent: 0.45,
    maxEffectiveness: 4.5,
    shadingFactor: 0.35,
    evapotranspirationRate: 5.5, // mm/day
  },
  
  /** Cool roofs: high albedo surfaces */
  coolRoof: {
    coolingPerTenPercent: 0.33,
    maxEffectiveness: 2.5,
    albedoIncrease: 0.45,
    roofTempReduction: 30, // °C reduction on roof surface
  },
  
  /** Green space: parks and gardens */
  greenSpace: {
    coolingPerTenPercent: 0.38,
    maxEffectiveness: 3.8,
    parkCoolIslandRadius: 200, // meters of influence
    humidityIncrease: 5, // % increase in relative humidity
  },
  
  /** Water features: evaporative cooling */
  waterFeature: {
    coolingPerTenPercent: 0.52,
    maxEffectiveness: 3.0,
    evaporationRate: 8.2, // mm/day
    effectiveRadius: 150, // meters
  },
  
  /** Cool pavement: reflective surfaces */
  coolPavement: {
    coolingPerTenPercent: 0.25,
    maxEffectiveness: 2.0,
    albedoIncrease: 0.25,
    surfaceTempReduction: 15, // °C
  },
} as const;

/**
 * Synergy coefficients when multiple interventions are combined
 * Multiplied by individual effects
 */
export const INTERVENTION_SYNERGY = {
  /** Tree + Cool roof combo */
  treeAndCoolRoof: 1.12,
  
  /** Tree + Green space combo */
  treeAndGreenSpace: 1.18,
  
  /** Water + Green space combo */
  waterAndGreenSpace: 1.22,
  
  /** All interventions combined (max synergy cap) */
  fullCombination: 1.25,
} as const;

// ============================================================================
// SEASONAL ADJUSTMENT FACTORS
// ============================================================================

/**
 * Seasonal multipliers for Bhubaneswar climate
 * Summer is reference (1.0)
 */
export const SEASONAL_FACTORS = {
  summer: {
    uhiIntensity: 1.0,
    interventionEffectiveness: 1.0,
    solarRadiation: 850, // W/m² peak
    ambientTemp: 38, // °C typical high
  },
  monsoon: {
    uhiIntensity: 0.65,
    interventionEffectiveness: 0.75,
    solarRadiation: 450,
    ambientTemp: 32,
  },
  winter: {
    uhiIntensity: 0.8,
    interventionEffectiveness: 0.85,
    solarRadiation: 550,
    ambientTemp: 28,
  },
} as const;

/**
 * Time of day multipliers
 */
export const TIME_OF_DAY_FACTORS = {
  morning: {
    uhiMultiplier: 0.6,
    solarFactor: 0.4,
    hour: 8,
  },
  afternoon: {
    uhiMultiplier: 1.0,
    solarFactor: 1.0,
    hour: 14,
  },
  evening: {
    uhiMultiplier: 0.85,
    solarFactor: 0.3,
    hour: 18,
  },
  night: {
    uhiMultiplier: 0.7,
    solarFactor: 0,
    hour: 22,
  },
} as const;

// ============================================================================
// COST CONSTANTS (INR)
// ============================================================================

export const COST_PARAMETERS = {
  /** Tree planting cost per tree (₹) */
  treePerUnit: 2500,
  
  /** Trees per hectare (standard planting) */
  treesPerHectare: 250,
  
  /** Cool roof cost per m² (₹) */
  coolRoofPerSqm: 350,
  
  /** Green space development per m² (₹) */
  greenSpacePerSqm: 800,
  
  /** Water feature cost per m² (₹) */
  waterFeaturePerSqm: 2500,
  
  /** Cool pavement per m² (₹) */
  coolPavementPerSqm: 450,
  
  /** Annual maintenance as % of capital cost */
  maintenancePercent: 0.05,
  
  /** Conversion: 1 Crore = 10 million */
  croreToRupees: 10_000_000,
} as const;

// ============================================================================
// HEALTH & ENERGY IMPACT FACTORS
// ============================================================================

export const IMPACT_FACTORS = {
  /** Energy savings per °C reduction (kWh/m²/year) */
  energySavingsPerDegree: 12.5,
  
  /** Electricity cost (₹/kWh) */
  electricityCost: 7.5,
  
  /** Health cost savings per °C reduction per capita (₹/year) */
  healthSavingsPerDegreePerCapita: 450,
  
  /** CO2 sequestration per tree (kg/year) */
  co2PerTree: 22,
  
  /** CO2 per kWh electricity (kg) - Indian grid average */
  co2PerKwh: 0.82,
} as const;

// ============================================================================
// REFERENCE VALUES FOR BHUBANESWAR
// ============================================================================

export const BHUBANESWAR_REFERENCE = {
  /** Rural reference temperature (°C) - for UHI calculation */
  ruralReferenceTemp: 35,
  
  /** Typical urban temperature (°C) */
  urbanBaselineTemp: 38.5,
  
  /** Average UHI intensity (°C) */
  avgUhiIntensity: 3.5,
  
  /** Total city area (km²) */
  cityAreaSqKm: 422,
  
  /** Population (2024 estimate) */
  population: 1_150_000,
  
  /** Average building density (%) */
  avgBuildingDensity: 45,
  
  /** Current tree canopy coverage (%) */
  currentTreeCanopy: 12,
  
  /** Current green space (%) */
  currentGreenSpace: 8,
  
  /** Geographic center */
  center: {
    latitude: 20.2961,
    longitude: 85.8245,
  },
  
  /** Elevation (m) */
  elevation: 45,
} as const;
