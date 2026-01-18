-- ============================================================================
-- Urban Heat Island Mitigation Planner - Database Initialization
-- Migration 001: Setup PostGIS and Core Schema
-- ============================================================================
-- 
-- SRID 4326 (WGS84) is used for all geometry columns
-- All spatial columns have GIST indexes for query performance
-- 
-- Run order: This must be the first migration
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================================
-- VERIFICATION QUERIES (Run these to confirm setup)
-- ============================================================================

-- Verify PostGIS installation
DO $$
DECLARE
  postgis_ver TEXT;
BEGIN
  SELECT PostGIS_Version() INTO postgis_ver;
  RAISE NOTICE 'PostGIS Version: %', postgis_ver;
  
  IF postgis_ver IS NULL THEN
    RAISE EXCEPTION 'PostGIS extension not properly installed';
  END IF;
END $$;

-- Verify SRID 4326 exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM spatial_ref_sys WHERE srid = 4326) THEN
    RAISE EXCEPTION 'SRID 4326 (WGS84) not found in spatial_ref_sys';
  END IF;
  RAISE NOTICE 'SRID 4326 (WGS84) verified ✓';
END $$;

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

-- Köppen climate classification
CREATE TYPE koppen_climate AS ENUM (
  'Af',   -- Tropical rainforest
  'Am',   -- Tropical monsoon
  'Aw',   -- Tropical savanna
  'BWh',  -- Hot desert
  'BWk',  -- Cold desert
  'BSh',  -- Hot semi-arid
  'BSk',  -- Cold semi-arid
  'Cfa',  -- Humid subtropical
  'Cfb',  -- Oceanic
  'Csa',  -- Hot-summer Mediterranean
  'Csb',  -- Warm-summer Mediterranean
  'Cwa',  -- Monsoon-influenced humid subtropical
  'Cwb',  -- Subtropical highland
  'Dfa',  -- Hot-summer humid continental
  'Dfb',  -- Warm-summer humid continental
  'Dfc',  -- Subarctic
  'Dwa',  -- Monsoon hot-summer humid continental
  'Dwb',  -- Monsoon warm-summer humid continental
  'ET',   -- Tundra
  'EF'    -- Ice cap
);

-- Local Climate Zone (Stewart & Oke, 2012)
CREATE TYPE local_climate_zone AS ENUM (
  'LCZ1',   -- Compact high-rise
  'LCZ2',   -- Compact mid-rise
  'LCZ3',   -- Compact low-rise
  'LCZ4',   -- Open high-rise
  'LCZ5',   -- Open mid-rise
  'LCZ6',   -- Open low-rise
  'LCZ7',   -- Lightweight low-rise
  'LCZ8',   -- Large low-rise
  'LCZ9',   -- Sparsely built
  'LCZ10',  -- Heavy industry
  'LCZA',   -- Dense trees
  'LCZB',   -- Scattered trees
  'LCZC',   -- Bush/scrub
  'LCZD',   -- Low plants
  'LCZE',   -- Bare rock/paved
  'LCZF',   -- Bare soil/sand
  'LCZG'    -- Water
);

-- Land use classification
CREATE TYPE land_use_type AS ENUM (
  'residential',
  'commercial',
  'industrial',
  'institutional',
  'recreational',
  'transportation',
  'water_body',
  'green_space',
  'mixed_use',
  'agricultural'
);

-- Land cover classification
CREATE TYPE land_cover_type AS ENUM (
  'asphalt',
  'concrete',
  'building_roof_dark',
  'building_roof_light',
  'building_roof_green',
  'grass',
  'trees_deciduous',
  'trees_evergreen',
  'shrubs',
  'bare_soil',
  'water',
  'sand',
  'gravel',
  'solar_panels'
);

-- Data source type
CREATE TYPE data_source_type AS ENUM (
  'satellite_landsat',
  'satellite_sentinel',
  'satellite_modis',
  'aerial_imagery',
  'ground_survey',
  'openstreetmap',
  'municipal_gis',
  'model_derived',
  'manual_digitization'
);

-- Intervention type
CREATE TYPE intervention_type AS ENUM (
  'tree_planting',
  'cool_roof',
  'cool_pavement',
  'green_roof',
  'green_wall',
  'water_feature',
  'shade_structure',
  'urban_park',
  'permeable_surface'
);

-- Intervention status
CREATE TYPE intervention_status AS ENUM (
  'proposed',
  'planned',
  'approved',
  'in_progress',
  'completed',
  'rejected',
  'cancelled'
);

