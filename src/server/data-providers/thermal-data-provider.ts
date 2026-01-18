/**
 * Thermal Data Provider Interface
 * 
 * ============================================================================
 * ABSTRACTION FOR SATELLITE & SENSOR DATA
 * ============================================================================
 * 
 * This module abstracts satellite data access behind a clean interface,
 * allowing easy swapping between:
 * - Mock data (for hackathon/development)
 * - Real satellite APIs (Landsat, Sentinel, MODIS)
 * - Local sensor networks
 * - Commercial thermal imagery providers
 * 
 * ============================================================================
 * EXTENSION POINT: Implementing New Data Providers
 * ============================================================================
 * 
 * To add a new data source:
 * 
 * 1. Implement the ThermalDataProvider interface
 * 2. Register in the provider factory
 * 3. Configure API credentials in environment
 * 
 * Example:
 * 
 *   class LandsatProvider implements ThermalDataProvider {
 *     async getThermalData(request: ThermalDataRequest): Promise<ThermalDataResponse> {
 *       // Call Landsat API
 *       const rawData = await fetch(`https://earthexplorer.usgs.gov/...`);
 *       // Transform to standard format
 *       return transformLandsatResponse(rawData);
 *     }
 *   }
 */

import type { GeoJSONFeatureCollection } from '../types/geo-model';

// ============================================================================
// DATA PROVIDER INTERFACE
// ============================================================================

/**
 * Request for thermal data
 */
export interface ThermalDataRequest {
  /** Bounding box [minLon, minLat, maxLon, maxLat] */
  readonly boundingBox: readonly [number, number, number, number];
  
  /** Center point [lon, lat] */
  readonly center?: readonly [number, number];
  
  /** Date range for data */
  readonly dateRange: {
    readonly start: Date;
    readonly end: Date;
  };
  
  /** Preferred resolution in meters */
  readonly resolutionMeters?: number;
  
  /** Time of day preference */
  readonly timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night' | 'any';
  
  /** Cloud cover threshold (0-100) */
  readonly maxCloudCoverPercent?: number;
  
  /** Specific zones to get data for */
  readonly zoneIds?: ReadonlyArray<string>;
}

/**
 * Response with thermal data
 */
export interface ThermalDataResponse {
  /** Provider identifier */
  readonly provider: string;
  
  /** Data quality indicator */
  readonly dataQuality: 'high' | 'medium' | 'low';
  
  /** Acquisition timestamp */
  readonly acquisitionDate: Date;
  
  /** Resolution in meters */
  readonly resolutionMeters: number;
  
  /** Cloud cover percentage */
  readonly cloudCoverPercent: number;
  
  /** Thermal data points */
  readonly thermalData: ThermalDataPoint[];
  
  /** GeoJSON representation (optional) */
  readonly geoJson?: GeoJSONFeatureCollection;
  
  /** Metadata */
  readonly metadata: ThermalDataMetadata;
}

/**
 * Single thermal data point
 */
export interface ThermalDataPoint {
  /** Location [lon, lat] */
  readonly coordinates: readonly [number, number];
  
  /** Land surface temperature in Celsius */
  readonly surfaceTemperatureCelsius: number;
  
  /** Air temperature estimate in Celsius (if available) */
  readonly airTemperatureCelsius?: number;
  
  /** UHI intensity estimate */
  readonly uhiIntensity?: number;
  
  /** Emissivity value */
  readonly emissivity?: number;
  
  /** NDVI (vegetation index) */
  readonly ndvi?: number;
  
  /** Zone ID (if matched to a zone) */
  readonly zoneId?: string;
}

/**
 * Metadata about the thermal data
 */
export interface ThermalDataMetadata {
  /** Data source name */
  readonly sourceName: string;
  
  /** Sensor/satellite name */
  readonly sensorName: string;
  
  /** Processing level */
  readonly processingLevel: string;
  
  /** Coordinate reference system */
  readonly crs: string;
  
  /** Units */
  readonly temperatureUnit: 'celsius' | 'kelvin' | 'fahrenheit';
  
  /** Accuracy estimate */
  readonly accuracyEstimate: string;
  
  /** Data license */
  readonly license: string;
  
  /** Attribution requirement */
  readonly attribution: string;
}

/**
 * Main interface for thermal data providers
 * 
 * EXTENSION POINT: Implement this interface to add new data sources
 */
export interface ThermalDataProvider {
  /** Provider identifier */
  readonly providerId: string;
  
  /** Provider display name */
  readonly providerName: string;
  
  /** Check if provider is available */
  isAvailable(): Promise<boolean>;
  
  /** Get thermal data for a region */
  getThermalData(request: ThermalDataRequest): Promise<ThermalDataResponse>;
  
  /** Get available date range */
  getAvailableDateRange(): Promise<{ start: Date; end: Date }>;
  
  /** Get supported resolutions */
  getSupportedResolutions(): Promise<number[]>;
}

// ============================================================================
// MOCK PROVIDER IMPLEMENTATION (HACKATHON)
// ============================================================================

