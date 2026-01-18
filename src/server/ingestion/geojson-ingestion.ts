/**
 * GeoJSON Heat Data Ingestion Module
 * 
 * The City's Thermal Sensor Feed
 * 
 * This module parses, validates, and normalizes GeoJSON data containing
 * urban heat information. It acts as the interface between raw geospatial
 * data (from satellites, sensors, or models) and the application's data model.
 * 
 * Features:
 * - Safe GeoJSON parsing with detailed error reporting
 * - Geometry validation (coordinates, topology)
 * - Temperature normalization across different scales
 * - Automatic zone identifier generation
 * - Batch processing support
 */

import {
  type GeoJSONPolygon,
  type GeoJSONPoint,
  type GeoJSONFeature,
  type GeoJSONFeatureCollection,
  type Position,
  type LinearRing,
  type LocalClimateZone,
  type LandUseType,
  type LandCoverType,
  type DataSourceType,
  type HeatZoneThermal,
  type HeatZonePhysical,
  type HeatZoneDemographics,
  type CreateHeatZoneInput,
  type CreateLandCoverPatchInput,
  isFeatureCollection,
  isFeature,
  isPolygon,
} from '../types/geo-model';

// ============================================================================
// INGESTION RESULT TYPES
// ============================================================================

/**
 * Result of parsing GeoJSON
 */
export interface ParseResult<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly errors: ReadonlyArray<IngestionError>;
  readonly warnings: ReadonlyArray<IngestionWarning>;
}

/**
 * Ingestion error with location context
 */
export interface IngestionError {
  readonly code: IngestionErrorCode;
  readonly message: string;
  readonly path?: string; // JSONPath to error location
  readonly featureIndex?: number;
  readonly details?: Record<string, unknown>;
}

/**
 * Ingestion warning (non-fatal issues)
 */
export interface IngestionWarning {
  readonly code: IngestionWarningCode;
  readonly message: string;
  readonly featureIndex?: number;
  readonly suggestion?: string;
}

/**
 * Error codes for ingestion failures
 */
export type IngestionErrorCode =
  | 'INVALID_JSON'
  | 'NOT_GEOJSON'
  | 'INVALID_GEOMETRY_TYPE'
  | 'INVALID_COORDINATES'
  | 'UNCLOSED_RING'
  | 'SELF_INTERSECTING'
  | 'MISSING_REQUIRED_PROPERTY'
  | 'INVALID_PROPERTY_TYPE'
  | 'INVALID_TEMPERATURE_VALUE'
  | 'INVALID_PERCENTAGE_VALUE'
  | 'UNKNOWN_CLASSIFICATION'
  | 'DUPLICATE_IDENTIFIER';

/**
 * Warning codes
 */
export type IngestionWarningCode =
  | 'MISSING_OPTIONAL_PROPERTY'
  | 'TEMPERATURE_NORMALIZED'
  | 'COORDINATES_TRUNCATED'
  | 'UNKNOWN_CRS'
  | 'LARGE_GEOMETRY'
  | 'SMALL_GEOMETRY'
  | 'DEFAULT_VALUE_USED';

// ============================================================================
// INGESTION OPTIONS
// ============================================================================

/**
 * Configuration options for GeoJSON ingestion
 */
export interface IngestionOptions {
  /** City ID to associate zones with */
  readonly cityId: string;
  
  /** Data source type */
  readonly dataSource: DataSourceType;
  
  /** Expected temperature unit in source data */
  readonly temperatureUnit: 'celsius' | 'fahrenheit' | 'kelvin';
  
  /** Property name mappings */
  readonly propertyMappings?: PropertyMappings;
  
  /** Zone code prefix (e.g., "BHU" for Bhubaneswar) */
  readonly zoneCodePrefix: string;
  
  /** Whether to stop on first error or collect all */
  readonly failFast?: boolean;
  
  /** Maximum features to process (for large files) */
  readonly maxFeatures?: number;
  
  /** Observation timestamp for the data */
  readonly observedAt: Date;
  
  /** Reference rural temperature for UHI calculation */
  readonly ruralReferenceTemperature: number;
}

/**
 * Property name mappings for flexible field extraction
 */
export interface PropertyMappings {
  readonly name?: string;
  readonly temperature?: string;
  readonly localClimateZone?: string;
  readonly landUse?: string;
  readonly population?: string;
  readonly treeCanopy?: string;
  readonly imperviousSurface?: string;
  readonly buildingHeight?: string;
  readonly albedo?: string;
}

