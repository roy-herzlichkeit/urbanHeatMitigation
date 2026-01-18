/**
 * PostGIS-Compatible Geospatial Data Model
 * 
 * This module defines TypeScript interfaces that mirror PostGIS data structures.
 * Designed for eventual migration to a real PostgreSQL + PostGIS database.
 * 
 * PostGIS Compatibility Notes:
 * - Geometry types use GeoJSON format (PostGIS ST_AsGeoJSON / ST_GeomFromGeoJSON)
 * - SRID 4326 (WGS 84) used for all coordinates
 * - Spatial indexes can be added: CREATE INDEX ON table USING GIST (geom)
 * - Supports PostGIS functions: ST_Contains, ST_Intersects, ST_Distance, etc.
 */

// ============================================================================
// GEOJSON GEOMETRY TYPES (PostGIS Compatible)
// ============================================================================

/**
 * GeoJSON Position: [longitude, latitude] or [longitude, latitude, altitude]
 * Note: GeoJSON uses [lng, lat] order, not [lat, lng]
 */
export type Position = [number, number] | [number, number, number];

/**
 * Linear Ring: Array of positions forming a closed loop
 * First and last position must be identical
 */
export type LinearRing = Position[];

/**
 * GeoJSON Point geometry
 * PostGIS: ST_Point(longitude, latitude)
 */
export interface GeoJSONPoint {
  readonly type: 'Point';
  readonly coordinates: Position;
}

/**
 * GeoJSON MultiPoint geometry
 */
export interface GeoJSONMultiPoint {
  readonly type: 'MultiPoint';
  readonly coordinates: Position[];
}

/**
 * GeoJSON LineString geometry
 * PostGIS: ST_MakeLine(...)
 */
export interface GeoJSONLineString {
  readonly type: 'LineString';
  readonly coordinates: Position[];
}

/**
 * GeoJSON MultiLineString geometry
 */
export interface GeoJSONMultiLineString {
  readonly type: 'MultiLineString';
  readonly coordinates: Position[][];
}

/**
 * GeoJSON Polygon geometry
 * PostGIS: ST_MakePolygon(...)
 * 
 * coordinates[0] = exterior ring
 * coordinates[1..n] = interior rings (holes)
 */
export interface GeoJSONPolygon {
  readonly type: 'Polygon';
  readonly coordinates: LinearRing[];
}

/**
 * GeoJSON MultiPolygon geometry
 */
export interface GeoJSONMultiPolygon {
  readonly type: 'MultiPolygon';
  readonly coordinates: LinearRing[][];
}

/**
 * GeoJSON GeometryCollection
 */
export interface GeoJSONGeometryCollection {
  readonly type: 'GeometryCollection';
  readonly geometries: Geometry[];
}

/**
 * Union of all GeoJSON geometry types
 */
export type Geometry =
  | GeoJSONPoint
  | GeoJSONMultiPoint
  | GeoJSONLineString
  | GeoJSONMultiLineString
  | GeoJSONPolygon
  | GeoJSONMultiPolygon
  | GeoJSONGeometryCollection;

/**
 * GeoJSON Feature with typed properties
 */
export interface GeoJSONFeature<
  G extends Geometry = Geometry,
  P extends Record<string, unknown> = Record<string, unknown>
> {
  readonly type: 'Feature';
  readonly geometry: G;
  readonly properties: P;
  readonly id?: string | number;
  readonly bbox?: [number, number, number, number]; // [minX, minY, maxX, maxY]
}

/**
 * GeoJSON FeatureCollection
 */
export interface GeoJSONFeatureCollection<
  G extends Geometry = Geometry,
  P extends Record<string, unknown> = Record<string, unknown>
> {
  readonly type: 'FeatureCollection';
  readonly features: GeoJSONFeature<G, P>[];
  readonly bbox?: [number, number, number, number];
}

// ============================================================================
// CITY ENTITY
// ============================================================================

/**
 * City - Top-level geographic entity
 * 
 * PostGIS Table:
 * CREATE TABLE cities (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   name VARCHAR(255) NOT NULL,
 *   country_code CHAR(2) NOT NULL,
 *   timezone VARCHAR(50) NOT NULL,
 *   boundary GEOMETRY(POLYGON, 4326) NOT NULL,
 *   centroid GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_Centroid(boundary)) STORED,
 *   area_sqkm NUMERIC GENERATED ALWAYS AS (ST_Area(boundary::geography) / 1000000) STORED,
 *   population INTEGER,
 *   climate_zone VARCHAR(50),
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 */
export interface City {
  /** UUID primary key */
  readonly id: string;
  