/**
 * Mock thermal data provider for development and demos
 * 
 * Generates realistic synthetic data based on:
 * - Time of day
 * - Land cover type (inferred from location)
 * - Typical UHI patterns
 */
export class MockThermalDataProvider implements ThermalDataProvider {
  readonly providerId = 'mock';
  readonly providerName = 'Mock Thermal Data (Development)';
  
  async isAvailable(): Promise<boolean> {
    return true;
  }
  
  async getThermalData(request: ThermalDataRequest): Promise<ThermalDataResponse> {
    const [minLon, minLat, maxLon, maxLat] = request.boundingBox;
    const gridSize = 20; // 20x20 grid
    
    const lonStep = (maxLon - minLon) / gridSize;
    const latStep = (maxLat - minLat) / gridSize;
    
    const thermalData: ThermalDataPoint[] = [];
    
    // Generate grid of thermal data points
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const lon = minLon + (i + 0.5) * lonStep;
        const lat = minLat + (j + 0.5) * latStep;
        
        // Generate realistic temperature based on position
        const baseTemp = 32 + Math.random() * 3; // 32-35°C base
        const distanceFromCenter = this.distanceFromCenter(
          lon, lat, 
          (minLon + maxLon) / 2, 
          (minLat + maxLat) / 2
        );
        
        // UHI effect: warmer in center
        const uhiEffect = Math.max(0, 4 - distanceFromCenter * 0.5);
        
        // Add some random variation
        const randomVariation = (Math.random() - 0.5) * 2;
        
        const surfaceTemp = baseTemp + uhiEffect + randomVariation;
        
        thermalData.push({
          coordinates: [lon, lat] as const,
          surfaceTemperatureCelsius: Math.round(surfaceTemp * 10) / 10,
          airTemperatureCelsius: Math.round((surfaceTemp - 3) * 10) / 10,
          uhiIntensity: Math.round(uhiEffect * 10) / 10,
          ndvi: Math.max(0, Math.min(1, 0.5 - uhiEffect * 0.08 + Math.random() * 0.2)),
        });
      }
    }
    
    return {
      provider: this.providerId,
      dataQuality: 'medium',
      acquisitionDate: new Date(),
      resolutionMeters: 100,
      cloudCoverPercent: 5,
      thermalData,
      metadata: {
        sourceName: 'Mock Generator',
        sensorName: 'Synthetic',
        processingLevel: 'L2',
        crs: 'EPSG:4326',
        temperatureUnit: 'celsius',
        accuracyEstimate: '±1.5°C',
        license: 'Development Use Only',
        attribution: 'Urban Heat Planner Mock Data',
      },
    };
  }
  
  async getAvailableDateRange(): Promise<{ start: Date; end: Date }> {
    const now = new Date();
    const oneYearAgo = new Date(now);
    oneYearAgo.setFullYear(now.getFullYear() - 1);
    return { start: oneYearAgo, end: now };
  }
  
  async getSupportedResolutions(): Promise<number[]> {
    return [30, 100, 500, 1000];
  }
  
  private distanceFromCenter(
    lon: number, lat: number, 
    centerLon: number, centerLat: number
  ): number {
    // Simple Euclidean distance (sufficient for small areas)
    const dLon = (lon - centerLon) * 111 * Math.cos(lat * Math.PI / 180);
    const dLat = (lat - centerLat) * 111;
    return Math.sqrt(dLon * dLon + dLat * dLat);
  }
}

// ============================================================================
// BHUBANESWAR-SPECIFIC MOCK DATA
// ============================================================================

/**
 * Bhubaneswar-specific thermal data provider
 * 
 * Generates realistic data for Bhubaneswar, India based on:
 * - Known heat island patterns
 * - Typical summer temperatures (35-45°C)
 * - Land use patterns (Old Town vs. new developments)
 */
export class BhubaneswarMockProvider implements ThermalDataProvider {
  readonly providerId = 'bhubaneswar-mock';
  readonly providerName = 'Bhubaneswar Mock Data';
  
  // Known hotspot areas (approximate coordinates)
  private readonly hotspots = [
    { name: 'Bapuji Nagar', center: [85.8245, 20.2961], intensity: 4.5 },
    { name: 'Rasulgarh', center: [85.8515, 20.2903], intensity: 4.2 },
    { name: 'Mancheswar Industrial', center: [85.8408, 20.3103], intensity: 5.0 },
    { name: 'Chandrasekharpur', center: [85.8185, 20.3252], intensity: 3.5 },
    { name: 'Saheed Nagar', center: [85.8432, 20.2847], intensity: 3.8 },
  ];
  
  // Cooler green areas
  private readonly greenAreas = [
    { name: 'Ekamra Kanan', center: [85.8177, 20.2681], cooling: 2.5 },
    { name: 'Forest Park', center: [85.8295, 20.2758], cooling: 3.0 },
    { name: 'Regional Plant Resource Centre', center: [85.8108, 20.2461], cooling: 3.5 },
    { name: 'Nandankanan Area', center: [85.8243, 20.3951], cooling: 4.0 },
  ];
  
