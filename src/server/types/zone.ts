/**
 * Zone type definitions
 * Represents urban zones within the city
 */

import type { 
  Identifiable, 
  Named, 
  Timestamped, 
  Coordinates, 
  BoundingBox,
  Area,
  Percentage 
} from './common';

// ============================================================================
// ZONE CLASSIFICATION
// ============================================================================

/**
 * Local Climate Zone (LCZ) classification
 * Based on Stewart & Oke (2012) standard classification
 */
export type LocalClimateZone = 
  | 'LCZ1'  // Compact high-rise
  | 'LCZ2'  // Compact mid-rise
  | 'LCZ3'  // Compact low-rise
  | 'LCZ4'  // Open high-rise
  | 'LCZ5'  // Open mid-rise
  | 'LCZ6'  // Open low-rise
  | 'LCZ7'  // Lightweight low-rise
  | 'LCZ8'  // Large low-rise (industrial)
  | 'LCZ9'  // Sparsely built
  | 'LCZ10' // Heavy industry
  | 'LCZA'  // Dense trees
  | 'LCZB'  // Scattered trees
  | 'LCZC'  // Bush/scrub
  | 'LCZD'  // Low plants
  | 'LCZE'  // Bare rock/paved
  | 'LCZF'  // Bare soil/sand
  | 'LCZG'; // Water

export type LandUseType = 
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'institutional'
  | 'recreational'
  | 'transportation'
  | 'water_body'
  | 'green_space'
  | 'mixed_use';

// ============================================================================
// SURFACE CHARACTERISTICS
// ============================================================================

export interface SurfaceCharacteristics {
  /** Surface albedo (0-1), higher = more reflective */
  albedo: number;
  
  /** Thermal admittance (J/m²/K/s^0.5) - heat storage capacity */
  thermalAdmittance: number;
  
  /** Surface roughness length (meters) - affects wind flow */
  roughnessLength: number;
  
  /** Anthropogenic heat flux (W/m²) - human-generated heat */
  anthropogenicHeat: number;
}

export interface VegetationMetrics {
  /** Tree canopy coverage (0-100%) */
  treeCanopyPercent: Percentage;
  
  /** Grass/shrub coverage (0-100%) */
  grassCoverPercent: Percentage;
  
  /** Leaf Area Index - total leaf area per ground area */
  leafAreaIndex: number;
  
  /** Average tree height (meters) */
  avgTreeHeight: number;
}

export interface BuiltFormMetrics {
  /** Building coverage ratio (0-100%) */
  buildingDensity: Percentage;
  
  /** Average building height (meters) */
  avgBuildingHeight: number;
  
  /** Impervious surface percentage (0-100%) */
  imperviousSurface: Percentage;
  
  /** Sky View Factor (0-1) - visible sky from ground */
  skyViewFactor: number;
  
  /** Height to width ratio of street canyons */
  streetCanopyRatio: number;
}

// ============================================================================
// ZONE ENTITY
// ============================================================================

export interface ZoneBaselineMetrics {
  /** Baseline surface temperature (°C) */
  baselineTemperature: number;
  
  /** Reference rural temperature (°C) */
  ruralReferenceTemperature: number;
  
  /** Current UHI intensity (°C above rural) */
  uhiIntensity: number;
  
  /** Thermal comfort index (1-10, 10 = most comfortable) */
  thermalComfortIndex: number;
}

export interface Zone extends Identifiable, Named, Timestamped {
  /** Zone code (e.g., "BHU-01") */
  code: string;
  
  /** Geographic bounds */
  bounds: BoundingBox;
  
  /** Center point */
  centroid: Coordinates;
  
  /** Total area */
  area: Area;
  
  /** Population count */
  population: number;
  
  /** Population density (people/km²) */
  populationDensity: number;
  
  /** Local Climate Zone classification */
  lcz: LocalClimateZone;
  
  /** Primary land use */
  landUse: LandUseType;
  
  /** Surface properties */
  surface: SurfaceCharacteristics;
  
  /** Vegetation metrics */
  vegetation: VegetationMetrics;
  
  /** Built environment metrics */
  builtForm: BuiltFormMetrics;
  
  /** Baseline thermal metrics */
  baseline: ZoneBaselineMetrics;
}

// ============================================================================
// ZONE DTOs
// ============================================================================

export interface ZoneSummary extends Identifiable, Named {
  code: string;
  lcz: LocalClimateZone;
  landUse: LandUseType;
  area: Area;
  population: number;
  uhiIntensity: number;
}

export interface CreateZoneInput extends Named {
  code: string;
  bounds: BoundingBox;
  lcz: LocalClimateZone;
  landUse: LandUseType;
  population: number;
  surface: SurfaceCharacteristics;
  vegetation: VegetationMetrics;
  builtForm: BuiltFormMetrics;
}

export interface UpdateZoneInput {
  name?: string;
  description?: string;
  population?: number;
  vegetation?: Partial<VegetationMetrics>;
  builtForm?: Partial<BuiltFormMetrics>;
  surface?: Partial<SurfaceCharacteristics>;
}

// ============================================================================
// ZONE GRID (For Heatmap)
// ============================================================================

export interface ZoneGridCell {
  x: number;
  y: number;
  zoneId: string;
  temperature: number;
  uhiIntensity: number;
}

export interface ZoneGrid {
  rows: number;
  cols: number;
  cellSize: number; // meters
  cells: ZoneGridCell[][];
}
