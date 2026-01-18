/**
 * Heat Zone Database Queries
 * 
 * PostGIS-powered queries for heat zones with full spatial support.
 * All geometry is handled in SRID 4326 (WGS84) and converted to/from GeoJSON.
 */

import { queryRows, queryOne, withTransaction, makeBboxSQL, makePointSQL } from '../client';
import type { GeoJSONPolygon, GeoJSONPoint, LocalClimateZone, LandUseType } from '../../types/geo-model';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Heat zone row from database
 */
export interface HeatZoneRow {
  id: string;
  city_id: string;
  code: string;
  name: string;
  description: string | null;
  geometry: GeoJSONPolygon;
  centroid: GeoJSONPoint;
  area_sqkm: number;
  local_climate_zone: LocalClimateZone;
  land_use: LandUseType;
  baseline_temp_celsius: number;
  rural_reference_temp: number;
  uhi_intensity: number;
  albedo: number;
  thermal_admittance: number;
  anthropogenic_heat_flux: number;
  tree_canopy_percent: number;
  green_space_percent: number;
  impervious_surface_percent: number;
  building_coverage_ratio: number;
  avg_building_height: number;
  sky_view_factor: number;
  cool_surface_percent: number;
  population: number;
  population_density: number;
  vulnerable_population_percent: number;
  created_at: Date;
  updated_at: Date;
}

/**
 * Heat zone summary for list views
 */
export interface HeatZoneSummary {
  id: string;
  code: string;
  name: string;
  local_climate_zone: LocalClimateZone;
  land_use: LandUseType;
  area_sqkm: number;
  baseline_temp_celsius: number;
  uhi_intensity: number;
  tree_canopy_percent: number;
  population: number;
}

/**
 * Spatial query options
 */
export interface SpatialQueryOptions {
  /** Bounding box filter [minLng, minLat, maxLng, maxLat] */
  bbox?: [number, number, number, number];
  /** Point to search within distance of */
  nearPoint?: { lng: number; lat: number };
  /** Distance in meters (for nearPoint queries) */
  withinMeters?: number;
  /** Limit results */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
  /** Order by field */
  orderBy?: 'name' | 'uhi_intensity' | 'population' | 'area_sqkm';
  /** Order direction */
  orderDir?: 'ASC' | 'DESC';
}

// ============================================================================
// SELECT QUERIES
// ============================================================================

/**
 * Base SELECT for heat zones with geometry as GeoJSON
 */
const HEAT_ZONE_SELECT = `
  SELECT 
    id,
    city_id,
    code,
    name,
    description,
    ST_AsGeoJSON(geometry)::json AS geometry,
    ST_AsGeoJSON(centroid)::json AS centroid,
    area_sqkm,
    local_climate_zone,
    land_use,
    baseline_temp_celsius,
    rural_reference_temp,
    uhi_intensity,
    albedo,
    thermal_admittance,
    anthropogenic_heat_flux,
    tree_canopy_percent,
    green_space_percent,
    impervious_surface_percent,
    building_coverage_ratio,
    avg_building_height,
    sky_view_factor,
    cool_surface_percent,
    population,
    population_density,
    vulnerable_population_percent,
    created_at,
    updated_at
  FROM heat_zones
`;

/**
 * Get all heat zones for a city
 */
export async function getHeatZonesByCity(
  cityId: string,
  options: SpatialQueryOptions = {}
): Promise<HeatZoneRow[]> {
  const { orderBy = 'name', orderDir = 'ASC', limit, offset } = options;
  
  let sql = `${HEAT_ZONE_SELECT} WHERE city_id = $1`;
  
  // Add spatial filters
  if (options.bbox) {
    const [minLng, minLat, maxLng, maxLat] = options.bbox;
    sql += ` AND geometry && ${makeBboxSQL(minLng, minLat, maxLng, maxLat)}`;
  }
  
  if (options.nearPoint && options.withinMeters) {
    const point = makePointSQL(options.nearPoint.lng, options.nearPoint.lat);
    sql += ` AND ST_DWithin(geometry::geography, ${point}::geography, ${options.withinMeters})`;
  }
  
  // Add ordering
  sql += ` ORDER BY ${orderBy} ${orderDir}`;
  
  // Add pagination
  if (limit) sql += ` LIMIT ${limit}`;
  if (offset) sql += ` OFFSET ${offset}`;
  
  return queryRows<HeatZoneRow>(sql, [cityId]);
}

/**
 * Get heat zone by ID
 */
export async function getHeatZoneById(id: string): Promise<HeatZoneRow | null> {
  const sql = `${HEAT_ZONE_SELECT} WHERE id = $1`;
  return queryOne<HeatZoneRow>(sql, [id]);
}

/**
 * Get heat zone by code
 */