  async isAvailable(): Promise<boolean> {
    return true;
  }
  
  async getThermalData(request: ThermalDataRequest): Promise<ThermalDataResponse> {
    const [minLon, minLat, maxLon, maxLat] = request.boundingBox;
    const gridSize = 30;
    
    const lonStep = (maxLon - minLon) / gridSize;
    const latStep = (maxLat - minLat) / gridSize;
    
    const thermalData: ThermalDataPoint[] = [];
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const lon = minLon + (i + 0.5) * lonStep;
        const lat = minLat + (j + 0.5) * latStep;
        
        // Base temperature for Bhubaneswar summer
        const baseTemp = 36 + Math.random() * 2;
        
        // Add hotspot effects
        let hotspotEffect = 0;
        for (const hotspot of this.hotspots) {
          const dist = this.haversineDistance(lon, lat, hotspot.center[0], hotspot.center[1]);
          if (dist < 2) { // Within 2km
            hotspotEffect = Math.max(hotspotEffect, hotspot.intensity * (1 - dist / 2));
          }
        }
        
        // Add green area cooling
        let greenCooling = 0;
        for (const green of this.greenAreas) {
          const dist = this.haversineDistance(lon, lat, green.center[0], green.center[1]);
          if (dist < 1.5) {
            greenCooling = Math.max(greenCooling, green.cooling * (1 - dist / 1.5));
          }
        }
        
        // Random micro-variation
        const randomVar = (Math.random() - 0.5) * 1.5;
        
        const surfaceTemp = baseTemp + hotspotEffect - greenCooling + randomVar;
        const uhiIntensity = hotspotEffect - greenCooling;
        
        thermalData.push({
          coordinates: [lon, lat] as const,
          surfaceTemperatureCelsius: Math.round(surfaceTemp * 10) / 10,
          airTemperatureCelsius: Math.round((surfaceTemp - 2.5) * 10) / 10,
          uhiIntensity: Math.round(uhiIntensity * 10) / 10,
          ndvi: Math.max(0, Math.min(1, 0.3 + greenCooling * 0.15 - hotspotEffect * 0.05)),
        });
      }
    }
    
    return {
      provider: this.providerId,
      dataQuality: 'high',
      acquisitionDate: new Date('2024-05-15T14:30:00+05:30'),
      resolutionMeters: 30,
      cloudCoverPercent: 3,
      thermalData,
      metadata: {
        sourceName: 'Bhubaneswar Mock Generator',
        sensorName: 'Synthetic (Landsat-like)',
        processingLevel: 'L2',
        crs: 'EPSG:4326',
        temperatureUnit: 'celsius',
        accuracyEstimate: '±1.0°C',
        license: 'Demo/Hackathon Use',
        attribution: 'Urban Heat Planner - Bhubaneswar Demo Data',
      },
    };
  }
  
  async getAvailableDateRange(): Promise<{ start: Date; end: Date }> {
    return {
      start: new Date('2023-01-01'),
      end: new Date(),
    };
  }
  
  async getSupportedResolutions(): Promise<number[]> {
    return [30, 100];
  }
  
  private haversineDistance(
    lon1: number, lat1: number,
    lon2: number, lat2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

// ============================================================================
// PROVIDER FACTORY
// ============================================================================

/**
 * Available provider types
 */
export type ProviderType = 'mock' | 'bhubaneswar' | 'landsat' | 'sentinel' | 'modis';

/**
 * Create a thermal data provider
 * 
 * EXTENSION POINT: Add new provider cases here
 */
export function createThermalDataProvider(type: ProviderType): ThermalDataProvider {
  switch (type) {
    case 'mock':
      return new MockThermalDataProvider();
    
    case 'bhubaneswar':
      return new BhubaneswarMockProvider();
    
    case 'landsat':
      // EXTENSION POINT: Implement real Landsat provider
      console.warn('Landsat provider not implemented, using mock');
      return new MockThermalDataProvider();
    
    case 'sentinel':
      // EXTENSION POINT: Implement real Sentinel provider
      console.warn('Sentinel provider not implemented, using mock');
      return new MockThermalDataProvider();
    
    case 'modis':
      // EXTENSION POINT: Implement real MODIS provider
      console.warn('MODIS provider not implemented, using mock');
      return new MockThermalDataProvider();
    
    default:
      return new MockThermalDataProvider();
  }
}

/**
 * Get the default provider based on environment
 */
export function getDefaultProvider(): ThermalDataProvider {
  // In production, could check for API keys and use real providers
  const env = process.env.NODE_ENV;
  
  if (env === 'production' && process.env.LANDSAT_API_KEY) {
    // EXTENSION POINT: Use real provider when configured
    return createThermalDataProvider('landsat');
  }
  
  // Default to Bhubaneswar mock for demos
  return createThermalDataProvider('bhubaneswar');
}