/**
 * Default property mappings
 */
export const DEFAULT_PROPERTY_MAPPINGS: PropertyMappings = {
  name: 'name',
  temperature: 'temperature',
  localClimateZone: 'lcz',
  landUse: 'land_use',
  population: 'population',
  treeCanopy: 'tree_canopy',
  imperviousSurface: 'impervious_surface',
  buildingHeight: 'building_height',
  albedo: 'albedo',
};

// ============================================================================
// TEMPERATURE NORMALIZATION
// ============================================================================

/**
 * Convert temperature to Celsius
 */
export function normalizeTemperature(
  value: number,
  fromUnit: 'celsius' | 'fahrenheit' | 'kelvin'
): number {
  switch (fromUnit) {
    case 'celsius':
      return value;
    case 'fahrenheit':
      return (value - 32) * (5 / 9);
    case 'kelvin':
      return value - 273.15;
  }
}

/**
 * Validate temperature is within reasonable range
 */
export function isValidTemperature(celsius: number): boolean {
  // Reasonable range for urban surface temperatures
  return celsius >= -50 && celsius <= 80;
}

/**
 * Validate percentage value
 */
export function isValidPercentage(value: number): boolean {
  return value >= 0 && value <= 100;
}

// ============================================================================
// GEOMETRY VALIDATION
// ============================================================================

/**
 * Validate a GeoJSON position [lng, lat] or [lng, lat, alt]
 */
export function validatePosition(pos: unknown): pos is Position {
  if (!Array.isArray(pos)) return false;
  if (pos.length < 2 || pos.length > 3) return false;
  
  const [lng, lat, alt] = pos;
  
  // Validate longitude (-180 to 180)
  if (typeof lng !== 'number' || lng < -180 || lng > 180) return false;
  
  // Validate latitude (-90 to 90)
  if (typeof lat !== 'number' || lat < -90 || lat > 90) return false;
  
  // Validate altitude if present
  if (alt !== undefined && typeof alt !== 'number') return false;
  
  return true;
}

/**
 * Validate a linear ring (closed loop of positions)
 */
export function validateLinearRing(ring: unknown): ring is LinearRing {
  if (!Array.isArray(ring)) return false;
  if (ring.length < 4) return false; // Minimum: 3 points + closing point
  
  // Validate all positions
  for (const pos of ring) {
    if (!validatePosition(pos)) return false;
  }
  
  // Check if ring is closed (first == last)
  const first = ring[0] as Position;
  const last = ring[ring.length - 1] as Position;
  
  if (first[0] !== last[0] || first[1] !== last[1]) return false;
  
  return true;
}

/**
 * Validate polygon geometry
 */
export function validatePolygon(
  geom: unknown
): { valid: true; polygon: GeoJSONPolygon } | { valid: false; error: string } {
  if (!isPolygon(geom)) {
    return { valid: false, error: 'Not a valid Polygon geometry' };
  }
  
  const { coordinates } = geom;
  
  if (!Array.isArray(coordinates) || coordinates.length === 0) {
    return { valid: false, error: 'Polygon must have at least one ring' };
  }
  
  // Validate exterior ring
  if (!validateLinearRing(coordinates[0])) {
    return { valid: false, error: 'Invalid exterior ring' };
  }
  
  // Validate interior rings (holes) if present
  for (let i = 1; i < coordinates.length; i++) {
    if (!validateLinearRing(coordinates[i])) {
      return { valid: false, error: `Invalid interior ring at index ${i}` };
    }
  }
  
  return { valid: true, polygon: geom };
}

/**
 * Calculate polygon centroid (simple average method)
 */
export function calculateCentroid(polygon: GeoJSONPolygon): GeoJSONPoint {
  const ring = polygon.coordinates[0];
  let sumLng = 0;
  let sumLat = 0;
  const n = ring.length - 1; // Exclude closing point
  
  for (let i = 0; i < n; i++) {
    sumLng += ring[i][0];
    sumLat += ring[i][1];
  }
  
  return {
    type: 'Point',
    coordinates: [sumLng / n, sumLat / n],
  };
}

/**
 * Calculate polygon area (Shoelace formula, approximate for small areas)
 * Returns area in square meters
 */