-- Simulation status
CREATE TYPE simulation_status AS ENUM (
  'pending',
  'running',
  'completed',
  'failed',
  'cached'
);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to validate geometry is in SRID 4326
CREATE OR REPLACE FUNCTION validate_srid_4326()
RETURNS TRIGGER AS $$
BEGIN
  -- Check all geometry columns
  IF TG_TABLE_NAME = 'cities' AND ST_SRID(NEW.boundary) != 4326 THEN
    RAISE EXCEPTION 'Geometry must use SRID 4326 (WGS84)';
  END IF;
  
  IF TG_TABLE_NAME = 'heat_zones' AND ST_SRID(NEW.geometry) != 4326 THEN
    RAISE EXCEPTION 'Geometry must use SRID 4326 (WGS84)';
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to calculate UHI intensity
CREATE OR REPLACE FUNCTION calculate_uhi_intensity(
  baseline_temp NUMERIC,
  rural_ref_temp NUMERIC
) RETURNS NUMERIC AS $$
BEGIN
  RETURN ROUND((baseline_temp - rural_ref_temp)::NUMERIC, 1);
END;
$$ language 'plpgsql' IMMUTABLE;

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Cities table (top-level entity)
CREATE TABLE IF NOT EXISTS cities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  country_code CHAR(2) NOT NULL,
  timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
  
  -- Geometry (SRID 4326)
  boundary GEOMETRY(POLYGON, 4326) NOT NULL,
  centroid GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_Centroid(boundary)) STORED,
  area_sqkm NUMERIC GENERATED ALWAYS AS (ST_Area(boundary::geography) / 1000000) STORED,
  
  -- Metadata
  population INTEGER,
  climate_zone koppen_climate,
  
  -- Reference meteorological station (for rural baseline)
  reference_station_id VARCHAR(50),
  reference_station_name VARCHAR(255),
  reference_station_location GEOMETRY(POINT, 4326),
  reference_station_elevation NUMERIC,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT cities_name_country_unique UNIQUE (name, country_code)
);

-- Heat Zones table (neighborhood-scale thermal analysis units)
CREATE TABLE IF NOT EXISTS heat_zones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  
  -- Identification
  code VARCHAR(20) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Geometry (SRID 4326)
  geometry GEOMETRY(POLYGON, 4326) NOT NULL,
  centroid GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_Centroid(geometry)) STORED,
  area_sqkm NUMERIC GENERATED ALWAYS AS (ST_Area(geometry::geography) / 1000000) STORED,
  
  -- Classification
  local_climate_zone local_climate_zone NOT NULL,
  land_use land_use_type NOT NULL,
  
  -- Thermal properties
  baseline_temp_celsius NUMERIC(4,1) NOT NULL,
  rural_reference_temp NUMERIC(4,1) NOT NULL DEFAULT 35.0,
  uhi_intensity NUMERIC(3,1) GENERATED ALWAYS AS (
    calculate_uhi_intensity(baseline_temp_celsius, rural_reference_temp)
  ) STORED,
  albedo NUMERIC(3,2) DEFAULT 0.20,
  thermal_admittance NUMERIC(6,0) DEFAULT 1500,
  anthropogenic_heat_flux NUMERIC(5,1) DEFAULT 20.0,
  
  -- Physical properties
  tree_canopy_percent NUMERIC(5,2) DEFAULT 0 CHECK (tree_canopy_percent BETWEEN 0 AND 100),
  green_space_percent NUMERIC(5,2) DEFAULT 0 CHECK (green_space_percent BETWEEN 0 AND 100),
  impervious_surface_percent NUMERIC(5,2) DEFAULT 50 CHECK (impervious_surface_percent BETWEEN 0 AND 100),
  building_coverage_ratio NUMERIC(5,2) DEFAULT 30 CHECK (building_coverage_ratio BETWEEN 0 AND 100),
  avg_building_height NUMERIC(5,1) DEFAULT 10,
  sky_view_factor NUMERIC(3,2) DEFAULT 0.50 CHECK (sky_view_factor BETWEEN 0 AND 1),
  cool_surface_percent NUMERIC(5,2) DEFAULT 0 CHECK (cool_surface_percent BETWEEN 0 AND 100),
  
  -- Demographics
  population INTEGER DEFAULT 0,
  population_density NUMERIC GENERATED ALWAYS AS (
    CASE WHEN ST_Area(geometry::geography) > 0 
         THEN population / (ST_Area(geometry::geography) / 1000000)
         ELSE 0 
    END
  ) STORED,
  vulnerable_population_percent NUMERIC(5,2) DEFAULT 15,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT heat_zones_code_city_unique UNIQUE (code, city_id)
);

-- Land Cover Patches table (fine-grained land cover)
CREATE TABLE IF NOT EXISTS land_cover_patches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  heat_zone_id UUID NOT NULL REFERENCES heat_zones(id) ON DELETE CASCADE,
  
  -- Geometry
  geometry GEOMETRY(POLYGON, 4326) NOT NULL,
  area_sqm NUMERIC GENERATED ALWAYS AS (ST_Area(geometry::geography)) STORED,
  
  -- Classification
  land_cover_type land_cover_type NOT NULL,
  
  -- Radiative properties
  albedo NUMERIC(3,2) NOT NULL DEFAULT 0.20,
  emissivity NUMERIC(3,2) NOT NULL DEFAULT 0.90,
  thermal_conductivity NUMERIC(5,2),
  heat_capacity NUMERIC(8,0),
  
  -- Observed data
  surface_temp_celsius NUMERIC(4,1),
  data_source data_source_type NOT NULL DEFAULT 'model_derived',
  observed_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Green Assets table (trees, parks, green infrastructure)
