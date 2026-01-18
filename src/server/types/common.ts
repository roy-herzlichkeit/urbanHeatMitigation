/**
 * Common type definitions used across the backend
 * These are the data contracts between layers
 */

// ============================================================================
// RESULT TYPES - Standardized response wrapper
// ============================================================================

export type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

export interface ServiceError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// ============================================================================
// COORDINATE & GEOGRAPHIC TYPES
// ============================================================================

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface BoundingBox {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface GeoPoint extends Coordinates {
  elevation?: number; // meters above sea level
}

// ============================================================================
// TIME & DATE TYPES
// ============================================================================

export type Season = 'summer' | 'monsoon' | 'winter';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface SimulationTimeContext {
  season: Season;
  timeOfDay: TimeOfDay;
  month: number; // 1-12
  hour: number;  // 0-23
}

// ============================================================================
// MEASUREMENT TYPES
// ============================================================================

export interface Temperature {
  value: number;
  unit: 'celsius' | 'fahrenheit';
}

export interface Percentage {
  value: number; // 0-100
}

export interface Area {
  value: number;
  unit: 'sqm' | 'sqkm' | 'hectare';
}

// ============================================================================
// METADATA TYPES
// ============================================================================

export interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

export interface Identifiable {
  id: string;
}

export interface Named {
  name: string;
  description?: string;
}

// ============================================================================
// PAGINATION & FILTERING
// ============================================================================

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