export function calculateArea(polygon: GeoJSONPolygon): number {
  const ring = polygon.coordinates[0];
  const n = ring.length - 1;
  
  // Calculate using spherical excess formula for better accuracy
  // This is a simplified version; for production use a proper geodesic library
  const R = 6371000; // Earth radius in meters
  
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [lng1, lat1] = ring[i];
    const [lng2, lat2] = ring[(i + 1) % n];
    
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaLambda = ((lng2 - lng1) * Math.PI) / 180;
    
    area += deltaLambda * (2 + Math.sin(phi1) + Math.sin(phi2));
  }
  
  return Math.abs((area * R * R) / 2);
}

// ============================================================================
// PROPERTY EXTRACTION & VALIDATION
// ============================================================================

/**
 * Extract and validate a numeric property
 */
function extractNumber(
  props: Record<string, unknown>,
  key: string,
  defaultValue?: number
): number | undefined {
  const value = props[key];
  
  if (value === undefined || value === null) {
    return defaultValue;
  }
  
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  
  return defaultValue;
}

/**
 * Extract and validate a string property
 */
function extractString(
  props: Record<string, unknown>,
  key: string,
  defaultValue?: string
): string | undefined {
  const value = props[key];
  
  if (value === undefined || value === null) {
    return defaultValue;
  }
  
  if (typeof value === 'string') {
    return value.trim();
  }
  
  return String(value);
}

/**
 * Normalize LCZ classification
 */
function normalizeLCZ(value: string | undefined): LocalClimateZone | undefined {
  if (!value) return undefined;
  
  const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  
  const validLCZs: LocalClimateZone[] = [
    'LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ9', 'LCZ10',
    'LCZA', 'LCZB', 'LCZC', 'LCZD', 'LCZE', 'LCZF', 'LCZG',
  ];
  
  if (validLCZs.includes(normalized as LocalClimateZone)) {
    return normalized as LocalClimateZone;
  }
  
  // Try to parse numeric LCZ (e.g., "1" -> "LCZ1")
  const numMatch = normalized.match(/^(\d+)$/);
  if (numMatch) {
    const lczNum = `LCZ${numMatch[1]}` as LocalClimateZone;
    if (validLCZs.includes(lczNum)) {
      return lczNum;
    }
  }
  
  return undefined;
}

/**
 * Normalize land use classification
 */
function normalizeLandUse(value: string | undefined): LandUseType | undefined {
  if (!value) return undefined;
  
  const normalized = value.toLowerCase().replace(/[^a-z_]/g, '');
  
  const mappings: Record<string, LandUseType> = {
    residential: 'residential',
    commercial: 'commercial',
    industrial: 'industrial',
    institutional: 'institutional',
    recreational: 'recreational',
    recreation: 'recreational',
    transportation: 'transportation',
    transport: 'transportation',
    water_body: 'water_body',
    water: 'water_body',
    waterbody: 'water_body',
    green_space: 'green_space',
    greenspace: 'green_space',
    park: 'green_space',
    mixed_use: 'mixed_use',
    mixeduse: 'mixed_use',
    mixed: 'mixed_use',
    agricultural: 'agricultural',
    agriculture: 'agricultural',
    farm: 'agricultural',
  };
  
  return mappings[normalized];
}

/**
 * Normalize land cover type
 */
function normalizeLandCoverType(value: string | undefined): LandCoverType | undefined {
  if (!value) return undefined;
  
  const normalized = value.toLowerCase().replace(/[^a-z_]/g, '');
  
  const mappings: Record<string, LandCoverType> = {
    asphalt: 'asphalt',
    concrete: 'concrete',
    building_roof_dark: 'building_roof_dark',
    darkroof: 'building_roof_dark',
    building_roof_light: 'building_roof_light',
    lightroof: 'building_roof_light',
    coolroof: 'building_roof_light',
    building_roof_green: 'building_roof_green',
    greenroof: 'building_roof_green',
    grass: 'grass',
    lawn: 'grass',
    turf: 'grass',
    trees_deciduous: 'trees_deciduous',
    deciduous: 'trees_deciduous',
    trees_evergreen: 'trees_evergreen',
    evergreen: 'trees_evergreen',
    trees: 'trees_deciduous',
    shrubs: 'shrubs',
    shrub: 'shrubs',
    bushes: 'shrubs',
    bare_soil: 'bare_soil',
    soil: 'bare_soil',
    water: 'water',
    pond: 'water',
    lake: 'water',
    sand: 'sand',
    beach: 'sand',
    gravel: 'gravel',
    solar_panels: 'solar_panels',
    solar: 'solar_panels',
    pv: 'solar_panels',
  };
  
  return mappings[normalized];
}

