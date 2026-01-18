-- ============================================================================
-- PostGIS Verification Script
-- ============================================================================
-- Run this script to verify your PostGIS installation is correct
-- Execute with: psql -U postgres -d urban_heat_planner -f verify_postgis.sql
-- ============================================================================

\echo '=============================================='
\echo 'PostGIS Installation Verification'
\echo '=============================================='

-- 1. Check PostgreSQL version
\echo ''
\echo '1. PostgreSQL Version:'
SELECT version();

-- 2. Check PostGIS version
\echo ''
\echo '2. PostGIS Version:'
SELECT PostGIS_Full_Version();

-- 3. Verify PostGIS extension is installed
\echo ''
\echo '3. Installed Extensions:'
SELECT extname, extversion FROM pg_extension WHERE extname LIKE 'postgis%';

-- 4. Verify SRID 4326 (WGS84) exists
\echo ''
\echo '4. SRID 4326 (WGS84) Verification:'
SELECT srid, auth_name, auth_srid, proj4text 
FROM spatial_ref_sys 
WHERE srid = 4326;

-- 5. Test basic spatial functions
\echo ''
\echo '5. Spatial Function Tests:'

-- 5a. Create a point
\echo '   5a. Creating point at Bhubaneswar coordinates...'
SELECT ST_AsText(ST_SetSRID(ST_MakePoint(85.8314, 20.2961), 4326)) AS point_wkt;

-- 5b. Convert to GeoJSON
\echo '   5b. Converting to GeoJSON...'
SELECT ST_AsGeoJSON(ST_SetSRID(ST_MakePoint(85.8314, 20.2961), 4326))::json AS point_geojson;

-- 5c. Create a polygon (Bhubaneswar rough boundary)
\echo '   5c. Creating polygon...'
SELECT ST_AsText(
  ST_SetSRID(
    ST_MakePolygon(
      ST_GeomFromText('LINESTRING(85.75 20.18, 85.95 20.18, 85.95 20.38, 85.75 20.38, 85.75 20.18)')
    ),
    4326
  )
) AS polygon_wkt;

-- 5d. Calculate area in square kilometers
\echo '   5d. Calculating area...'
SELECT ROUND(
  ST_Area(
    ST_SetSRID(
      ST_MakePolygon(
        ST_GeomFromText('LINESTRING(85.75 20.18, 85.95 20.18, 85.95 20.38, 85.75 20.38, 85.75 20.18)')
      ),
      4326
    )::geography
  ) / 1000000, 
  2
) AS area_sqkm;

-- 5e. Test distance calculation (meters)
\echo '   5e. Distance calculation...'
SELECT ROUND(
  ST_Distance(
    ST_SetSRID(ST_MakePoint(85.8314, 20.2961), 4326)::geography,
    ST_SetSRID(ST_MakePoint(85.8500, 20.3000), 4326)::geography
  ),
  0
) AS distance_meters;

-- 5f. Test ST_Contains
\echo '   5f. Testing ST_Contains...'
SELECT ST_Contains(
  ST_SetSRID(
    ST_MakePolygon(
      ST_GeomFromText('LINESTRING(85.75 20.18, 85.95 20.18, 85.95 20.38, 85.75 20.38, 85.75 20.18)')
    ),
    4326
  ),
  ST_SetSRID(ST_MakePoint(85.8314, 20.2961), 4326)
) AS point_in_polygon;

-- 6. Verify GIST index support
\echo ''
\echo '6. GIST Index Support:'
SELECT 'GIST index available' AS status
WHERE EXISTS (SELECT 1 FROM pg_am WHERE amname = 'gist');

-- 7. Check available PostGIS functions (sample)
\echo ''
\echo '7. Sample PostGIS Functions (first 15):'
SELECT proname AS function_name
FROM pg_proc 
WHERE proname LIKE 'st_%' 
ORDER BY proname
LIMIT 15;

-- 8. Test GeoJSON roundtrip
\echo ''
\echo '8. GeoJSON Roundtrip Test:'
WITH geojson AS (
  SELECT '{"type":"Polygon","coordinates":[[[85.82,20.23],[85.84,20.23],[85.84,20.25],[85.82,20.25],[85.82,20.23]]]}'::json AS input
)
SELECT 
  input AS original,
  ST_AsGeoJSON(ST_SetSRID(ST_GeomFromGeoJSON(input::text), 4326))::json AS roundtrip,
  ST_Equals(
    ST_SetSRID(ST_GeomFromGeoJSON(input::text), 4326),
    ST_GeomFromGeoJSON(ST_AsGeoJSON(ST_SetSRID(ST_GeomFromGeoJSON(input::text), 4326)))
  ) AS geometries_equal
FROM geojson;

-- 9. Check if tables exist (after migration)
\echo ''
\echo '9. Schema Tables (if migrated):'
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 10. Check spatial indexes (if migrated)
\echo ''
\echo '10. Spatial Indexes (if migrated):'
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE schemaname = 'public' 
  AND indexdef LIKE '%gist%';

-- Summary
\echo ''
\echo '=============================================='
\echo 'Verification Complete!'
\echo ''
\echo 'If all tests passed, PostGIS is properly configured.'
\echo 'You can now run the migrations:'
\echo '  psql -U postgres -d urban_heat_planner -f migrations/001_init_postgis.sql'
\echo '=============================================='