  /** City name */
  readonly name: string;
  
  /** Country ISO 3166-1 alpha-2 code */
  readonly countryCode: string;
  
  /** IANA timezone (e.g., "Asia/Kolkata") */
  readonly timezone: string;
  
  /** City boundary polygon (GeoJSON) */
  readonly boundary: GeoJSONPolygon;
  
  /** Center point (computed from boundary) */
  readonly centroid: GeoJSONPoint;
  
  /** Total area in square kilometers */
  readonly areaSqKm: number;
  
  /** Population estimate */
  readonly population: number;
  
  /** Köppen climate classification */
  readonly climateZone: KoppenClimateZone;
  
  /** Reference meteorological station */
  readonly referenceStation?: MeteoStation;
  
  /** Timestamps */
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/**
 * Köppen climate classification
 */
export type KoppenClimateZone =
  | 'Af'  // Tropical rainforest
  | 'Am'  // Tropical monsoon
  | 'Aw'  // Tropical savanna (wet/dry)
  | 'BWh' // Hot desert
  | 'BWk' // Cold desert
  | 'BSh' // Hot semi-arid
  | 'BSk' // Cold semi-arid
  | 'Cfa' // Humid subtropical
  | 'Cfb' // Oceanic
  | 'Csa' // Hot-summer Mediterranean
  | 'Csb' // Warm-summer Mediterranean
  | 'Cwa' // Monsoon-influenced humid subtropical
  | 'Cwb' // Subtropical highland
  | 'Dfa' // Hot-summer humid continental
  | 'Dfb' // Warm-summer humid continental
  | 'Dfc' // Subarctic
  | 'Dwa' // Monsoon-influenced hot-summer humid continental
  | 'Dwb' // Monsoon-influenced warm-summer humid continental
  | 'ET'  // Tundra
  | 'EF'; // Ice cap

/**
 * Reference meteorological station for rural baseline
 */
export interface MeteoStation {
  readonly id: string;
  readonly name: string;
  readonly location: GeoJSONPoint;
  readonly elevation: number; // meters above sea level
  readonly wmoCode?: string;  // World Meteorological Organization code
}

// ============================================================================
// HEAT ZONE ENTITY
// ============================================================================

/**
 * HeatZone - Neighborhood-scale thermal analysis unit
 * 
 * PostGIS Table:
 * CREATE TABLE heat_zones (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
 *   code VARCHAR(20) UNIQUE NOT NULL,
 *   name VARCHAR(255) NOT NULL,
 *   geometry GEOMETRY(POLYGON, 4326) NOT NULL,
 *   centroid GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_Centroid(geometry)) STORED,
 *   area_sqkm NUMERIC GENERATED ALWAYS AS (ST_Area(geometry::geography) / 1000000) STORED,
 *   local_climate_zone VARCHAR(10) NOT NULL,
 *   land_use VARCHAR(50) NOT NULL,
 *   baseline_temp_celsius NUMERIC(4,1) NOT NULL,
 *   uhi_intensity NUMERIC(3,1) NOT NULL,
 *   population INTEGER,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 * 
 * CREATE INDEX heat_zones_geom_idx ON heat_zones USING GIST (geometry);
 * CREATE INDEX heat_zones_city_idx ON heat_zones (city_id);
 */
export interface HeatZone {
  /** UUID primary key */
  readonly id: string;
  
  /** Reference to parent city */
  readonly cityId: string;
  
  /** Unique zone code (e.g., "BHU-UNIT1-01") */
  readonly code: string;
  
  /** Human-readable name */
  readonly name: string;
  
  /** Zone boundary polygon (GeoJSON) */
  readonly geometry: GeoJSONPolygon;
  
  /** Center point (computed) */
  readonly centroid: GeoJSONPoint;
  
  /** Area in square kilometers */
  readonly areaSqKm: number;
  
  /** Local Climate Zone classification */
  readonly localClimateZone: LocalClimateZone;
  
  /** Primary land use */
  readonly landUse: LandUseType;
  
  /** Thermal properties */
  readonly thermal: HeatZoneThermal;
  
  /** Physical properties */
  readonly physical: HeatZonePhysical;
  
  /** Demographic data */
  readonly demographics: HeatZoneDemographics;
  