// ============================================================================
// ZONE IDENTIFIER GENERATION
// ============================================================================

/**
 * Generate a unique zone code
 */
function generateZoneCode(
  prefix: string,
  featureIndex: number,
  properties: Record<string, unknown>
): string {
  // Try to use existing ID from properties
  const existingId = properties['id'] ?? properties['zone_id'] ?? properties['code'];
  
  if (typeof existingId === 'string' && existingId.trim()) {
    return `${prefix}-${existingId.trim().toUpperCase()}`;
  }
  
  // Generate sequential code
  const paddedIndex = String(featureIndex + 1).padStart(3, '0');
  return `${prefix}-ZONE-${paddedIndex}`;
}

// ============================================================================
// MAIN INGESTION FUNCTIONS
// ============================================================================

/**
 * Parse raw JSON string into GeoJSON
 */
export function parseGeoJSON(
  input: string
): ParseResult<GeoJSONFeatureCollection> {
  const errors: IngestionError[] = [];
  const warnings: IngestionWarning[] = [];
  
  // Step 1: Parse JSON
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    errors.push({
      code: 'INVALID_JSON',
      message: `Invalid JSON: ${e instanceof Error ? e.message : 'Unknown error'}`,
    });
    return { success: false, errors, warnings };
  }
  
  // Step 2: Validate GeoJSON structure
  if (!isFeatureCollection(parsed)) {
    // Try single feature
    if (isFeature(parsed)) {
      warnings.push({
        code: 'DEFAULT_VALUE_USED',
        message: 'Input is a single Feature, wrapping in FeatureCollection',
      });
      const collection: GeoJSONFeatureCollection = {
        type: 'FeatureCollection',
        features: [parsed],
      };
      return { success: true, data: collection, errors, warnings };
    }
    
    errors.push({
      code: 'NOT_GEOJSON',
      message: 'Input must be a GeoJSON FeatureCollection or Feature',
    });
    return { success: false, errors, warnings };
  }
  
  return { success: true, data: parsed, errors, warnings };
}

/**
 * Ingest GeoJSON heat zone data
 */
