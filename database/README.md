# Urban Heat Island Database - PostgreSQL + PostGIS Setup

## Overview

This directory contains the spatial database backend for the Urban Heat Island Mitigation Planner. The database serves as the city's **thermal intelligence layer**, storing geospatial data for zones, land cover, interventions, and simulation results.

## Prerequisites

- **PostgreSQL 15+** (14 minimum, 15+ recommended)
- **PostGIS 3.3+** (spatial extension)
- **Docker** (recommended for local development)

---

## Quick Start (Docker - Recommended)

### 1. Start PostgreSQL with PostGIS

```bash
# From the database directory
docker-compose up -d

# Verify container is running
docker ps | grep urban-heat-db
```

### 2. Verify PostGIS Installation

```bash
# Connect to the database
docker exec -it urban-heat-db psql -U postgres -d urban_heat_planner

# Run verification queries (see below)
```

### 3. Run Migrations

```bash
# Apply all migrations
npm run db:migrate

# Or manually with psql
cat migrations/*.sql | docker exec -i urban-heat-db psql -U postgres -d urban_heat_planner
```

---

## Manual Installation (Without Docker)

### Windows

1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. During installation, select "Stack Builder" to install PostGIS
3. Or install PostGIS separately from https://postgis.net/install/

### macOS

```bash
# Using Homebrew
brew install postgresql@15 postgis

# Start PostgreSQL
brew services start postgresql@15
```

### Ubuntu/Debian

```bash
# Add PostgreSQL repository
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update

# Install PostgreSQL and PostGIS
sudo apt install postgresql-15 postgresql-15-postgis-3

# Start PostgreSQL
sudo systemctl start postgresql
```

---

## Database Creation

```sql
-- Connect as superuser
psql -U postgres

-- Create database
CREATE DATABASE urban_heat_planner
  WITH ENCODING = 'UTF8'
       LC_COLLATE = 'en_US.UTF-8'
       LC_CTYPE = 'en_US.UTF-8'
       TEMPLATE = template0;

-- Connect to the new database
\c urban_heat_planner

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- For text search

-- Set default SRID
ALTER DATABASE urban_heat_planner SET search_path TO public, topology;
```

---

## PostGIS Verification Queries

Run these SQL commands to verify your PostGIS installation:

```sql
-- 1. Check PostGIS version
SELECT PostGIS_Full_Version();

-- 2. Verify SRID 4326 (WGS84) is available
SELECT srid, srtext 
FROM spatial_ref_sys 
WHERE srid = 4326;

-- 3. Test spatial functions
SELECT ST_AsText(
  ST_SetSRID(
    ST_MakePoint(85.8314, 20.2961),  -- Bhubaneswar coordinates
    4326
  )
);

-- 4. Test GeoJSON conversion
SELECT ST_AsGeoJSON(
  ST_SetSRID(
    ST_MakePoint(85.8314, 20.2961),
    4326
  )
)::json;

-- 5. Test polygon creation and area calculation
SELECT 
  ST_Area(
    ST_SetSRID(
      ST_MakePolygon(
        ST_GeomFromText('LINESTRING(85.82 20.29, 85.84 20.29, 85.84 20.31, 85.82 20.31, 85.82 20.29)')
      ),
      4326
    )::geography
  ) / 1000000 AS area_sqkm;

-- 6. Verify spatial indexing capability (GIST)
SELECT 'GIST index support available' 
WHERE EXISTS (
  SELECT 1 FROM pg_am WHERE amname = 'gist'
);

-- 7. List all PostGIS functions (sample)
SELECT proname 
FROM pg_proc 
WHERE proname LIKE 'st_%' 
LIMIT 20;
```

Expected output for version check:
```
POSTGIS="3.3.x" [EXTENSION] PGSQL="150" GEOS="3.11.x" PROJ="9.x.x" LIBXML="2.x" LIBJSON="0.x" LIBPROTOBUF="1.x" WAGYU="0.5.0"
```

---

## Schema Overview

### Core Tables

| Table | Description | Spatial Index |
|-------|-------------|---------------|
| `cities` | Top-level city entities | `boundary` |
| `heat_zones` | Neighborhood thermal analysis units | `geometry` |
| `land_cover_patches` | Fine-grained land cover | `geometry` |
| `green_assets` | Trees, parks, green roofs | `geometry` |
| `thermal_measurements` | Temperature observations | `location` |
| `interventions` | Proposed cooling interventions | `target_area` |
| `simulations` | Cached simulation results | - |

### Spatial Reference System

All geometry columns use **SRID 4326 (WGS84)**:
- Standard GPS coordinate system
- GeoJSON compatible
- Global coverage
- Units: degrees (longitude, latitude)

For area/distance calculations, geometries are cast to `geography` type which uses meters.

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Database connection
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/urban_heat_planner
PGHOST=localhost
PGPORT=5432
PGDATABASE=urban_heat_planner
PGUSER=postgres
PGPASSWORD=postgres

# Connection pool settings
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
```

---

## Connection from Next.js

The database client is configured in `src/server/db/`. See:
- `client.ts` - Connection pool setup
- `queries/` - Typed query functions
- `migrations/` - Schema migrations

---

## Useful PostGIS Commands

```sql
-- Find zones within 1km of a point
SELECT name FROM heat_zones
WHERE ST_DWithin(
  geometry::geography,
  ST_SetSRID(ST_MakePoint(85.8314, 20.2961), 4326)::geography,
  1000  -- meters
);

-- Calculate centroid of a zone
SELECT ST_AsGeoJSON(ST_Centroid(geometry))::json
FROM heat_zones
WHERE code = 'BHU-OT';

-- Find overlapping zones
SELECT a.name, b.name
FROM heat_zones a, heat_zones b
WHERE a.id < b.id
  AND ST_Intersects(a.geometry, b.geometry);

-- Calculate total green cover area
SELECT SUM(ST_Area(geometry::geography)) / 1000000 AS green_sqkm
FROM land_cover_patches
WHERE land_cover_type IN ('grass', 'trees_deciduous', 'trees_evergreen');
```

---

## Troubleshooting

### PostGIS extension not found

```sql
-- Check available extensions
SELECT * FROM pg_available_extensions WHERE name LIKE 'postgis%';

-- If not listed, PostGIS needs to be installed at the OS level
```

### Permission denied creating extension

```sql
-- Grant superuser or extension creation privilege
ALTER USER your_user WITH SUPERUSER;
-- Or more restrictive:
GRANT CREATE ON DATABASE urban_heat_planner TO your_user;
```

### Slow spatial queries

```sql
-- Ensure spatial indexes exist
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE indexdef LIKE '%gist%';

-- Analyze tables after bulk inserts
ANALYZE heat_zones;
ANALYZE land_cover_patches;

-- Check query plan
EXPLAIN ANALYZE SELECT * FROM heat_zones 
WHERE ST_Intersects(geometry, ST_MakeEnvelope(85.8, 20.2, 85.9, 20.3, 4326));
```

---

## Next Steps

1. Run migrations: `npm run db:migrate`
2. Seed data: `npm run db:seed`
3. Start development: `npm run dev`