  /** Timestamps */
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/**
 * Local Climate Zone classification (Stewart & Oke, 2012)
 */
export type LocalClimateZone =
  | 'LCZ1'  // Compact high-rise
  | 'LCZ2'  // Compact mid-rise
  | 'LCZ3'  // Compact low-rise
  | 'LCZ4'  // Open high-rise
  | 'LCZ5'  // Open mid-rise
  | 'LCZ6'  // Open low-rise
  | 'LCZ7'  // Lightweight low-rise
  | 'LCZ8'  // Large low-rise
  | 'LCZ9'  // Sparsely built
  | 'LCZ10' // Heavy industry
  | 'LCZA'  // Dense trees
  | 'LCZB'  // Scattered trees
  | 'LCZC'  // Bush/scrub
  | 'LCZD'  // Low plants
  | 'LCZE'  // Bare rock/paved
  | 'LCZF'  // Bare soil/sand
  | 'LCZG'; // Water

/**
 * Land use classification
 */
export type LandUseType =
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'institutional'
  | 'recreational'
  | 'transportation'
  | 'water_body'
  | 'green_space'
  | 'mixed_use'
  | 'agricultural';

/**
 * Thermal properties of a heat zone
 */
export interface HeatZoneThermal {
  /** Baseline surface temperature (°C) - summer afternoon typical */
  readonly baselineTemperatureCelsius: number;
  
  /** Reference rural temperature (°C) */
  readonly ruralReferenceTemperature: number;
  
  /** UHI intensity = baselineTemp - ruralRefTemp */
  readonly uhiIntensity: number;
  
  /** Surface albedo (0-1) */
  readonly albedo: number;
  
  /** Thermal admittance (J/m²/K/s^0.5) */
  readonly thermalAdmittance: number;
  
  /** Anthropogenic heat flux (W/m²) */
  readonly anthropogenicHeatFlux: number;
}

/**
 * Physical properties of a heat zone
 */
export interface HeatZonePhysical {
  /** Tree canopy coverage (0-100%) */
  readonly treeCanopyPercent: number;
  
  /** Green space coverage (0-100%) */
  readonly greenSpacePercent: number;
  
  /** Impervious surface coverage (0-100%) */
  readonly imperviousSurfacePercent: number;
  
  /** Building coverage ratio (0-100%) */
  readonly buildingCoverageRatio: number;
  
  /** Average building height (meters) */
  readonly avgBuildingHeight: number;
  
  /** Sky View Factor (0-1) */
  readonly skyViewFactor: number;
  
  /** Cool/reflective surface coverage (0-100%) */
  readonly coolSurfacePercent: number;
}

/**
 * Demographic data for a heat zone
 */
export interface HeatZoneDemographics {
  /** Total population */
  readonly population: number;
  
  /** Population density (people/km²) */
  readonly populationDensity: number;
  
  /** Vulnerable population percentage (elderly + children) */
  readonly vulnerablePopulationPercent: number;
  
  /** Median household income (optional) */
  readonly medianIncome?: number;
}

// ============================================================================
// LAND COVER PATCH ENTITY
// ============================================================================

/**
 * LandCoverPatch - Fine-grained land cover classification
 * 
 * PostGIS Table:
 * CREATE TABLE land_cover_patches (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   heat_zone_id UUID REFERENCES heat_zones(id) ON DELETE CASCADE,
 *   geometry GEOMETRY(POLYGON, 4326) NOT NULL,
 *   land_cover_type VARCHAR(50) NOT NULL,
 *   area_sqm NUMERIC GENERATED ALWAYS AS (ST_Area(geometry::geography)) STORED,
 *   albedo NUMERIC(3,2),
 *   emissivity NUMERIC(3,2),
 *   surface_temp_celsius NUMERIC(4,1),
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 * 
 * CREATE INDEX land_cover_geom_idx ON land_cover_patches USING GIST (geometry);
 */
export interface LandCoverPatch {
  /** UUID primary key */
  readonly id: string;
  
  /** Reference to parent heat zone */
  readonly heatZoneId: string;
  
  /** Patch geometry (polygon) */
  readonly geometry: GeoJSONPolygon;
  
  /** Land cover classification */
  readonly landCoverType: LandCoverType;
  
  /** Area in square meters */
  readonly areaSqM: number;
  
  /** Radiative properties */
  readonly radiative: LandCoverRadiative;
  
  /** Measured/estimated surface temperature (°C) */
  readonly surfaceTemperatureCelsius?: number;
  
  /** Source of this data (satellite, survey, etc.) */
  readonly dataSource: DataSourceType;
  
  /** When this patch data was observed */
  readonly observedAt: Date;
  