export function ingestHeatZones(
  geojson: GeoJSONFeatureCollection,
  options: IngestionOptions
): ParseResult<CreateHeatZoneInput[]> {
  const errors: IngestionError[] = [];
  const warnings: IngestionWarning[] = [];
  const zones: CreateHeatZoneInput[] = [];
  
  const mappings = { ...DEFAULT_PROPERTY_MAPPINGS, ...options.propertyMappings };
  const seenCodes = new Set<string>();
  
  const maxFeatures = options.maxFeatures ?? Infinity;
  const featuresToProcess = geojson.features.slice(0, maxFeatures);
  
  for (let i = 0; i < featuresToProcess.length; i++) {
    const feature = featuresToProcess[i];
    
    // Validate geometry
    const geomResult = validatePolygon(feature.geometry);
    if (!geomResult.valid) {
      errors.push({
        code: 'INVALID_COORDINATES',
        message: geomResult.error,
        featureIndex: i,
        path: `features[${i}].geometry`,
      });
      
      if (options.failFast) {
        return { success: false, errors, warnings };
      }
      continue;
    }
    
    const polygon = geomResult.polygon;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    
    // Generate zone code
    const code = generateZoneCode(options.zoneCodePrefix, i, props);
    if (seenCodes.has(code)) {
      errors.push({
        code: 'DUPLICATE_IDENTIFIER',
        message: `Duplicate zone code: ${code}`,
        featureIndex: i,
      });
      if (options.failFast) {
        return { success: false, errors, warnings };
      }
      continue;
    }
    seenCodes.add(code);
    
    // Extract and validate properties
    const name = extractString(props, mappings.name!, `Zone ${code}`);
    
    // Temperature
    let temperature = extractNumber(props, mappings.temperature!);
    if (temperature !== undefined) {
      temperature = normalizeTemperature(temperature, options.temperatureUnit);
      
      if (!isValidTemperature(temperature)) {
        errors.push({
          code: 'INVALID_TEMPERATURE_VALUE',
          message: `Temperature ${temperature}°C is out of valid range`,
          featureIndex: i,
        });
        if (options.failFast) {
          return { success: false, errors, warnings };
        }
        continue;
      }
      
      if (options.temperatureUnit !== 'celsius') {
        warnings.push({
          code: 'TEMPERATURE_NORMALIZED',
          message: `Temperature converted from ${options.temperatureUnit} to celsius`,
          featureIndex: i,
        });
      }
    } else {
      warnings.push({
        code: 'MISSING_OPTIONAL_PROPERTY',
        message: 'No temperature value found, using default',
        featureIndex: i,
        suggestion: `Add a '${mappings.temperature}' property to the feature`,
      });
      temperature = 35; // Default for tropical cities
    }
    
    // LCZ
    const lczRaw = extractString(props, mappings.localClimateZone!);
    const lcz = normalizeLCZ(lczRaw) ?? 'LCZ6'; // Default to open low-rise
    if (!lczRaw) {
      warnings.push({
        code: 'DEFAULT_VALUE_USED',
        message: 'LCZ not specified, defaulting to LCZ6 (Open low-rise)',
        featureIndex: i,
      });
    }
    
    // Land use
    const landUseRaw = extractString(props, mappings.landUse!);
    const landUse = normalizeLandUse(landUseRaw) ?? 'mixed_use';
    if (!landUseRaw) {
      warnings.push({
        code: 'DEFAULT_VALUE_USED',
        message: 'Land use not specified, defaulting to mixed_use',
        featureIndex: i,
      });
    }
    
    // Physical properties
    const treeCanopy = extractNumber(props, mappings.treeCanopy!, 15);
    const imperviousSurface = extractNumber(props, mappings.imperviousSurface!, 60);
    const buildingHeight = extractNumber(props, mappings.buildingHeight!, 10);
    const albedo = extractNumber(props, mappings.albedo!, 0.2);
    
    // Validate percentages
    if (!isValidPercentage(treeCanopy!)) {
      errors.push({
        code: 'INVALID_PERCENTAGE_VALUE',
        message: `Tree canopy ${treeCanopy}% is invalid`,
        featureIndex: i,
      });
      if (options.failFast) {
        return { success: false, errors, warnings };
      }
      continue;
    }
    
    // Demographics
    const population = extractNumber(props, mappings.population!, 0);
    const areaSqM = calculateArea(polygon);
    const areaSqKm = areaSqM / 1_000_000;
    const populationDensity = areaSqKm > 0 ? population! / areaSqKm : 0;
    
    // Build thermal properties
    const uhiIntensity = temperature - options.ruralReferenceTemperature;
    
    const thermal: HeatZoneThermal = {
      baselineTemperatureCelsius: temperature,
      ruralReferenceTemperature: options.ruralReferenceTemperature,
      uhiIntensity,
      albedo: albedo!,
      thermalAdmittance: 1500, // Default for urban areas
      anthropogenicHeatFlux: landUse === 'industrial' ? 50 : landUse === 'commercial' ? 30 : 15,
    };
    
    const physical: HeatZonePhysical = {
      treeCanopyPercent: treeCanopy!,
      greenSpacePercent: treeCanopy! + 10, // Estimate
      imperviousSurfacePercent: imperviousSurface!,
      buildingCoverageRatio: imperviousSurface! * 0.6,
      avgBuildingHeight: buildingHeight!,
      skyViewFactor: Math.max(0.2, 1 - imperviousSurface! / 100 * 0.8),
      coolSurfacePercent: 5, // Default low
    };
    
    const demographics: HeatZoneDemographics = {
      population: population!,
      populationDensity,
      vulnerablePopulationPercent: 25, // Default estimate
    };
    
    // Create zone input
    const zoneInput: CreateHeatZoneInput = {
      cityId: options.cityId,
      code,
      name: name!,
      geometry: polygon,
      localClimateZone: lcz,
      landUse,
      thermal,
      physical,
      demographics,
    };
    
    zones.push(zoneInput);
  }
  
  const success = errors.length === 0;
  return { success, data: zones, errors, warnings };
}

/**
 * Ingest GeoJSON land cover patch data
 */