CREATE TABLE IF NOT EXISTS green_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  heat_zone_id UUID NOT NULL REFERENCES heat_zones(id) ON DELETE CASCADE,
  
  -- Identification
  asset_type VARCHAR(50) NOT NULL,
  name VARCHAR(255),
  
  -- Geometry (can be point for trees, polygon for parks)
  geometry GEOMETRY(GEOMETRY, 4326) NOT NULL,
  area_sqm NUMERIC,
  
  -- Properties
  canopy_diameter NUMERIC(5,1),  -- For trees (meters)
  tree_species VARCHAR(100),
  estimated_age INTEGER,
  leaf_area_index NUMERIC(3,1),
  cooling_potential_celsius NUMERIC(3,1),
  
  -- Condition
  health_status VARCHAR(20) DEFAULT 'good',
  last_maintained_at TIMESTAMPTZ,
  
  -- Data source
  data_source data_source_type NOT NULL DEFAULT 'municipal_gis',
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Thermal Measurements table (temperature observations)
CREATE TABLE IF NOT EXISTS thermal_measurements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  heat_zone_id UUID REFERENCES heat_zones(id) ON DELETE SET NULL,
  
  -- Location
  location GEOMETRY(POINT, 4326) NOT NULL,
  elevation NUMERIC(6,1),
  
  -- Measurement
  temperature_celsius NUMERIC(4,1) NOT NULL,
  humidity_percent NUMERIC(5,2),
  wind_speed_ms NUMERIC(4,1),
  
  -- Context
  measurement_type VARCHAR(50) NOT NULL,  -- 'surface', 'air_2m', 'air_10m', etc.
  data_source data_source_type NOT NULL,
  
  -- Time
  measured_at TIMESTAMPTZ NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes for time-series queries
  CONSTRAINT thermal_measurements_time_check CHECK (measured_at <= CURRENT_TIMESTAMP + INTERVAL '1 day')
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Spatial indexes (GIST)
CREATE INDEX IF NOT EXISTS cities_boundary_gist_idx 
  ON cities USING GIST (boundary);

CREATE INDEX IF NOT EXISTS cities_centroid_gist_idx 
  ON cities USING GIST (centroid);

CREATE INDEX IF NOT EXISTS heat_zones_geometry_gist_idx 
  ON heat_zones USING GIST (geometry);

CREATE INDEX IF NOT EXISTS heat_zones_centroid_gist_idx 
  ON heat_zones USING GIST (centroid);

CREATE INDEX IF NOT EXISTS land_cover_patches_geometry_gist_idx 
  ON land_cover_patches USING GIST (geometry);

CREATE INDEX IF NOT EXISTS green_assets_geometry_gist_idx 
  ON green_assets USING GIST (geometry);

CREATE INDEX IF NOT EXISTS thermal_measurements_location_gist_idx 
  ON thermal_measurements USING GIST (location);

-- Foreign key indexes
CREATE INDEX IF NOT EXISTS heat_zones_city_id_idx 
  ON heat_zones (city_id);

CREATE INDEX IF NOT EXISTS land_cover_patches_zone_id_idx 
  ON land_cover_patches (heat_zone_id);

CREATE INDEX IF NOT EXISTS green_assets_zone_id_idx 
  ON green_assets (heat_zone_id);

CREATE INDEX IF NOT EXISTS thermal_measurements_zone_id_idx 
  ON thermal_measurements (heat_zone_id);

-- Query optimization indexes
CREATE INDEX IF NOT EXISTS heat_zones_lcz_idx 
  ON heat_zones (local_climate_zone);

CREATE INDEX IF NOT EXISTS heat_zones_uhi_idx 
  ON heat_zones (uhi_intensity DESC);

CREATE INDEX IF NOT EXISTS thermal_measurements_time_idx 
  ON thermal_measurements (measured_at DESC);

CREATE INDEX IF NOT EXISTS land_cover_type_idx 
  ON land_cover_patches (land_cover_type);

-- Text search indexes (for name lookups)
CREATE INDEX IF NOT EXISTS cities_name_trgm_idx 
  ON cities USING GIN (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS heat_zones_name_trgm_idx 
  ON heat_zones USING GIN (name gin_trgm_ops);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-update timestamps
CREATE TRIGGER cities_updated_at
  BEFORE UPDATE ON cities
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER heat_zones_updated_at
  BEFORE UPDATE ON heat_zones
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER green_assets_updated_at
  BEFORE UPDATE ON green_assets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Final verification
DO $$
DECLARE
  table_count INTEGER;
  index_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO table_count 
  FROM information_schema.tables 
  WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE';
  
  SELECT COUNT(*) INTO index_count 
  FROM pg_indexes 
  WHERE schemaname = 'public';
  
  RAISE NOTICE 'Migration 001 complete: % tables, % indexes created', table_count, index_count;
END $$;