  /** Created timestamp */
  readonly createdAt: Date;
}

/**
 * Land cover classification
 */
export type LandCoverType =
  | 'asphalt'
  | 'concrete'
  | 'building_roof_dark'
  | 'building_roof_light'
  | 'building_roof_green'
  | 'grass'
  | 'trees_deciduous'
  | 'trees_evergreen'
  | 'shrubs'
  | 'bare_soil'
  | 'water'
  | 'sand'
  | 'gravel'
  | 'solar_panels';

/**
 * Radiative properties of land cover
 */
export interface LandCoverRadiative {
  /** Surface albedo (0-1) - solar reflectance */
  readonly albedo: number;
  
  /** Surface emissivity (0-1) - thermal radiation efficiency */
  readonly emissivity: number;
  
  /** Thermal conductivity (W/m·K) - heat transfer rate */
  readonly thermalConductivity: number;
  
  /** Heat capacity (J/kg·K) */
  readonly heatCapacity: number;
}

/**
 * Data source type
 */
export type DataSourceType =
  | 'satellite_landsat'
  | 'satellite_sentinel'
  | 'satellite_modis'
  | 'aerial_imagery'
  | 'ground_survey'
  | 'openstreetmap'
  | 'municipal_gis'
  | 'model_derived'
  | 'manual_digitization';

// ============================================================================
// SIMULATION RUN ENTITY
// ============================================================================

/**
 * SimulationRun - Record of a thermal simulation execution
 * 
 * PostGIS Table:
 * CREATE TABLE simulation_runs (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
 *   heat_zone_id UUID REFERENCES heat_zones(id) ON DELETE SET NULL,
 *   name VARCHAR(255),
 *   status VARCHAR(20) NOT NULL DEFAULT 'pending',
 *   input_params JSONB NOT NULL,
 *   output_results JSONB,
 *   model_version VARCHAR(20) NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   completed_at TIMESTAMPTZ,
 *   created_by UUID
 * );
 * 
 * CREATE INDEX simulation_runs_city_idx ON simulation_runs (city_id);
 * CREATE INDEX simulation_runs_status_idx ON simulation_runs (status);
 */
export interface SimulationRun {
  /** UUID primary key */
  readonly id: string;
  
  /** Reference to city */
  readonly cityId: string;
  
  /** Optional reference to specific heat zone */
  readonly heatZoneId?: string;
  
  /** User-provided name for this run */
  readonly name: string;
  
  /** Current status */
  readonly status: SimulationStatus;
  
  /** Input parameters */
  readonly input: SimulationInput;
  
  /** Output results (populated when status = 'completed') */
  readonly output?: SimulationOutput;
  
  /** Model version used */
  readonly modelVersion: string;
  
  /** Execution metadata */
  readonly metadata: SimulationMetadata;
  
  /** Created timestamp */
  readonly createdAt: Date;
  
  /** Completion timestamp */
  readonly completedAt?: Date;
  
  /** User who created this run (optional) */
  readonly createdBy?: string;
}

/**
 * Simulation status
 */
export type SimulationStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

/**
 * Simulation input parameters
 */
export interface SimulationInput {
  /** Intervention parameters */
  readonly interventions: {
    /** Tree canopy increase (percentage points) */
    readonly treeCanopyIncreasePercent: number;
    /** Cool surface increase (percentage points) */
    readonly coolSurfaceIncreasePercent: number;
    /** Green space increase (percentage points) */
    readonly greenSpaceIncreasePercent?: number;
    /** Water feature coverage increase (percentage points) */
    readonly waterFeatureIncreasePercent?: number;
  };
  
  /** Baseline conditions */
  readonly baseline: {
    /** Season for simulation */
    readonly season: SeasonType;
    /** Time of day */
    readonly timeOfDay: TimeOfDayType;
    /** Baseline temperature override (optional) */
    readonly baselineTemperature?: number;
  };
  
  /** Current urban density index (0-1) */
  readonly urbanDensityIndex: number;
  
  /** Model configuration overrides (optional) */
  readonly modelConfig?: Partial<ModelConfigOverrides>;
}

/**
 * Season type
 */
export type SeasonType = 'summer' | 'monsoon' | 'winter';

/**
 * Time of day type
 */
export type TimeOfDayType = 'morning' | 'afternoon' | 'evening' | 'night';

/**
 * Model configuration overrides
 */
export interface ModelConfigOverrides {
  readonly treeCanopyCoolingCoefficient: number;
  readonly coolSurfaceCoefficient: number;
  readonly urbanDensityFactor: number;
  readonly synergyMultiplier: number;
}

/**
 * Simulation output results
 */
export interface SimulationOutput {
  /** Primary result: temperature change (negative = cooling) */
  readonly temperatureDeltaCelsius: number;
  