export function ingestLandCoverPatches(
  geojson: GeoJSONFeatureCollection,
  options: IngestionOptions & { heatZoneId: string }
): ParseResult<CreateLandCoverPatchInput[]> {
  const errors: IngestionError[] = [];
  const warnings: IngestionWarning[] = [];
  const patches: CreateLandCoverPatchInput[] = [];
  
  const maxFeatures = options.maxFeatures ?? Infinity;
  const featuresToProcess = geojson.features.slice(0, maxFeatures);
  
  for (let i = 0; i < featuresToProcess.length; i++) {
    const feature = featuresToProcess[i];
    
    // Validate geometry
    const geomResult = validatePolygon(feature.geometry);
    if (!geomResult.valid) {
      errors.push({
        code: 'INVALID_COORDINATES',
        message: geomResult.error,
        featureIndex: i,
      });
      if (options.failFast) {
        return { success: false, errors, warnings };
      }
      continue;
    }
    
    const polygon = geomResult.polygon;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    
    // Land cover type
    const landCoverRaw = extractString(props, 'land_cover') ?? 
                          extractString(props, 'landcover') ??
                          extractString(props, 'type');
    const landCoverType = normalizeLandCoverType(landCoverRaw);
    
    if (!landCoverType) {
      errors.push({
        code: 'UNKNOWN_CLASSIFICATION',
        message: `Unknown land cover type: ${landCoverRaw}`,
        featureIndex: i,
      });
      if (options.failFast) {
        return { success: false, errors, warnings };
      }
      continue;
    }
    
    // Temperature
    let temperature = extractNumber(props, 'temperature') ??
                      extractNumber(props, 'surface_temp');
    if (temperature !== undefined) {
      temperature = normalizeTemperature(temperature, options.temperatureUnit);
    }
    
    // Radiative properties (use defaults based on land cover type)
    const defaultRadiative = getDefaultRadiativeProperties(landCoverType);
    const radiative = {
      albedo: extractNumber(props, 'albedo') ?? defaultRadiative.albedo,
      emissivity: extractNumber(props, 'emissivity') ?? defaultRadiative.emissivity,
      thermalConductivity: defaultRadiative.thermalConductivity,
      heatCapacity: defaultRadiative.heatCapacity,
    };
    
    const patchInput: CreateLandCoverPatchInput = {
      heatZoneId: options.heatZoneId,
      geometry: polygon,
      landCoverType,
      radiative,
      surfaceTemperatureCelsius: temperature,
      dataSource: options.dataSource,
      observedAt: options.observedAt,
    };
    
    patches.push(patchInput);
  }
  
  const success = errors.length === 0;
  return { success, data: patches, errors, warnings };
}

/**
 * Get default radiative properties for a land cover type
 */
function getDefaultRadiativeProperties(type: LandCoverType): {
  albedo: number;
  emissivity: number;
  thermalConductivity: number;
  heatCapacity: number;
} {
  const defaults: Record<LandCoverType, ReturnType<typeof getDefaultRadiativeProperties>> = {
    asphalt: { albedo: 0.12, emissivity: 0.95, thermalConductivity: 0.75, heatCapacity: 1700 },
    concrete: { albedo: 0.35, emissivity: 0.92, thermalConductivity: 1.4, heatCapacity: 880 },
    building_roof_dark: { albedo: 0.15, emissivity: 0.90, thermalConductivity: 0.5, heatCapacity: 1000 },
    building_roof_light: { albedo: 0.65, emissivity: 0.90, thermalConductivity: 0.5, heatCapacity: 1000 },
    building_roof_green: { albedo: 0.25, emissivity: 0.95, thermalConductivity: 0.3, heatCapacity: 2000 },
    grass: { albedo: 0.25, emissivity: 0.95, thermalConductivity: 0.4, heatCapacity: 1800 },
    trees_deciduous: { albedo: 0.20, emissivity: 0.98, thermalConductivity: 0.2, heatCapacity: 2500 },
    trees_evergreen: { albedo: 0.15, emissivity: 0.98, thermalConductivity: 0.2, heatCapacity: 2500 },
    shrubs: { albedo: 0.22, emissivity: 0.96, thermalConductivity: 0.3, heatCapacity: 2000 },
    bare_soil: { albedo: 0.30, emissivity: 0.92, thermalConductivity: 1.0, heatCapacity: 1300 },
    water: { albedo: 0.08, emissivity: 0.98, thermalConductivity: 0.6, heatCapacity: 4186 },
    sand: { albedo: 0.40, emissivity: 0.90, thermalConductivity: 0.3, heatCapacity: 830 },
    gravel: { albedo: 0.35, emissivity: 0.92, thermalConductivity: 0.7, heatCapacity: 840 },
    solar_panels: { albedo: 0.10, emissivity: 0.85, thermalConductivity: 1.2, heatCapacity: 700 },
  };
  
  return defaults[type];
}

