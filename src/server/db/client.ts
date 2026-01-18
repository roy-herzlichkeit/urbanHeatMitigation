/**
 * PostgreSQL + PostGIS Database Client
 * 
 * Connection pooling and query execution for the Urban Heat Planner.
 * Uses node-postgres (pg) with connection pool for efficient resource usage.
 * 
 * Environment Variables:
 * - DATABASE_URL: Full connection string
 * - PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD: Individual params
 * - DATABASE_POOL_MIN, DATABASE_POOL_MAX: Pool size configuration
 */

import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

// ============================================================================
// CONFIGURATION
// ============================================================================

interface DatabaseConfig {
  connectionString?: string;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  ssl?: boolean | { rejectUnauthorized: boolean };
  max?: number;  // Maximum pool size
  min?: number;  // Minimum pool size
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

/**
 * Build database configuration from environment variables
 */
function buildConfig(): DatabaseConfig {
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Connection string takes precedence
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction ? { rejectUnauthorized: false } : false,
      max: parseInt(process.env.DATABASE_POOL_MAX || '10', 10),
      min: parseInt(process.env.DATABASE_POOL_MIN || '2', 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };
  }
  
  // Individual parameters
  return {
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432', 10),
    database: process.env.PGDATABASE || 'urban_heat_planner',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    ssl: isProduction ? { rejectUnauthorized: false } : false,
    max: parseInt(process.env.DATABASE_POOL_MAX || '10', 10),
    min: parseInt(process.env.DATABASE_POOL_MIN || '2', 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };
}

// ============================================================================
// CONNECTION POOL (Singleton)
// ============================================================================

// Global pool instance (survives hot reloads in development)
declare global {
  var __pgPool: Pool | undefined;
}

/**
 * Get or create the database connection pool
 */
function getPool(): Pool {
  if (!global.__pgPool) {
    const config = buildConfig();
    global.__pgPool = new Pool(config);
    
    // Log pool events in development
    if (process.env.NODE_ENV !== 'production') {
      global.__pgPool.on('connect', () => {
        console.log('[DB] New client connected to pool');
      });
      
      global.__pgPool.on('error', (err: Error) => {
        console.error('[DB] Unexpected error on idle client', err);
      });
    }
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('[DB] Closing pool...');
      await global.__pgPool?.end();
      process.exit(0);
    });
  }
  
  return global.__pgPool;
}

/**
 * The database connection pool
 */
export const pool = getPool();

// ============================================================================
// QUERY HELPERS
// ============================================================================

/**
 * Execute a parameterized query
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  const result = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DB] Query executed in ${duration}ms, rows: ${result.rowCount}`);
  }
  
  return result;
}

/**
 * Execute a query and return only the rows
 */
export async function queryRows<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await query<T>(text, params);
  return result.rows;
}

/**
 * Execute a query and return a single row (or null)
 */
export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const result = await query<T>(text, params);
  return result.rows[0] || null;
}

/**
 * Execute a query that returns a scalar value
 */
export async function queryScalar<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const row = await queryOne<Record<string, T>>(text, params);
  if (!row) return null;
  return Object.values(row)[0] ?? null;
}

// ============================================================================
// TRANSACTION SUPPORT
// ============================================================================

/**
 * Execute a function within a database transaction
 */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// ============================================================================
// SPATIAL QUERY HELPERS
// ============================================================================

/**
 * Build a PostGIS ST_MakePoint for a coordinate
 */
export function makePointSQL(lng: number, lat: number, srid: number = 4326): string {
  return `ST_SetSRID(ST_MakePoint(${lng}, ${lat}), ${srid})`;
}

/**
 * Build a PostGIS ST_MakeEnvelope for a bounding box
 */
export function makeBboxSQL(
  minLng: number,
  minLat: number,
  maxLng: number,
  maxLat: number,
  srid: number = 4326
): string {
  return `ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, ${srid})`;
}

/**
 * Build a PostGIS ST_GeomFromGeoJSON
 */
export function geomFromGeoJSON(geojson: object): string {
  return `ST_SetSRID(ST_GeomFromGeoJSON('${JSON.stringify(geojson)}'), 4326)`;
}

// ============================================================================
// HEALTH CHECK
// ============================================================================

/**
 * Check database connectivity
 */
export async function healthCheck(): Promise<{
  connected: boolean;
  postgisVersion?: string;
  poolSize?: number;
  error?: string;
}> {
  try {
    const result = await queryOne<{ version: string }>('SELECT PostGIS_Version() as version');
    
    return {
      connected: true,
      postgisVersion: result?.version,
      poolSize: pool.totalCount,
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Verify PostGIS installation and SRID 4326
 */
export async function verifyPostGIS(): Promise<{
  postgisInstalled: boolean;
  srid4326Available: boolean;
  version?: string;
  errors: string[];
}> {
  const errors: string[] = [];
  let postgisInstalled = false;
  let srid4326Available = false;
  let version: string | undefined;
  
  try {
    // Check PostGIS version
    const versionResult = await queryScalar<string>('SELECT PostGIS_Version()');
    if (versionResult) {
      postgisInstalled = true;
      version = versionResult;
    } else {
      errors.push('PostGIS extension not installed');
    }
  } catch (e) {
    errors.push(`PostGIS check failed: ${e instanceof Error ? e.message : 'Unknown'}`);
  }
  
  try {
    // Check SRID 4326
    const sridResult = await queryScalar<number>(
      'SELECT srid FROM spatial_ref_sys WHERE srid = 4326'
    );
    srid4326Available = sridResult === 4326;
    if (!srid4326Available) {
      errors.push('SRID 4326 (WGS84) not found in spatial_ref_sys');
    }
  } catch (e) {
    errors.push(`SRID check failed: ${e instanceof Error ? e.message : 'Unknown'}`);
  }
  
  return { postgisInstalled, srid4326Available, version, errors };
}

// ============================================================================
// EXPORTS
// ============================================================================

const dbClient = {
  pool,
  query,
  queryRows,
  queryOne,
  queryScalar,
  withTransaction,
  healthCheck,
  verifyPostGIS,
  makePointSQL,
  makeBboxSQL,
  geomFromGeoJSON,
};

export default dbClient;
