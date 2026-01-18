-- ============================================================================
-- Urban Heat Island Mitigation Planner - Database Migrations
-- Migration 003: Seed Data for Bhubaneswar
-- ============================================================================
-- 
-- This migration seeds the database with Bhubaneswar data including:
-- - City record with boundary
-- - Heat zones based on actual Bhubaneswar localities
-- 
-- Run order: After 002_interventions_simulations.sql
-- ============================================================================

-- ============================================================================
-- SEED: BHUBANESWAR CITY
-- ============================================================================

INSERT INTO cities (
  id,
  name,
  country_code,
  timezone,
  boundary,
  population,
  climate_zone,
  reference_station_name,
  reference_station_location,
  reference_station_elevation
) VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid,
  'Bhubaneswar',
  'IN',
  'Asia/Kolkata',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.7500, 20.1800],
      [85.9500, 20.1800],
      [85.9500, 20.3800],
      [85.7500, 20.3800],
      [85.7500, 20.1800]
    ]]
  }'), 4326),
  1091000,  -- 2024 estimate
  'Aw',     -- Tropical savanna climate
  'Bhubaneswar Airport IMD',
  ST_SetSRID(ST_MakePoint(85.8178, 20.2444), 4326),
  45.0      -- meters ASL
)
ON CONFLICT (name, country_code) DO UPDATE 
SET 
  population = EXCLUDED.population,
  updated_at = CURRENT_TIMESTAMP;

-- ============================================================================
-- SEED: HEAT ZONES
-- ============================================================================

-- Get city ID
DO $$
DECLARE
  v_city_id UUID := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid;
BEGIN

-- Zone 1: Old Town (Lingaraj Temple area)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-OT', 'Old Town', 'Historic temple area with dense traditional buildings',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8250, 20.2350],
      [85.8450, 20.2350],
      [85.8450, 20.2550],
      [85.8250, 20.2550],
      [85.8250, 20.2350]
    ]]
  }'), 4326),
  'LCZ3', 'mixed_use',
  40.2, 35.0,
  0.18, 1800, 35.0,
  8.0, 5.0, 78.0,
  65.0, 9.0, 0.35,
  85000, 22.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 2: Unit-1 to Unit-4 (Planned residential)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-UN', 'Unit-1 to Unit-4', 'Planned residential areas with moderate density',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8150, 20.2650],
      [85.8350, 20.2650],
      [85.8350, 20.2850],
      [85.8150, 20.2850],
      [85.8150, 20.2650]
    ]]
  }'), 4326),
  'LCZ5', 'residential',
  38.5, 35.0,
  0.22, 1600, 28.0,
  15.0, 12.0, 62.0,
  48.0, 12.0, 0.52,
  92000, 18.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 3: Jaydev Nagar (Commercial/IT hub)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-JN', 'Jaydev Nagar', 'Commercial and IT hub with modern buildings',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8100, 20.2950],
      [85.8400, 20.2950],
      [85.8400, 20.3200],
      [85.8100, 20.3200],
      [85.8100, 20.2950]
    ]]
  }'), 4326),
  'LCZ4', 'commercial',
  41.5, 35.0,
  0.15, 2000, 50.0,
  5.0, 3.0, 85.0,
  55.0, 18.0, 0.40,
  45000, 12.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 4: Nandankanan Area (Green corridor)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-NK', 'Nandankanan', 'Zoo and forest area - green corridor',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8150, 20.3800],
      [85.8650, 20.3800],
      [85.8650, 20.4200],
      [85.8150, 20.4200],
      [85.8150, 20.3800]
    ]]
  }'), 4326),
  'LCZA', 'green_space',
  34.2, 35.0,
  0.18, 1200, 5.0,
  65.0, 75.0, 15.0,
  5.0, 4.0, 0.85,
  5000, 10.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 5: Saheed Nagar (Dense commercial)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-SN', 'Saheed Nagar', 'Dense commercial district with high traffic',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8400, 20.2850],
      [85.8650, 20.2850],
      [85.8650, 20.3100],
      [85.8400, 20.3100],
      [85.8400, 20.2850]
    ]]
  }'), 4326),
  'LCZ2', 'commercial',
  42.8, 35.0,
  0.12, 2200, 65.0,
  3.0, 2.0, 92.0,
  70.0, 15.0, 0.28,
  75000, 15.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 6: Chandrasekharpur (IT/Residential)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-CS', 'Chandrasekharpur', 'IT corridor with residential complexes',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8050, 20.3200],
      [85.8500, 20.3200],
      [85.8500, 20.3600],
      [85.8050, 20.3600],
      [85.8050, 20.3200]
    ]]
  }'), 4326),
  'LCZ5', 'mixed_use',
  39.5, 35.0,
  0.20, 1700, 40.0,
  12.0, 10.0, 68.0,
  52.0, 14.0, 0.48,
  120000, 16.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 7: Patia (Education hub)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-PT', 'Patia', 'Educational institutions and student housing',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8150, 20.3500],
      [85.8450, 20.3500],
      [85.8450, 20.3800],
      [85.8150, 20.3800],
      [85.8150, 20.3500]
    ]]
  }'), 4326),
  'LCZ6', 'institutional',
  37.8, 35.0,
  0.25, 1500, 25.0,
  18.0, 20.0, 55.0,
  40.0, 10.0, 0.60,
  65000, 8.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 8: Bapuji Nagar (Industrial)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-BN', 'Bapuji Nagar', 'Industrial and warehouse district',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8650, 20.2500],
      [85.9000, 20.2500],
      [85.9000, 20.2800],
      [85.8650, 20.2800],
      [85.8650, 20.2500]
    ]]
  }'), 4326),
  'LCZ8', 'industrial',
  43.5, 35.0,
  0.10, 2500, 80.0,
  2.0, 1.0, 95.0,
  60.0, 8.0, 0.45,
  35000, 20.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 9: Rasulgarh (Transport hub)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-RG', 'Rasulgarh', 'Major transport interchange and bus terminal',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.8700, 20.2750],
      [85.9000, 20.2750],
      [85.9000, 20.3050],
      [85.8700, 20.3050],
      [85.8700, 20.2750]
    ]]
  }'), 4326),
  'LCZ8', 'transportation',
  42.0, 35.0,
  0.08, 2100, 75.0,
  1.0, 0.5, 98.0,
  25.0, 5.0, 0.70,
  20000, 25.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