// ============================================================================
// BATCH PROCESSING
// ============================================================================

/**
 * Process multiple GeoJSON files
 */
export interface BatchIngestionResult {
  readonly totalFeatures: number;
  readonly successfulFeatures: number;
  readonly failedFeatures: number;
  readonly zones: CreateHeatZoneInput[];
  readonly allErrors: IngestionError[];
  readonly allWarnings: IngestionWarning[];
}

/**
 * Batch ingest multiple GeoJSON sources
 */
export function batchIngestHeatZones(
  sources: Array<{ name: string; geojson: string }>,
  options: IngestionOptions
): BatchIngestionResult {
  const allZones: CreateHeatZoneInput[] = [];
  const allErrors: IngestionError[] = [];
  const allWarnings: IngestionWarning[] = [];
  let totalFeatures = 0;
  let successfulFeatures = 0;
  
  for (const source of sources) {
    // Parse GeoJSON
    const parseResult = parseGeoJSON(source.geojson);
    
    if (!parseResult.success || !parseResult.data) {
      allErrors.push(...parseResult.errors.map(e => ({
        ...e,
        path: `${source.name}:${e.path ?? ''}`,
      })));
      continue;
    }
    
    allWarnings.push(...parseResult.warnings);
    
    // Ingest zones
    const ingestionResult = ingestHeatZones(parseResult.data, options);
    
    totalFeatures += parseResult.data.features.length;
    successfulFeatures += ingestionResult.data?.length ?? 0;
    
    if (ingestionResult.data) {
      allZones.push(...ingestionResult.data);
    }
    
    allErrors.push(...ingestionResult.errors.map(e => ({
      ...e,
      path: `${source.name}:${e.path ?? ''}`,
    })));
    
    allWarnings.push(...ingestionResult.warnings);
  }
  
  return {
    totalFeatures,
    successfulFeatures,
    failedFeatures: totalFeatures - successfulFeatures,
    zones: allZones,
    allErrors,
    allWarnings,
  };
}

// ============================================================================
// SAMPLE DATA GENERATION (For Testing)
// ============================================================================

/**
 * Generate sample GeoJSON for testing
 */
export function generateSampleHeatZoneGeoJSON(
  centerLng: number,
  centerLat: number,
  gridSize: number = 3,
  cellSizeKm: number = 0.5
): GeoJSONFeatureCollection {
  const features: GeoJSONFeature<GeoJSONPolygon>[] = [];
  const cellSizeDeg = cellSizeKm / 111; // Approximate km to degrees
  
  const startLng = centerLng - (gridSize / 2) * cellSizeDeg;
  const startLat = centerLat - (gridSize / 2) * cellSizeDeg;
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const minLng = startLng + col * cellSizeDeg;
      const minLat = startLat + row * cellSizeDeg;
      const maxLng = minLng + cellSizeDeg;
      const maxLat = minLat + cellSizeDeg;
      
      // Random temperature (30-42°C for tropical urban)
      const temperature = 30 + Math.random() * 12;
      
      // Random LCZ
      const lczOptions = ['LCZ2', 'LCZ3', 'LCZ5', 'LCZ6', 'LCZA', 'LCZB'];
      const lcz = lczOptions[Math.floor(Math.random() * lczOptions.length)];
      
      const feature: GeoJSONFeature<GeoJSONPolygon> = {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [minLng, minLat],
            [maxLng, minLat],
            [maxLng, maxLat],
            [minLng, maxLat],
            [minLng, minLat], // Close the ring
          ]],
        },
        properties: {
          id: `ZONE-${row}-${col}`,
          name: `Zone ${row * gridSize + col + 1}`,
          temperature,
          lcz,
          land_use: 'mixed_use',
          tree_canopy: 10 + Math.random() * 30,
          impervious_surface: 40 + Math.random() * 40,
          population: Math.floor(1000 + Math.random() * 9000),
        },
      };
      
      features.push(feature);
    }
  }
  
  return {
    type: 'FeatureCollection',
    features,
  };
}