export async function getHeatZoneByCode(
  cityId: string,
  code: string
): Promise<HeatZoneRow | null> {
  const sql = `${HEAT_ZONE_SELECT} WHERE city_id = $1 AND code = $2`;
  return queryOne<HeatZoneRow>(sql, [cityId, code]);
}

/**
 * Get heat zone summaries (for list views)
 */
export async function getHeatZoneSummaries(
  cityId: string,
  orderBy: 'uhi_intensity' | 'population' | 'name' = 'uhi_intensity'
): Promise<HeatZoneSummary[]> {
  const sql = `
    SELECT 
      id, code, name, local_climate_zone, land_use,
      area_sqkm, baseline_temp_celsius, uhi_intensity,
      tree_canopy_percent, population
    FROM heat_zones
    WHERE city_id = $1
    ORDER BY ${orderBy} DESC
  `;
  return queryRows<HeatZoneSummary>(sql, [cityId]);
}

/**
 * Get heat zones by UHI intensity (hottest zones)
 */
export async function getHottestZones(
  cityId: string,
  limit: number = 5
): Promise<HeatZoneSummary[]> {
  const sql = `
    SELECT 
      id, code, name, local_climate_zone, land_use,
      area_sqkm, baseline_temp_celsius, uhi_intensity,
      tree_canopy_percent, population
    FROM heat_zones
    WHERE city_id = $1
    ORDER BY uhi_intensity DESC
    LIMIT $2
  `;
  return queryRows<HeatZoneSummary>(sql, [cityId, limit]);
}

// ============================================================================
// SPATIAL QUERIES
// ============================================================================

/**
 * Find heat zone containing a point
 */
export async function getHeatZoneAtPoint(
  cityId: string,
  lng: number,
  lat: number
): Promise<HeatZoneRow | null> {
  const sql = `
    ${HEAT_ZONE_SELECT}
    WHERE city_id = $1
      AND ST_Contains(geometry, ST_SetSRID(ST_MakePoint($2, $3), 4326))
  `;
  return queryOne<HeatZoneRow>(sql, [cityId, lng, lat]);
}

/**
 * Find heat zones within a bounding box
 */
export async function getHeatZonesInBbox(
  cityId: string,
  minLng: number,
  minLat: number,
  maxLng: number,
  maxLat: number
): Promise<HeatZoneRow[]> {
  const sql = `
    ${HEAT_ZONE_SELECT}
    WHERE city_id = $1
      AND geometry && ST_MakeEnvelope($2, $3, $4, $5, 4326)
    ORDER BY uhi_intensity DESC
  `;
  return queryRows<HeatZoneRow>(sql, [cityId, minLng, minLat, maxLng, maxLat]);
}

/**
 * Find heat zones within distance of a point
 */
export async function getHeatZonesNearPoint(
  cityId: string,
  lng: number,
  lat: number,
  radiusMeters: number
): Promise<(HeatZoneRow & { distance_m: number })[]> {
  const sql = `
    SELECT 
      hz.*,
      ST_AsGeoJSON(hz.geometry)::json AS geometry,
      ST_AsGeoJSON(hz.centroid)::json AS centroid,
      ST_Distance(
        hz.centroid::geography,
        ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography
      ) AS distance_m
    FROM heat_zones hz
    WHERE hz.city_id = $1
      AND ST_DWithin(
        hz.geometry::geography,
        ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography,
        $4
      )
    ORDER BY distance_m ASC
  `;
  return queryRows(sql, [cityId, lng, lat, radiusMeters]);
}

/**
 * Find adjacent/neighboring heat zones
 */
export async function getAdjacentZones(zoneId: string): Promise<HeatZoneSummary[]> {
  const sql = `
    SELECT 
      hz.id, hz.code, hz.name, hz.local_climate_zone, hz.land_use,
      hz.area_sqkm, hz.baseline_temp_celsius, hz.uhi_intensity,
      hz.tree_canopy_percent, hz.population
    FROM heat_zones hz
    WHERE hz.id != $1
      AND ST_Touches(
        hz.geometry,
        (SELECT geometry FROM heat_zones WHERE id = $1)
      )
    ORDER BY hz.uhi_intensity DESC
  `;
  return queryRows<HeatZoneSummary>(sql, [zoneId]);
}

// ============================================================================
// AGGREGATE QUERIES
// ============================================================================

/**
 * Get city-wide thermal statistics
 */