-- Zone 10: Khandagiri (Heritage + residential)
INSERT INTO heat_zones (
  city_id, code, name, description,
  geometry,
  local_climate_zone, land_use,
  baseline_temp_celsius, rural_reference_temp,
  albedo, thermal_admittance, anthropogenic_heat_flux,
  tree_canopy_percent, green_space_percent, impervious_surface_percent,
  building_coverage_ratio, avg_building_height, sky_view_factor,
  population, vulnerable_population_percent
) VALUES (
  v_city_id, 'BHU-KG', 'Khandagiri', 'Historic caves area with residential expansion',
  ST_SetSRID(ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[
      [85.7800, 20.2500],
      [85.8100, 20.2500],
      [85.8100, 20.2750],
      [85.7800, 20.2750],
      [85.7800, 20.2500]
    ]]
  }'), 4326),
  'LCZ6', 'mixed_use',
  37.5, 35.0,
  0.22, 1400, 22.0,
  22.0, 25.0, 48.0,
  38.0, 8.0, 0.62,
  55000, 19.0
)
ON CONFLICT (code, city_id) DO UPDATE 
SET baseline_temp_celsius = EXCLUDED.baseline_temp_celsius, updated_at = CURRENT_TIMESTAMP;

END $$;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

DO $$
DECLARE
  city_count INTEGER;
  zone_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO city_count FROM cities;
  SELECT COUNT(*) INTO zone_count FROM heat_zones;
  
  RAISE NOTICE 'Seed complete: % cities, % heat zones', city_count, zone_count;
  
  -- Verify spatial data
  IF EXISTS (
    SELECT 1 FROM heat_zones 
    WHERE ST_IsValid(geometry) = false
  ) THEN
    RAISE WARNING 'Some zone geometries are invalid!';
  ELSE
    RAISE NOTICE 'All zone geometries are valid ✓';
  END IF;
END $$;

-- Summary query
SELECT 
  code,
  name,
  ROUND(area_sqkm::numeric, 2) AS area_sqkm,
  local_climate_zone AS lcz,
  baseline_temp_celsius AS baseline_c,
  uhi_intensity AS uhi,
  ROUND(tree_canopy_percent::numeric, 0) AS tree_pct,
  population
FROM heat_zones
ORDER BY uhi_intensity DESC;