  /** Confidence interval */
  readonly confidenceInterval: {
    readonly lower: number;
    readonly central: number;
    readonly upper: number;
    readonly confidenceLevel: number;
  };
  
  /** Effect breakdown by intervention type */
  readonly effectBreakdown: {
    readonly treeCanopyEffect: number;
    readonly coolSurfaceEffect: number;
    readonly greenSpaceEffect?: number;
    readonly waterFeatureEffect?: number;
    readonly synergyEffect: number;
    readonly urbanDensityPenalty: number;
  };
  
  /** Uncertainty analysis */
  readonly uncertainty: {
    readonly sources: ReadonlyArray<{
      readonly name: string;
      readonly contribution: number;
    }>;
    readonly totalUncertainty: number;
  };
  
  /** Estimated co-benefits */
  readonly coBenefits?: {
    readonly energySavingsKwh?: number;
    readonly carbonSequestrationTons?: number;
    readonly airQualityImprovement?: number;
    readonly stormwaterRetentionCubicM?: number;
  };
}

/**
 * Simulation execution metadata
 */
export interface SimulationMetadata {
  /** Computation time in milliseconds */
  readonly computationTimeMs: number;
  
  /** Whether result was served from cache */
  readonly cached: boolean;
  
  /** Cache key if cached */
  readonly cacheKey?: string;
  
  /** Number of zones simulated */
  readonly zonesSimulated: number;
  
  /** Client information */
  readonly client?: {
    readonly userAgent?: string;
    readonly ipAddress?: string;
  };
}

// ============================================================================
// DTO TYPES FOR API/INGESTION
// ============================================================================

/**
 * Input DTO for creating a new city
 */
export interface CreateCityInput {
  readonly name: string;
  readonly countryCode: string;
  readonly timezone: string;
  readonly boundary: GeoJSONPolygon;
  readonly population: number;
  readonly climateZone: KoppenClimateZone;
  readonly referenceStation?: Omit<MeteoStation, 'id'>;
}

/**
 * Input DTO for creating a heat zone
 */
export interface CreateHeatZoneInput {
  readonly cityId: string;
  readonly code: string;
  readonly name: string;
  readonly geometry: GeoJSONPolygon;
  readonly localClimateZone: LocalClimateZone;
  readonly landUse: LandUseType;
  readonly thermal: HeatZoneThermal;
  readonly physical: HeatZonePhysical;
  readonly demographics: HeatZoneDemographics;
}

/**
 * Input DTO for creating a land cover patch
 */
export interface CreateLandCoverPatchInput {
  readonly heatZoneId: string;
  readonly geometry: GeoJSONPolygon;
  readonly landCoverType: LandCoverType;
  readonly radiative: LandCoverRadiative;
  readonly surfaceTemperatureCelsius?: number;
  readonly dataSource: DataSourceType;
  readonly observedAt: Date;
}

/**
 * Input DTO for creating a simulation run
 */
export interface CreateSimulationRunInput {
  readonly cityId: string;
  readonly heatZoneId?: string;
  readonly name: string;
  readonly input: SimulationInput;
  readonly modelVersion: string;
  readonly createdBy?: string;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if value is a valid GeoJSON geometry
 */
export function isGeometry(value: unknown): value is Geometry {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  const validTypes = [
    'Point', 'MultiPoint', 'LineString', 'MultiLineString',
    'Polygon', 'MultiPolygon', 'GeometryCollection'
  ];
  return validTypes.includes(obj['type'] as string) && 'coordinates' in obj;
}

/**
 * Check if value is a valid GeoJSON Polygon
 */
export function isPolygon(value: unknown): value is GeoJSONPolygon {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return obj['type'] === 'Polygon' && Array.isArray(obj['coordinates']);
}

/**
 * Check if value is a valid GeoJSON Point
 */
export function isPoint(value: unknown): value is GeoJSONPoint {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return obj['type'] === 'Point' && Array.isArray(obj['coordinates']);
}

/**
 * Check if value is a valid GeoJSON Feature
 */
export function isFeature(value: unknown): value is GeoJSONFeature {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return obj['type'] === 'Feature' && isGeometry(obj['geometry']);
}

/**
 * Check if value is a valid GeoJSON FeatureCollection
 */
export function isFeatureCollection(value: unknown): value is GeoJSONFeatureCollection {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return obj['type'] === 'FeatureCollection' && Array.isArray(obj['features']);
}