export async function getCityThermalStats(cityId: string): Promise<{
  zone_count: number;
  total_area_sqkm: number;
  total_population: number;
  avg_uhi_intensity: number;
  max_uhi_intensity: number;
  min_uhi_intensity: number;
  avg_tree_canopy: number;
  weighted_avg_temp: number;
}> {
  const sql = `
    SELECT 
      COUNT(*)::int AS zone_count,
      ROUND(SUM(area_sqkm)::numeric, 2) AS total_area_sqkm,
      SUM(population)::int AS total_population,
      ROUND(AVG(uhi_intensity)::numeric, 2) AS avg_uhi_intensity,
      MAX(uhi_intensity) AS max_uhi_intensity,
      MIN(uhi_intensity) AS min_uhi_intensity,
      ROUND(AVG(tree_canopy_percent)::numeric, 1) AS avg_tree_canopy,
      ROUND(
        SUM(baseline_temp_celsius * population) / NULLIF(SUM(population), 0)::numeric,
        2
      ) AS weighted_avg_temp
    FROM heat_zones
    WHERE city_id = $1
  `;
  const result = await queryOne<{
    zone_count: number;
    total_area_sqkm: number;
    total_population: number;
    avg_uhi_intensity: number;
    max_uhi_intensity: number;
    min_uhi_intensity: number;
    avg_tree_canopy: number;
    weighted_avg_temp: number;
  }>(sql, [cityId]);
  return result!;
}

/**
 * Get UHI distribution by Local Climate Zone
 */
export async function getUHIByLCZ(cityId: string): Promise<{
  local_climate_zone: LocalClimateZone;
  zone_count: number;
  avg_uhi: number;
  total_area_sqkm: number;
  total_population: number;
}[]> {
  const sql = `
    SELECT 
      local_climate_zone,
      COUNT(*)::int AS zone_count,
      ROUND(AVG(uhi_intensity)::numeric, 2) AS avg_uhi,
      ROUND(SUM(area_sqkm)::numeric, 2) AS total_area_sqkm,
      SUM(population)::int AS total_population
    FROM heat_zones
    WHERE city_id = $1
    GROUP BY local_climate_zone
    ORDER BY avg_uhi DESC
  `;
  return queryRows(sql, [cityId]);
}

/**
 * Calculate total green cover area for a city
 */
export async function getGreenCoverStats(cityId: string): Promise<{
  total_green_area_sqkm: number;
  avg_tree_canopy_percent: number;
  zones_below_10_percent_canopy: number;
}> {
  const sql = `
    SELECT 
      ROUND(SUM(area_sqkm * tree_canopy_percent / 100)::numeric, 2) AS total_green_area_sqkm,
      ROUND(AVG(tree_canopy_percent)::numeric, 1) AS avg_tree_canopy_percent,
      COUNT(*) FILTER (WHERE tree_canopy_percent < 10)::int AS zones_below_10_percent_canopy
    FROM heat_zones
    WHERE city_id = $1
  `;
  const result = await queryOne<{
    total_green_area_sqkm: number;
    avg_tree_canopy_percent: number;
    zones_below_10_percent_canopy: number;
  }>(sql, [cityId]);
  return result!;
}

// ============================================================================
// MUTATION QUERIES
// ============================================================================

/**
 * Update heat zone thermal properties
 */
export async function updateZoneThermalProperties(
  zoneId: string,
  updates: Partial<{
    baseline_temp_celsius: number;
    tree_canopy_percent: number;
    cool_surface_percent: number;
    impervious_surface_percent: number;
    albedo: number;
  }>
): Promise<HeatZoneRow | null> {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;
  
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      setClauses.push(`${key} = $${paramIndex++}`);
      values.push(value);
    }
  }
  
  if (setClauses.length === 0) return null;
  
  values.push(zoneId);
  
  const sql = `
    UPDATE heat_zones
    SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP
    WHERE id = $${paramIndex}
    RETURNING *
  `;
  
  return queryOne<HeatZoneRow>(sql, values);
}

/**
 * Batch update zone tree canopy (for simulation results)
 */
export async function batchUpdateTreeCanopy(
  updates: Array<{ zoneId: string; treeCanopyPercent: number }>
): Promise<number> {
  return withTransaction(async (client) => {
    let updated = 0;
    
    for (const { zoneId, treeCanopyPercent } of updates) {
      const result = await client.query(
        `UPDATE heat_zones SET tree_canopy_percent = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
        [treeCanopyPercent, zoneId]
      );
      updated += result.rowCount || 0;
    }
    
    return updated;
  });
}

// ============================================================================
// EXPORTS
// ============================================================================

const heatZoneQueries = {
  getHeatZonesByCity,
  getHeatZoneById,
  getHeatZoneByCode,
  getHeatZoneSummaries,
  getHottestZones,
  getHeatZoneAtPoint,
  getHeatZonesInBbox,
  getHeatZonesNearPoint,
  getAdjacentZones,
  getCityThermalStats,
  getUHIByLCZ,
  getGreenCoverStats,
  updateZoneThermalProperties,
  batchUpdateTreeCanopy,
};

export default heatZoneQueries;
